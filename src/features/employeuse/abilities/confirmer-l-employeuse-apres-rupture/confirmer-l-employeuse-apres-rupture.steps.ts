import assert from 'node:assert'
import { Then, When } from '@cucumber/cucumber'
import type { ConfirmationDeLEmployeuse } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/domain/confirmation-de-l-employeuse'
import { confirmerLEmployeuseApresRupture } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/domain/confirmer-l-employeuse-apres-rupture'
import { enregistrerLaConfirmation } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/implementations/prisma/enregistrer-la-confirmation.mutation'
import { EmployeuseId, UtilisateurId } from '@/features/employeuse/domain'
import {
  exConseillerApresRupture,
  instantFrancais,
  structureNommee,
} from '@/features/employeuse/employeuse.cucumber'
import { lireLaSituationApresRupture } from '@/features/employeuse/implementations/prisma/situation-apres-rupture.query'

const etat: {
  confirmation: ConfirmationDeLEmployeuse | null
  refus: string | null
} = { confirmation: null, refus: null }

const confirmer = confirmerLEmployeuseApresRupture({
  lireLaSituationApresRupture,
  enregistrer: enregistrerLaConfirmation,
  reattribuerLesActivites: async () => ({ reattribuees: 0 }),
})

const jourIso = (jour: string): string =>
  instantFrancais(jour).toISOString().slice(0, 10)

When(
  /^il confirme "([^"]+)" le (\d{2}\/\d{2}\/\d{4})$/,
  async (nom: string, jour: string) => {
    const resultat = await confirmer({
      utilisateurId: UtilisateurId(exConseillerApresRupture().userId),
      employeuseId: EmployeuseId(await structureNommee(nom)),
      maintenant: instantFrancais(jour),
    })
    etat.confirmation = resultat.success ? resultat.data : null
    etat.refus = resultat.success ? null : resultat.error._tag
  },
)

Then(
  /^la réattribution de ses activités du (\d{2}\/\d{2}\/\d{4}) au (\d{2}\/\d{2}\/\d{4}) à "([^"]+)" est demandée$/,
  async (du: string, au: string, nom: string) => {
    assert.deepStrictEqual(
      {
        employeuseId: etat.confirmation?.employeuseId,
        du: etat.confirmation?.rupture.du,
        au: etat.confirmation?.rupture.au,
      },
      {
        employeuseId: await structureNommee(nom),
        du: jourIso(du),
        au: jourIso(au),
      },
    )
  },
)

Then('sa confirmation est refusée : {string}', (motif: string) => {
  assert.strictEqual(etat.refus, motif)
})
