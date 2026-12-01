import type { refusDeMiseAJour } from '../../domain/rendez-vous-demande'

export const messageDuRefus: Readonly<
  Record<(typeof refusDeMiseAJour)[number], string>
> = {
  emailDejaConfirme:
    'L’e-mail n’a pas pu être mis à jour chez RDV Service Public : l’usager s’est déjà connecté avec le sien.',
  accesRefuse:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public : l’usager n’est rattaché à aucune de vos organisations. Elles le seront à une prochaine demande, une fois son premier rendez-vous pris.',
  rdvIndisponible:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
  ficheIllisible:
    'Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
}
