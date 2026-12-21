import { messagesDEchec } from '@/libraries/nextjs'

export const IMPORTER_BENEFICIAIRES_ECHECS = messagesDEchec({
  CorpsTropVolumineux:
    'Ce fichier contient trop de données pour être importé en une seule fois. Découpez-le en plusieurs fichiers plus petits, puis importez-les l’un après l’autre.',
})
