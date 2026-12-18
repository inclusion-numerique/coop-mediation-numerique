import { describe, expect, it } from 'vitest'
import { mesureDesInvitations } from './mesures-de-l-equipe.presenter'

describe('mesures de l’équipe', () => {
  it('mesure les invitations envoyées par leur nombre', () => {
    expect(mesureDesInvitations(3)).toStrictEqual({
      categorie: 'Team',
      action: 'invitations_sent',
      valeur: 3,
    })
  })
})
