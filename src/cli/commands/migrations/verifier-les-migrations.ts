import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { Command } from '@commander-js/extra-typings'
import { getDirname } from '@/libraries/chemins'
import { output, outputError } from '@/libraries/console'
import { type EcritureDansMain, ecrituresDansMain } from './ecritures-dans-main'
import { MIGRATIONS_HISTORIQUES } from './migrations-historiques'

const DOSSIER_DES_MIGRATIONS = path.resolve(
  getDirname(import.meta.url),
  '../../../../prisma/migrations',
)

type MigrationRefusee = {
  readonly migration: string
  readonly ecritures: readonly EcritureDansMain[]
}

const migrationsAVerifier = async (): Promise<readonly string[]> =>
  (await readdir(DOSSIER_DES_MIGRATIONS, { withFileTypes: true }))
    .filter((entree) => entree.isDirectory())
    .map(({ name }) => name)
    .filter((migration) => !MIGRATIONS_HISTORIQUES.has(migration))
    .toSorted()

const verifier = async (migration: string): Promise<MigrationRefusee> => ({
  migration,
  ecritures: await ecrituresDansMain(
    await readFile(
      path.join(DOSSIER_DES_MIGRATIONS, migration, 'migration.sql'),
      'utf8',
    ),
  ),
})

const signalements = ({
  migration,
  ecritures,
}: MigrationRefusee): readonly string[] =>
  ecritures.map(
    ({ ligne, instruction }) =>
      `${migration}/migration.sql:${ligne} ${instruction}`,
  )

export const verifierLesMigrations = new Command()
  .command('migrations:verifier')
  .description(
    'Refuse toute migration qui modifie la structure ou les données du schéma main, géré par l’Entrepôt',
  )
  .action(async () => {
    const migrations = await migrationsAVerifier()
    const refusees = (await Promise.all(migrations.map(verifier))).filter(
      ({ ecritures }) => ecritures.length > 0,
    )

    if (refusees.length > 0) {
      outputError(refusees.flatMap(signalements).join('\n'))
      throw new Error(
        'Ces migrations écrivent dans main, que seul l’Entrepôt fait évoluer : demander l’évolution à l’équipe Dataspace',
      )
    }

    output(`✓ ${migrations.length} migrations n’écrivent pas dans main`)
  })
