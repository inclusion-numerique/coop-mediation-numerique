import { contactEmail } from '@/configuration/projet'
import {
  emailTransport,
  expediteur,
  throwOnSendMailFailure,
} from '@/configuration/smtp'
import { signaler } from '@/configuration/telemetry/serveur'
import { compileMjml } from '@/libraries/emails/rendu'
import type { PrevenanceDuDepart } from '../../domain'
import type { PrevenirDuDepart } from '../../domain/ports'
import { departDUnMembre, sujetDuDepart } from './depart-d-un-membre.email'

const envoyer = async ({
  coordinateur,
  partant,
  le,
}: PrevenanceDuDepart): Promise<void> => {
  const resultat = await emailTransport.sendMail({
    to: coordinateur,
    from: expediteur,
    replyTo: contactEmail(),
    subject: sujetDuDepart(partant),
    text: departDUnMembre.text({ mediateur: partant, le }),
    html: await compileMjml(departDUnMembre.mjml({ mediateur: partant, le })),
  })

  throwOnSendMailFailure(resultat)
}

export const prevenirDuDepart: PrevenirDuDepart = async (prevenance) => {
  try {
    await envoyer(prevenance)
  } catch (erreur) {
    signaler(erreur)
  }
}
