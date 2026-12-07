import { communesDuModele } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/communes-du-modele'
import { communesDeResidence } from '@/features/beneficiaire/abilities/importer-beneficiaires/implementations/decoupage-administratif/communes.query'
import { modeleDImport } from '@/features/beneficiaire/abilities/importer-beneficiaires/implementations/excel/modele-d-import.classeur'

export const dynamic = 'force-static'

export const GET = async () =>
  new Response(
    new Uint8Array(
      await modeleDImport(communesDuModele(communesDeResidence())),
    ),
    {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    },
  )
