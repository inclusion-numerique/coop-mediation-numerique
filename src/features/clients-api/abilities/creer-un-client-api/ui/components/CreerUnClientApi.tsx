'use client'

import { ClientApiForm } from '@/features/clients-api/ui/forms/ClientApiForm'
import { inject } from '@/libraries/nextjs/injection'
import { CREER_UN_CLIENT_API_ACTION_KEY } from '../../action/creer-un-client-api.key'
import { CREER_UN_CLIENT_API_ECHECS } from '../labels/creer-un-client-api-echecs.labels'

export const CreerUnClientApi = ({ aujourdHui }: { aujourdHui: string }) => (
  <ClientApiForm
    valeursInitiales={{ nom: '', debut: aujourdHui, fin: '', portees: [] }}
    enregistrer={inject(CREER_UN_CLIENT_API_ACTION_KEY)}
    echecs={CREER_UN_CLIENT_API_ECHECS}
    libelleDuBouton="Créer"
    messageDeSucces={(nom) => `Le client API "${nom}" a bien été créé.`}
  />
)
