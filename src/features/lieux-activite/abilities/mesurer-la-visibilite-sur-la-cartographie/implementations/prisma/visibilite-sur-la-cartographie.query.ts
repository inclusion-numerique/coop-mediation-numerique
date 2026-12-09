import { prismaClient } from '@/configuration/prisma'
import { departementCodeFromInseeRegex } from '@/features/lieux-activite/implementations/prisma/departement-du-code-insee.sql'
import { Prisma } from '@/generated/prisma/client'
import { type CodeDepartement, CodeInsee } from '@/libraries/insee'
import type { MediateurId } from '../../../../domain/identifiants/mediateur-id'
import {
  CODE_INSEE_AFFICHE,
  JOINTURE_DE_L_INSCRIPTION,
  visibleSurLaCarte,
} from '../../../../implementations/prisma/registre/lieu-affiche.sql'
import {
  departementDeReference,
  type LieuDuMediateur,
  lieuxVisibles,
  NombreDeLieux,
  VisibiliteDuLieu,
  type VisibiliteSurLaCartographie,
} from '../../domain'

const lieuxDuMediateur = async (
  mediateurId: MediateurId | null,
): Promise<readonly LieuDuMediateur[]> =>
  mediateurId === null
    ? []
    : (
        await prismaClient.mediateurEnActivite.findMany({
          where: { mediateurId, suppression: null, fin: null },
          select: {
            lieuInclusion: {
              select: {
                codeInsee: true,
                visiblePourCartographieNationale: true,
                inscriptionRegistre: {
                  select: {
                    visiblePourCartographieNationale: true,
                    adresse: { select: { codeInsee: true } },
                  },
                },
              },
            },
          },
        })
      ).map(
        ({
          lieuInclusion: {
            codeInsee,
            visiblePourCartographieNationale,
            inscriptionRegistre,
          },
        }) => ({
          codeInsee: CodeInsee.safe(
            inscriptionRegistre?.adresse?.codeInsee ?? codeInsee ?? '',
          ),
          visibilite: VisibiliteDuLieu(
            (inscriptionRegistre?.visiblePourCartographieNationale ??
              visiblePourCartographieNationale)
              ? 'Visible'
              : 'Masque',
          ),
        }),
      )

const lieuxDuDepartement = async (
  departement: CodeDepartement,
): Promise<NombreDeLieux> => {
  const [resultat] = await prismaClient.$queryRaw<[{ nombre: number }]>`
    SELECT COUNT(*)::integer AS nombre
    FROM lieu_inclusion s
    ${JOINTURE_DE_L_INSCRIPTION}
    WHERE ${Prisma.sql`(
      s.suppression IS NULL
      AND SUBSTRING(${CODE_INSEE_AFFICHE} FROM ${departementCodeFromInseeRegex}) = ${departement}
      AND (
        ${visibleSurLaCarte('s')} = true
        OR EXISTS (
          SELECT 1
          FROM mediateurs_en_activite mea2
          WHERE mea2.structure_id = s.id
            AND mea2.suppression IS NULL
            AND mea2.fin_activite IS NULL
        )
      )
    )`}
  `
  return NombreDeLieux(resultat?.nombre ?? 0)
}

export const visibiliteSurLaCartographie = async ({
  mediateurId,
  employeuse,
}: {
  readonly mediateurId: MediateurId | null
  readonly employeuse: CodeInsee | null
}): Promise<VisibiliteSurLaCartographie> => {
  const lieux = await lieuxDuMediateur(mediateurId)
  const departement = departementDeReference({ employeuse, lieux })

  return {
    departement,
    lieuxVisiblesDuMediateur: lieuxVisibles(lieux),
    lieuxDuDepartement: await lieuxDuDepartement(departement),
  }
}
