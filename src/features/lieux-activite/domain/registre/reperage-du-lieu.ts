import type {
  Adresse,
  Localisation,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { BanId } from '../identifiants/ban-id'
import { memeAdresse } from './meme-adresse'

export type Reperage = {
  readonly adresse: Adresse | null
  readonly localisation: Localisation | null
  readonly banId: BanId | null
}

export const reperageDuLieu = ({
  coop,
  registre,
}: {
  readonly coop: Reperage
  readonly registre: Reperage | null
}): Reperage => {
  if (registre?.adresse == null) {
    return coop
  }

  const pretDeLaCoop = memeAdresse(registre.adresse, coop.adresse)

  return {
    adresse: registre.adresse,
    localisation:
      registre.localisation ?? (pretDeLaCoop ? coop.localisation : null),
    banId: registre.banId ?? (pretDeLaCoop ? coop.banId : null),
  }
}
