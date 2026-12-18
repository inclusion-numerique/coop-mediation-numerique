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
    getServerUrl(
      cheminDeRedirection(chemin, echec),
      // Stryker disable next-line ObjectLiteral,BooleanLiteral: côté serveur, l'adresse est toujours absolue ; l'option dit ce que NextResponse.redirect exige
      { absolutePath: true },
    ),
  )
