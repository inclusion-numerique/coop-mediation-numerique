import { messagesDEchec } from '@/libraries/nextjs'

export const AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ECHECS = messagesDEchec({
  EmployeuseIntrouvable:
    'Aucune structure employeuse n’est rattachée à votre compte',
  EmployeuseSansDenomination:
    'Votre structure employeuse n’a pas de nom : elle ne peut pas devenir un lieu d’activité. Vous pouvez ajouter vos lieux à l’étape suivante.',
  AdresseNonReconnue:
    'L’adresse de votre structure employeuse est introuvable dans la Base Adresse Nationale. Vous pouvez l’ajouter comme lieu d’activité à l’étape suivante, en saisissant vous-même son adresse.',
  ServiceAdresseIndisponible:
    'Le service d’adresse est momentanément indisponible, réessayez dans quelques instants.',
  LieuIntrouvable:
    'Le lieu correspondant à votre structure employeuse vient d’être supprimé. Réessayez dans quelques instants.',
})
