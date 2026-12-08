import { NextResponse } from 'next/server'
import { getServerUrl } from '@/configuration/projet/serveur'
import {
  cheminDeRedirection,
  type EchecDuRetour,
} from '../../domain/retour-connexion'

export const redirection = (
  chemin: string,
  echec?: EchecDuRetour,
): NextResponse =>
  NextResponse.redirect(
    getServerUrl(cheminDeRedirection(chemin, echec), { absolutePath: true }),
  )
