import assert from 'node:assert'
import { Then } from '@cucumber/cucumber'
import { consulterLEmployeuseAConfirmer } from '@/features/employeuse/abilities/consulter-l-employeuse-a-confirmer/domain/consulter-l-employeuse-a-confirmer'
import { UtilisateurId } from '@/features/employeuse/domain'
import { exConseillerApresRupture } from '@/features/employeuse/employeuse.cucumber'
import { lireLaSituationApresRupture } from '@/features/employeuse/implementations/prisma/situation-apres-rupture.query'

const maintenant = new Date('2026-12-04T10:00:00.000Z')

const aConfirmer = async () =>
  consulterLEmployeuseAConfirmer({ lireLaSituationApresRupture })({
    utilisateurId: UtilisateurId(exConseillerApresRupture().userId),
    maintenant,
  })

const nomAConfirmer = async (): Promise<string | null> => {
  const resultat = await aConfirmer()
  if (!resultat.success) {
    return null
  }
  const { employeuse } = resultat.data
  return employeuse._tag === 'Rattachee'
    ? employeuse.employeuse.denomination
    : 'aucune'
}

Then('la structure à confirmer est {string}', async (nom: string) => {
  assert.strictEqual(await nomAConfirmer(), nom)
})

Then('une confirmation est attendue sans structure à présenter', async () => {
  assert.strictEqual(await nomAConfirmer(), 'aucune')
})

Then("aucune confirmation de structure n'est attendue", async () => {
  assert.strictEqual((await aConfirmer()).success, false)
})
