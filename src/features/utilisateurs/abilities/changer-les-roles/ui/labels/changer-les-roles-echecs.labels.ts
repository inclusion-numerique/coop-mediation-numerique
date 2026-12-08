import { messagesDEchec } from '@/libraries/nextjs'

export const CHANGER_LES_ROLES_ECHECS = messagesDEchec({
  UtilisateurIntrouvable: 'Cet utilisateur est introuvable',
  CompteSupprime: 'Ce compte est supprimé',
  AucunRoleDemande: 'Au moins un rôle doit être sélectionné',
  RoleProtege:
    'Les rôles d’un compte administrateur ou support ne se changent pas ici',
  RoleNonVierge:
    'Ce rôle ne peut plus être retiré : il porte déjà de l’activité',
})
