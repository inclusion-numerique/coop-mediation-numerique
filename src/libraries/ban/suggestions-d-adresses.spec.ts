import { describe, expect, it } from 'vitest'
import { AdresseIndisponible, type Feature, lireLaReponse } from './api-adresse'
import { reponseAdresseTrouvee } from './reponses-de-l-api-adresse'
import { suggestionsDAdresses } from './suggestions-d-adresses'

const libelle = ({ properties }: Feature): string => properties.label

describe('suggestions d’adresses', () => {
  it('propose les adresses trouvées', async () => {
    expect(
      await suggestionsDAdresses(
        lireLaReponse(Response.json(reponseAdresseTrouvee)),
        libelle,
      ),
    ).toStrictEqual({ items: ['21 Rue des Ardennes 75019 Paris'] })
  })

  it('distingue un service indisponible d’une recherche sans résultat', async () => {
    const indisponible = new AdresseIndisponible('HTTP 504')

    expect(
      await suggestionsDAdresses(Promise.reject(indisponible), libelle),
    ).toStrictEqual({ items: [], indisponible })
  })

  it('laisse passer toute autre erreur', async () => {
    await expect(
      suggestionsDAdresses(Promise.reject(new TypeError('défaut')), libelle),
    ).rejects.toThrow('défaut')
  })
})
