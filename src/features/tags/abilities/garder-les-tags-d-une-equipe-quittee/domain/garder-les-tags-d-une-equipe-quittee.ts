import { type Result, success } from '@/libraries/result'
import { type Essaimage, essaimageDes } from '../../../domain'
import type { EchecDeGarderLesTagsDUneEquipeQuittee } from './errors'
import type { GarderLesTagsDUneEquipeQuitteePorts, Paire } from './ports'
import { tagsAGarder } from './tags-a-garder'

export const garderLesTagsDUneEquipeQuittee =
  ({
    lireLEquipeQuittee,
    lireLesTagsDetenus,
    appliquerLEssaimage,
  }: GarderLesTagsDUneEquipeQuitteePorts) =>
  async ({
    mediateurId,
    coordinateurId,
  }: Paire): Promise<
    Result<Essaimage, EchecDeGarderLesTagsDUneEquipeQuittee>
  > => {
    const essaimage = essaimageDes({
      tags: tagsAGarder(
        await lireLEquipeQuittee({ mediateurId, coordinateurId }),
      ),
      detenus: await lireLesTagsDetenus([mediateurId]),
      partant: null,
    })

    await appliquerLEssaimage(essaimage)

    return success(essaimage)
  }
