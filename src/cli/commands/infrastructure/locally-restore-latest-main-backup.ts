import { exec as callbackExec } from 'node:child_process'
import { createWriteStream, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { Command } from '@commander-js/extra-typings'
import axios from 'axios'
import { getAvecNouvellesTentatives } from '@/cli/get-avec-nouvelles-tentatives'
import { environnementOutillage } from '@/configuration/environnement/serveur'
import { prismaClient } from '@/configuration/prisma'
import { createVarDirectory, varDirectory } from '@/libraries/chemins'
import { output } from '@/libraries/console'

import {
  MILLISECONDES_PAR_SECONDE,
  SECONDES_PAR_HEURE,
  SECONDES_PAR_MINUTE,
} from '@/libraries/date'
import { OCTETS_PAR_MIO } from '@/libraries/nombre'
import { POURCENTAGE_DE_L_ENSEMBLE } from '@/libraries/proportions'

const ATTENTE_ENTRE_DEUX_VERIFICATIONS_DE_L_EXPORT_EN_MS = 3000
const INTERVALLE_D_AFFICHAGE_DE_LA_PROGRESSION_EN_MS = 500
const SORTIE_MAXIMALE_DE_PG_RESTORE_EN_MIO = 10

const DEBUT_D_UNE_ERREUR_DE_PG_RESTORE = /(?=pg_restore: error: )/
const SCHEMA_ABSENT = /schema "([^"]+)" does not exist/
const RELATION_D_UN_SCHEMA_ABSENT = /relation "([^".]+)\.[^"]+" does not exist/
const MENTION_DE_PROD = /prod/i
const SSL_EXIGE = /[?&]sslmode=require\b/i

const exec = promisify(callbackExec)

// Depuis la bascule de la prod sur la base de l'Entrepôt, le schéma `coop` cohabite avec les
// schémas Dataspace dans la base `dataspace_prod`. Sa sauvegarde est donc l'unique source : tous
// ces schémas sont restaurés depuis le même backup.
//
// `min` (schéma applicatif de la gouvernance) est volontairement HORS périmètre : Coop n'en lit
// rien. Il n'entre ici que par une dépendance inversée en amont — `main.conum_labellisation`
// porte une FK vers `min.utilisateur`, alors que `main` est la couche de référence partagée et
// ne devrait pas dépendre d'un schéma applicatif. Cette FK est donc la seule à ne pas se créer,
// sur une table que Coop ne lit jamais : le tri d'erreurs plus bas l'absorbe.
// Si un jour on veut vraiment `min`, il ne suffit pas de l'ajouter ici : il faut aussi créer son
// extension `citext` à la main (`min.utilisateur.nom` et `min.structure.nom` la typent, et
// `pg_restore -n` ne restaure pas les extensions, qui ne portent pas de schéma).
const entrepotSchemas = ['coop', 'admin', 'main', 'reference', 'audit']

// `pg_restore` sort en code non nul dès la moindre erreur, même quand la restauration reste
// parfaitement exploitable. Or le dump de l'Entrepôt contient 16 schémas et on n'en restaure qu'une
// partie : toute contrainte pointant vers un schéma hors périmètre échoue, par construction. Sans
// ce tri, une seule d'entre elles fait avorter le job APRÈS le chargement des données mais AVANT
// l'ANALYZE et le GRANT — la base est pleine, et pourtant inutilisable en l'état. Les schémas
// Dataspace évoluant en amont, le cas se reproduira : on tolère ces erreurs-là, et uniquement
// celles-là.
const restoreErrorBlocks = (stderr: string): readonly string[] =>
  stderr
    .split(DEBUT_D_UNE_ERREUR_DE_PG_RESTORE)
    .filter((block) => block.startsWith('pg_restore: error: '))
    .map((block) => block.trim())

// Postgres formule le manque différemment selon l'état de la base : `schema "min" does not exist`
// quand le schéma est absent, `relation "min.utilisateur" does not exist` quand il existe (restauré
// à un tour précédent, ou créé par ailleurs) mais pas la table. Les deux formes désignent le même
// cas, il faut donc reconnaître les deux.
const missingSchema = (block: string): string | null =>
  block.match(SCHEMA_ABSENT)?.[1] ??
  block.match(RELATION_D_UN_SCHEMA_ABSENT)?.[1] ??
  null

const classifyRestoreErrors = (
  stderr: string,
  restoredSchemas: readonly string[],
): { ignorable: readonly string[]; blocking: readonly string[] } => {
  const isOutOfScope = (block: string): boolean => {
    const schema = missingSchema(block)
    return schema !== null && !restoredSchemas.includes(schema)
  }

  const blocks = restoreErrorBlocks(stderr)

  return {
    ignorable: blocks.filter(isOutOfScope),
    blocking: blocks.filter((block) => !isOutOfScope(block)),
  }
}

// `exec` rejette sur code de sortie non nul en attachant la sortie du process à l'erreur. On la
// récupère pour l'analyser ; si l'échec n'a pas produit de stderr, c'est que pg_restore n'a même
// pas tourné (binaire absent, fichier illisible) et on laisse remonter.
const stderrOfFailure = (error: unknown): string | null => {
  if (typeof error !== 'object' || error === null || !('stderr' in error)) {
    return null
  }
  const { stderr } = error
  return typeof stderr === 'string' && stderr !== '' ? stderr : null
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) {
    return '0 B'
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const value = bytes / k ** i
  return `${value.toFixed(2)} ${units[i]}`
}

const formatDuration = (seconds: number): string => {
  if (seconds < SECONDES_PAR_MINUTE) {
    return `${Math.round(seconds)}s`
  }
  if (seconds < SECONDES_PAR_HEURE) {
    const minutes = Math.floor(seconds / SECONDES_PAR_MINUTE)
    const secs = Math.round(seconds % SECONDES_PAR_MINUTE)
    return `${minutes}m ${secs}s`
  }
  const hours = Math.floor(seconds / SECONDES_PAR_HEURE)
  const minutes = Math.floor(
    (seconds % SECONDES_PAR_HEURE) / SECONDES_PAR_MINUTE,
  )
  return `${hours}h ${minutes}m`
}

const backupFileFor = (databaseName: string) =>
  path.resolve(varDirectory(), `${databaseName}_backup.dump.sql`)

type ScalewayDatabaseBackup = {
  id: string
  instance_id: string
  database_name: string
  name: string
  status:
    | 'unknown'
    | 'creating'
    | 'ready'
    | 'restoring'
    | 'deleting'
    | 'error'
    | 'exporting'
    | 'locked'
  size: number
  expires_at: string
  created_at: string
  updated_at: string
  instance_name: string
  download_url: string | null
  download_url_expires_at: string | null
  same_region: boolean
  region: string
}

const scalewayRdbClient = (secretKey: string) => {
  const client = axios.create({
    baseURL: 'https://api.scaleway.com/rdb/v1/regions/fr-par',
    headers: { 'X-Auth-Token': secretKey },
  })
  return client
}

type SauvegardeExportee = ScalewayDatabaseBackup & { download_url: string }

const pageSize = 100

const fetchAllBackups = async (
  client: ReturnType<typeof axios.create>,
  databaseInstanceId: string,
  backupDatabaseName: string,
  page = 1,
): Promise<ScalewayDatabaseBackup[]> => {
  const response = await getAvecNouvellesTentatives<{
    database_backups: ScalewayDatabaseBackup[]
  }>(client, '/backups', {
    params: {
      order_by: 'created_at_desc',
      page_size: pageSize,
      page,
      instance_id: databaseInstanceId,
      database_name: backupDatabaseName,
    },
  })

  const backups = response.data.database_backups

  return backups.length < pageSize
    ? backups
    : [
        ...backups,
        ...(await fetchAllBackups(
          client,
          databaseInstanceId,
          backupDatabaseName,
          page + 1,
        )),
      ]
}

const selectBackup = (
  backups: ScalewayDatabaseBackup[],
  { date, type }: { date?: string | undefined; type?: string | undefined },
): ScalewayDatabaseBackup => {
  const typeFiltered = type
    ? backups.filter((backup) => backup.name.includes(`_${type}_`))
    : backups

  const elligibleBackups = typeFiltered.filter(
    ({ status }) => status === 'ready' || status === 'exporting',
  )

  const [plusRecent] = elligibleBackups
  if (plusRecent === undefined) {
    throw new Error('No eligible backup found')
  }

  if (!date) {
    return plusRecent
  }

  const targetDate = new Date(date)
  const matchingBackup = elligibleBackups.find((backup) => {
    const backupDate = new Date(backup.created_at)
    return (
      backupDate.getFullYear() === targetDate.getFullYear() &&
      backupDate.getMonth() === targetDate.getMonth() &&
      backupDate.getDate() === targetDate.getDate()
    )
  })

  if (!matchingBackup) {
    const availableDates = elligibleBackups
      .map((b) => b.created_at.split('T')[0])
      .join(', ')
    throw new Error(
      `No backup found for date ${date}. Available backups: ${availableDates}`,
    )
  }

  return matchingBackup
}

const exportDemande = async (
  client: ReturnType<typeof axios.create>,
  backup: ScalewayDatabaseBackup,
): Promise<ScalewayDatabaseBackup> => {
  if (backup.download_url) {
    output('Backup already exported')
    return backup
  }
  output('Exporting backup')
  const exportResponse = await client.post<ScalewayDatabaseBackup>(
    `/backups/${backup.id}/export`,
  )
  return exportResponse.data
}

const attenteMaximale = 10

const exportTermine = async (
  client: ReturnType<typeof axios.create>,
  backup: ScalewayDatabaseBackup,
  attentes = 0,
): Promise<SauvegardeExportee> => {
  const { download_url } = backup
  if (download_url) {
    return { ...backup, download_url }
  }
  if (attentes > attenteMaximale) {
    throw new Error('Timeout waiting for backup export')
  }
  await new Promise((resolve) => {
    setTimeout(resolve, ATTENTE_ENTRE_DEUX_VERIFICATIONS_DE_L_EXPORT_EN_MS)
  })
  const statusResponse =
    await getAvecNouvellesTentatives<ScalewayDatabaseBackup>(
      client,
      `/backups/${backup.id}`,
    )
  return exportTermine(client, statusResponse.data, attentes + 1)
}

const exportAndDownloadBackup = async (
  client: ReturnType<typeof axios.create>,
  backup: ScalewayDatabaseBackup,
  targetFile: string,
): Promise<void> => {
  const selectedBackup = await exportTermine(
    client,
    await exportDemande(client, backup),
  )

  const totalSize = selectedBackup.size
  output(
    `Backup is ready for download: ${formatBytes(totalSize)} at ${selectedBackup.download_url}`,
  )
  output(`Downloading backup to ${targetFile}`)

  createVarDirectory()

  const downloadResponse = await axios.get<NodeJS.ReadableStream>(
    selectedBackup.download_url,
    { responseType: 'stream' },
  )

  const writeStream = createWriteStream(targetFile)

  const startTime = Date.now()

  const afficherLaProgression = () => {
    const downloadedBytes = writeStream.bytesWritten
    const elapsedSeconds = (Date.now() - startTime) / MILLISECONDES_PAR_SECONDE
    const speed = downloadedBytes / elapsedSeconds
    const remainingBytes = totalSize - downloadedBytes
    const estimatedRemaining = remainingBytes / speed
    const percentage = (
      (downloadedBytes / totalSize) *
      POURCENTAGE_DE_L_ENSEMBLE
    ).toFixed(1)

    process.stdout.write(
      `\r  ${formatBytes(downloadedBytes)} / ${formatBytes(totalSize)} (${percentage}%) - ${formatBytes(speed)}/s - ${formatDuration(estimatedRemaining)} remaining`,
    )
  }

  const progression = setInterval(
    afficherLaProgression,
    INTERVALLE_D_AFFICHAGE_DE_LA_PROGRESSION_EN_MS,
  )

  downloadResponse.data.pipe(writeStream)

  await new Promise((resolve, reject) => {
    writeStream.on('finish', () => {
      clearInterval(progression)
      const downloadedBytes = writeStream.bytesWritten
      const totalTime = (Date.now() - startTime) / MILLISECONDES_PAR_SECONDE
      const avgSpeed = downloadedBytes / totalTime
      process.stdout.write('\n')
      output(
        `Download complete: ${formatBytes(downloadedBytes)} in ${formatDuration(totalTime)} (avg ${formatBytes(avgSpeed)}/s)`,
      )
      resolve(true)
    })
    writeStream.on('error', (erreur) => {
      clearInterval(progression)
      reject(erreur)
    })
  })
}

const provisionBackupFile = async ({
  instanceId,
  databaseName,
  secretKey,
  targetFile,
  date,
  type,
  useLocal,
}: {
  instanceId: string
  databaseName: string
  secretKey: string
  targetFile: string
  date?: string | undefined
  type?: string | undefined
  useLocal?: boolean | undefined
}): Promise<void> => {
  if (useLocal) {
    output(`Using local backup file: ${targetFile}`)
    if (!existsSync(targetFile)) {
      throw new Error(
        `Local backup file not found at ${targetFile}. Please download the backup first by running without the --local flag.`,
      )
    }
    const stats = statSync(targetFile)
    output(
      `Local backup file found: ${formatBytes(stats.size)}, created ${stats.birthtime.toLocaleString()}`,
    )
    return
  }

  const client = scalewayRdbClient(secretKey)

  output(`Listing backups for ${databaseName} (fetching all pages)...`)
  const allBackups = await fetchAllBackups(client, instanceId, databaseName)
  output(`Found ${allBackups.length} backups total`)

  if (allBackups.length === 0) {
    throw new Error(`No backups found for ${databaseName}`)
  }

  const selectedBackup = selectBackup(allBackups, { date, type })
  output(
    `Selected backup: ${selectedBackup.name} - ${selectedBackup.created_at}`,
  )

  await exportAndDownloadBackup(client, selectedBackup, targetFile)
}

const databaseNameFromUrl = (databaseUrl: string): string =>
  new URL(databaseUrl).pathname.split('/')[1] ?? ''

// Ce job exécute un `DROP SCHEMA … CASCADE` : il ne doit JAMAIS s'exécuter contre la
// production par erreur (cf. incident 2026-07-08, où DATABASE_URL pointait sur un tunnel
// `localhost` vers `dataspace_prod`). L'hôte n'est donc PAS un signal fiable — le tunnel est
// en loopback — ; le signal fiable est le NOM de la base cible.
const targetLooksLikeProduction = (
  databaseUrl: string,
  productionDatabaseName: string,
): boolean => {
  const target = databaseNameFromUrl(databaseUrl).toLowerCase()
  const production = productionDatabaseName.trim().toLowerCase()
  return (
    (production !== '' && target === production) ||
    MENTION_DE_PROD.test(target) ||
    SSL_EXIGE.test(databaseUrl)
  )
}

const assertRestoreTargetIsNotProduction = ({
  databaseUrl,
  productionDatabaseName,
  confirmProduction,
}: {
  databaseUrl: string
  productionDatabaseName: string
  confirmProduction?: string | undefined
}): void => {
  if (!targetLooksLikeProduction(databaseUrl, productionDatabaseName)) {
    return
  }

  const target = databaseNameFromUrl(databaseUrl)
  const host = new URL(databaseUrl).hostname

  if (confirmProduction === target) {
    output(
      `⚠️  Restauration DESTRUCTIVE confirmée sur une cible de PRODUCTION : ${host}/${target}`,
    )
    return
  }

  throw new Error(
    [
      `Refus : la cible ressemble à la PRODUCTION (${host}/${target}).`,
      'Ce job exécute un « DROP SCHEMA … CASCADE » et EFFACERAIT toutes les données.',
      "Si c'est réellement voulu (reprise après incident), relancez avec :",
      `  --confirm-production ${target}`,
    ].join('\n'),
  )
}

const restoreEntrepotBackup = async (
  databaseUrl: string,
  entrepotBackupFile: string,
  productionDatabaseName: string,
  confirmProduction?: string,
): Promise<void> => {
  assertRestoreTargetIsNotProduction({
    databaseUrl,
    productionDatabaseName,
    confirmProduction,
  })

  output(
    `Recreating schemas (${entrepotSchemas.join(', ')}) and clearing prisma migration history before loading data`,
  )
  await prismaClient.$executeRawUnsafe(
    `DROP SCHEMA IF EXISTS ${entrepotSchemas.join(', ')} CASCADE`,
  )
  await prismaClient.$executeRawUnsafe(
    'DROP TABLE IF EXISTS public._prisma_migrations CASCADE',
  )

  await entrepotSchemas.reduce<Promise<unknown>>(
    (precedente, schema) =>
      precedente.then(() =>
        prismaClient.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`),
      ),
    Promise.resolve(),
  )

  output('Restoring coop + Dataspace schemas from the Entrepôt backup file')
  const schemaFlags = entrepotSchemas.map((schema) => `-n ${schema}`).join(' ')
  const restoreStderr = await exec(
    `pg_restore --no-owner --no-acl ${schemaFlags} -d "${databaseUrl}" "${entrepotBackupFile}"`,
    {
      maxBuffer: SORTIE_MAXIMALE_DE_PG_RESTORE_EN_MIO * OCTETS_PAR_MIO,
    },
  ).then(
    ({ stderr }) => stderr,
    (error: unknown) => {
      const stderr = stderrOfFailure(error)
      if (stderr === null) {
        throw error
      }
      return stderr
    },
  )

  const { ignorable, blocking } = classifyRestoreErrors(
    restoreStderr,
    entrepotSchemas,
  )

  if (blocking.length > 0) {
    throw new Error(
      [
        `pg_restore a échoué : ${blocking.length} erreur(s) bloquante(s).`,
        ...blocking,
      ].join('\n\n'),
    )
  }

  if (ignorable.length > 0) {
    output(
      [
        `⚠️  ${ignorable.length} objet(s) non restauré(s) : ils référencent un schéma hors périmètre (${entrepotSchemas.join(', ')}).`,
        '   La base reste exploitable ; ajoutez le schéma manquant à `entrepotSchemas` si vous en avez besoin.',
        ...ignorable.map((block) => `   ${block.split('\n')[0]}`),
      ].join('\n'),
    )
  }

  // `pg_restore` ne laisse aucune statistique : jusqu'au prochain passage d'autovacuum, le
  // planificateur travaille à l'aveugle (il a estimé 31 871 lignes là où il y en avait 4 millions)
  // et choisit des plans inadaptés. On les calcule tout de suite, une fois pour toutes.
  output('Computing planner statistics (ANALYZE)')
  await prismaClient.$executeRawUnsafe('ANALYZE')
}

export const locallyRestoreLatestMainBackup = new Command(
  'backup:locally-restore-latest-main',
)
  .description(
    'Restore the latest prod backup of the Entrepôt database (coop + Dataspace schemas) from Scaleway to the local (DATABASE_URL env var) database',
  )
  .option(
    '-d, --date <date>',
    'Date of the backup to restore (format: YYYY-MM-DD). If not provided, restores the latest backup.',
  )
  .option(
    '-l, --local',
    'Restore from previously already downloaded backup file',
  )
  .option('--list', 'List all available backup dates and exit')
  .option(
    '-t, --type <type>',
    'Filter backups by type (weekly, daily, hourly). If not provided, all types are considered.',
  )
  .option(
    '--confirm-production <database>',
    'Confirme explicitement une restauration DESTRUCTIVE ciblant la production. La valeur doit être le nom exact de la base cible (ex. dataspace_prod).',
  )
  .action(async (options) => {
    const targetDate = options.date ? new Date(options.date) : null
    if (targetDate && Number.isNaN(targetDate.getTime())) {
      throw new Error(
        'Invalid date format. Please use YYYY-MM-DD format (e.g., 2025-12-09)',
      )
    }

    // L'unique source est désormais le backup de la base de l'Entrepôt (dataspace_prod), où vit le
    // schéma coop depuis la bascule prod. L'ancienne base coop (DATABASE_INSTANCE_ID /
    // BACKUP_DATABASE_NAME), plus alimentée en prod, n'est plus utilisée ici.
    const entrepotInstanceId =
      (environnementOutillage().DATASPACE_DATABASE_INSTANCE_ID ?? '').split(
        '/',
      )[1] ?? ''
    const entrepotBackupDatabaseName =
      environnementOutillage().DATASPACE_BACKUP_DATABASE_NAME ?? ''
    const secretKey = environnementOutillage().SCW_SECRET_KEY ?? ''
    const databaseUrl = environnementOutillage().DATABASE_URL ?? ''
    const databaseUrlObject = new URL(databaseUrl ?? '')
    const user = databaseUrlObject.username
    const database = databaseUrlObject.pathname.split('/')[1]
    const host = databaseUrlObject.hostname

    const variables = {
      entrepotInstanceId,
      entrepotBackupDatabaseName,
      secretKey,
      databaseUrl,
      user,
      database,
      host,
    }

    const manquante = Object.entries(variables).find(([, value]) => !value)
    if (manquante) {
      throw new Error(`Missing env var ${manquante[0]}`)
    }

    if (options.list) {
      const client = scalewayRdbClient(secretKey)
      const allBackups = await fetchAllBackups(
        client,
        entrepotInstanceId,
        entrepotBackupDatabaseName,
      )
      const elligibleBackups = (
        options.type
          ? allBackups.filter((backup) =>
              backup.name.includes(`_${options.type}_`),
            )
          : allBackups
      ).filter(({ status }) => status === 'ready' || status === 'exporting')

      output('\nAvailable backups:')
      const groupedByDate = Map.groupBy(elligibleBackups, (backup) =>
        backup.created_at.slice(0, 10),
      )
      const typeDeSauvegarde = (backup: ScalewayDatabaseBackup): string => {
        if (backup.name.includes('_weekly_')) {
          return 'weekly'
        }
        return backup.name.includes('_daily_') ? 'daily' : 'hourly'
      }
      const sortedDates = [...groupedByDate.keys()].sort().reverse()
      if (sortedDates.length > 0) {
        output(
          sortedDates
            .map((date) => {
              const types = [
                ...new Set(
                  (groupedByDate.get(date) ?? []).map(typeDeSauvegarde),
                ),
              ].join(', ')
              return `  ${date} (${types})`
            })
            .join('\n'),
        )
      }
      output(
        `\nTotal: ${elligibleBackups.length} backups across ${sortedDates.length} dates`,
      )
      return
    }

    // Garde-fou : si la cible ressemble à la production, on refuse ICI, AVANT tout
    // téléchargement ou DROP. (Ne bloque pas `--list`, qui est en lecture seule.)
    assertRestoreTargetIsNotProduction({
      databaseUrl,
      productionDatabaseName: entrepotBackupDatabaseName,
      confirmProduction: options.confirmProduction,
    })

    const entrepotBackupFile = backupFileFor(entrepotBackupDatabaseName)

    await provisionBackupFile({
      instanceId: entrepotInstanceId,
      databaseName: entrepotBackupDatabaseName,
      secretKey,
      targetFile: entrepotBackupFile,
      date: options.date,
      type: options.type,
      useLocal: options.local,
    })
    await restoreEntrepotBackup(
      databaseUrl,
      entrepotBackupFile,
      entrepotBackupDatabaseName,
      options.confirmProduction,
    )

    output(`Granting all privileges to "${user}" role`)
    await exec(
      `psql ${databaseUrl} -c 'GRANT ALL PRIVILEGES ON DATABASE "${database}" TO "${user}";'`,
    )

    output(
      `Restored ${host}/${database} for "${user}" role (coop + Dataspace schemas from the Entrepôt backup)`,
    )

    // Le dump ramène `main` ET l'historique Prisma de la prod : les migrations qui modélisent
    // `main` sont donc en attente alors que leurs tables existent déjà. `prisma migrate deploy`
    // en direct échouerait (P3018, « relation already exists ») ; `db:migrate-deploy` les
    // baseline d'abord (scripts/baseline-main.sh, ADR-002).
    output(
      'Pour migrer cette base restaurée : pnpm db:migrate-deploy (surtout pas prisma migrate deploy en direct)',
    )
  })
