import type { NextRequest } from 'next/server'
import { v4 } from 'uuid'
import { signaler } from '@/configuration/telemetry/serveur'
import { utilisateurDeLaSessionOuverte } from '@/features/authentification/implementations/prisma/utilisateur-de-la-session.query'
import { empreinteDeSessionDesCookies } from '@/features/authentification/implementations/session/empreinte-de-session.query'
import type {
  AnalyseResponse,
  Analysis,
} from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import {
  analyserLaFeuille,
  LIGNES_IMPORTEES_MAXIMUM,
} from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import type { FeuilleImport } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/feuille-import'
import { clientDesCommunes } from '@/features/beneficiaire/abilities/importer-beneficiaires/implementations/decoupage-administratif/communes.query'
import { getBeneficiaireImportSheet } from '@/features/beneficiaire/abilities/importer-beneficiaires/implementations/excel/feuille-d-import.classeur'
import { OCTETS_PAR_MIO } from '@/libraries/nombre'

const analyseImportBeneficiairesExcel = (feuille: FeuilleImport): Analysis =>
  analyserLaFeuille(clientDesCommunes())({
    feuille,
    maintenant: new Date(),
  })

const TAILLE_MAXIMALE_DU_FICHIER_EN_MIO = 5
const tailleMaximaleDuFichier =
  TAILLE_MAXIMALE_DU_FICHIER_EN_MIO * OCTETS_PAR_MIO

const analyserLeFichier = async (file: File): Promise<Response> => {
  if (file.size > tailleMaximaleDuFichier) {
    return new Response(null, {
      status: 413,
      statusText: 'Le fichier dépasse 5 Mo',
    })
  }

  const arrayBuffer = await file.arrayBuffer()

  const sheet = await getBeneficiaireImportSheet(Buffer.from(arrayBuffer))

  const analysis = analyseImportBeneficiairesExcel(sheet)

  if (
    analysis.rows.length === 0 ||
    (analysis.status === 'error' && analysis.rows.length === 0)
  ) {
    return new Response(null, {
      status: 400,
      statusText: 'Fichier invalide ou vide',
    })
  }

  if (analysis.rows.length > LIGNES_IMPORTEES_MAXIMUM) {
    return new Response(null, {
      status: 413,
      statusText: `Le fichier contient plus de ${LIGNES_IMPORTEES_MAXIMUM} bénéficiaires`,
    })
  }

  const responseData: AnalyseResponse = {
    analysis,
    id: v4(),
  }

  return new Response(JSON.stringify(responseData), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  })
}

export const POST = async (request: NextRequest) => {
  const user = await utilisateurDeLaSessionOuverte(
    empreinteDeSessionDesCookies(request.cookies),
  )
  if (!user) {
    return new Response(null, { status: 401 })
  }
  if (!user.mediateur) {
    return new Response(null, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return new Response(null, {
        status: 400,
        statusText: 'Veuillez sélectionner un fichier valide',
      })
    }

    return await analyserLeFichier(file)
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: need to log this output for debug in container logs
    console.error(error)
    signaler(error)

    return new Response(null, {
      status: 400,
      statusText: 'Impossible de traiter le fichier',
    })
  }
}
