import type { refusDeMiseAJour } from '../../domain/rendez-vous-demande'

export const messageDuRefus: Readonly<
  Record<(typeof refusDeMiseAJour)[number], string>
> = {
  emailDejaConfirme:
    'L’e-mail n’a pas pu être mis à jour chez RDV Service Public : l’usager s’est déjà connecté avec le sien.',
  accesRefuse:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public : votre compte n’a plus accès à cet usager.',
  rdvIndisponible:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
  ficheIllisible:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
}
