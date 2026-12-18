import { describe, expect, it } from 'vitest'
import abcDiag from '../labels/fiches/abc-diag.labels'
import aidantsConnect from '../labels/fiches/aidants-connect.labels'
import cartographieNationale from '../labels/fiches/cartographie-nationale.labels'
import lesBases from '../labels/fiches/les-bases.labels'
import monInclusionNumerique from '../labels/fiches/mon-inclusion-numerique.labels'
import pix from '../labels/fiches/pix.labels'
import { ficheDeLOutil } from './fiche-de-l-outil.presenter'

const sites = { rdvServicePublic: 'https://rdv.exemple.fr' }

describe('fiche d’un outil', () => {
  it.each([
    ['abc-diag', abcDiag],
    ['aidants-connect', aidantsConnect],
    [
      'cartographie-nationale-des-lieux-d-inclusion-numerique',
      cartographieNationale,
    ],
    ['les-bases-du-numerique-d-interet-general', lesBases],
    ['mon-inclusion-numerique', monInclusionNumerique],
    ['pix', pix],
  ] as const)('présente l’outil %s par sa fiche', (slug, fiche) => {
    expect(ficheDeLOutil(slug, sites)).toBe(fiche)
  })

  it('mène RDV Service Public au site de l’environnement', () => {
    expect(ficheDeLOutil('rdv-service-public', sites).website).toBe(
      'https://rdv.exemple.fr',
    )
  })
})
