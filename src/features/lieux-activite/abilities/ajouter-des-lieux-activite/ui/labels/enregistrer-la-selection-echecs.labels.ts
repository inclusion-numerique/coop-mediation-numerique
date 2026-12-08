import { messagesDEchec } from '@/libraries/nextjs'

export const ENREGISTRER_LA_SELECTION_ECHECS = messagesDEchec({
  InscriptionIntrouvable: 'Inscription introuvable',
  ProfilNonChoisi:
    'Vous devez choisir un profil avant de renseigner vos lieux d’activité',
  InscriptionDejaValidee: 'Votre inscription est déjà validée',
  AdresseNonValidee:
    'L’adresse de ce lieu est introuvable dans la Base Adresse Nationale. Saisissez-la manuellement pour ajouter ce lieu.',
  LieuIntrouvable:
    'L’un des lieux choisis n’existe plus. Recherchez-le à nouveau avant de valider.',
})
