import { describe, expect, it } from 'vitest'
import {
  Courriel,
  MediateurId,
  NomAffiche,
  RoleMembre,
} from '../../../../domain'
import {
  issueDeLInvitation,
  messagesDe,
  rechercheTropCourte,
  suggestionsDe,
} from './mediateurs-a-inviter.presenter'

const leo = {
  mediateurId: MediateurId('2b3c4d5e-6f70-4819-a2b3-c4d5e6f7a8b9'),
  nom: NomAffiche('Léo Ferré'),
  email: Courriel('leo@ferre.com'),
  role: RoleMembre('MediateurNumerique'),
}

const mediateur = {
  mediateurId: MediateurId('1a2b3c4d-5e6f-4708-8192-a3b4c5d6e7f8'),
  nom: NomAffiche('Edith Piaf'),
  email: Courriel('edith@piaf.com'),
  role: RoleMembre('ConseillerNumerique'),
}

describe('rechercheTropCourte', () => {
  it('juge trop courte une recherche de moins de 3 caractères hors espaces', () => {
    expect(rechercheTropCourte(' ed ')).toBe(true)
  })

  it('accepte une recherche de 3 caractères', () => {
    expect(rechercheTropCourte('edi')).toBe(false)
  })
})

describe('suggestionsDe', () => {
  const aucun = { mediateurs: [], total: 0 }

  it('propose les médiateurs trouvés', () => {
    expect(
      suggestionsDe({
        recherche: 'edith',
        trouves: { mediateurs: [mediateur], total: 1 },
        dejaChoisis: [],
      }).items,
    ).toEqual([{ _tag: 'Mediateur', ...mediateur }])
  })

  it('propose aussi la saisie quand elle est un email', () => {
    expect(
      suggestionsDe({
        recherche: ' Leo@Med.fr ',
        trouves: aucun,
        dejaChoisis: [],
      }).items,
    ).toEqual([{ _tag: 'Email', email: 'leo@med.fr' }])
  })

  it("ne propose pas une saisie qui n'est pas un email", () => {
    expect(
      suggestionsDe({ recherche: 'leo', trouves: aucun, dejaChoisis: [] })
        .items,
    ).toEqual([])
  })

  it("ne propose pas la saisie quand elle est l'email d'un médiateur trouvé", () => {
    expect(
      suggestionsDe({
        recherche: 'Edith@Piaf.com',
        trouves: { mediateurs: [mediateur], total: 1 },
        dejaChoisis: [],
      }).items,
    ).toEqual([{ _tag: 'Mediateur', ...mediateur }])
  })

  it('ne propose ni ne compte les personnes déjà choisies', () => {
    expect(
      suggestionsDe({
        recherche: 'edith',
        trouves: { mediateurs: [mediateur], total: 1 },
        dejaChoisis: [{ _tag: 'Email', email: Courriel('edith@piaf.com') }],
      }),
    ).toMatchObject({ items: [], total: 0, affiches: 0 })
  })

  it('garde la saisie libre quand la recherche est indisponible', () => {
    expect(
      suggestionsDe({
        recherche: 'leo@med.fr',
        trouves: null,
        dejaChoisis: [],
      }),
    ).toMatchObject({
      items: [{ _tag: 'Email', email: 'leo@med.fr' }],
      enEchec: true,
    })
  })

  it('rend l’état d’une recherche aboutie', () => {
    expect(
      suggestionsDe({
        recherche: 'edith',
        trouves: { mediateurs: [mediateur, leo], total: 5 },
        dejaChoisis: [{ _tag: 'Mediateur', ...leo }],
      }),
    ).toEqual({
      items: [{ _tag: 'Mediateur', ...mediateur }],
      recherche: 'edith',
      enCours: false,
      enEchec: false,
      total: 4,
      affiches: 1,
    })
  })

  it('ne propose pas la saisie quand elle est déjà choisie', () => {
    expect(
      suggestionsDe({
        recherche: 'leo@med.fr',
        trouves: aucun,
        dejaChoisis: [{ _tag: 'Email', email: Courriel('leo@med.fr') }],
      }).items,
    ).toEqual([])
  })

  it("ne tient pas pour un échec une recherche qu'on n'a pas lancée", () => {
    expect(
      suggestionsDe({ recherche: 'le', trouves: null, dejaChoisis: [] })
        .enEchec,
    ).toBe(false)
  })
})

describe('messagesDe', () => {
  const etat = {
    recherche: 'edith',
    enCours: false,
    enEchec: false,
    total: 0,
    affiches: 0,
  }

  it('se tait pendant la recherche', () => {
    expect(messagesDe({ ...etat, enCours: true })).toEqual([])
  })

  it('demande au moins 3 caractères', () => {
    expect(messagesDe({ ...etat, recherche: 'ed' })).toEqual([
      'La recherche doit contenir au moins 3 caractères',
    ])
  })

  it('signale une recherche indisponible', () => {
    expect(messagesDe({ ...etat, enEchec: true })).toEqual([
      'La recherche est indisponible, veuillez réessayer',
    ])
  })

  it('accorde zéro médiateur trouvé au singulier', () => {
    expect(messagesDe(etat)).toEqual(['0 médiateur trouvé'])
  })

  it('signale les médiateurs au-delà de la page', () => {
    expect(messagesDe({ ...etat, total: 12, affiches: 10 })).toEqual([
      '12 médiateurs trouvés',
      'Veuillez préciser votre recherche - 2 médiateurs ne sont pas affichés',
    ])
  })
})

describe('messagesDe au-delà de la page', () => {
  it('accorde un seul médiateur non affiché au singulier', () => {
    expect(
      messagesDe({
        recherche: 'edith',
        enCours: false,
        enEchec: false,
        total: 11,
        affiches: 10,
      }),
    ).toEqual([
      '11 médiateurs trouvés',
      'Veuillez préciser votre recherche - 1 médiateur n’est pas affiché',
    ])
  })
})

describe('issueDeLInvitation', () => {
  const sansEchec = { envoyees: [], ecartees: [], echecs: [] }

  it('nomme la personne invitée seule', () => {
    expect(
      issueDeLInvitation([{ _tag: 'Mediateur', ...mediateur }], sansEchec),
    ).toEqual({
      priority: 'success',
      message: 'Un email d’invitation a été envoyé à Edith Piaf',
    })
  })

  it('reste général pour plusieurs personnes', () => {
    expect(
      issueDeLInvitation(
        [
          { _tag: 'Mediateur', ...mediateur },
          { _tag: 'Email', email: Courriel('leo@med.fr') },
        ],
        sansEchec,
      ),
    ).toEqual({
      priority: 'success',
      message:
        'Un email d’invitation a été envoyé aux membres que vous souhaitez ajouter à votre équipe',
    })
  })

  it('avertit des emails qui ne sont pas partis', () => {
    expect(
      issueDeLInvitation([{ _tag: 'Mediateur', ...mediateur }], {
        ...sansEchec,
        echecs: [Courriel('edith@piaf.com')],
      }),
    ).toEqual({
      priority: 'warning',
      message:
        'L’invitation est enregistrée, mais l’email n’a pas pu être envoyé à edith@piaf.com : vous pourrez la relancer depuis votre équipe.',
    })
  })

  it('reste général quand personne n’est nommé', () => {
    expect(issueDeLInvitation([], sansEchec)).toEqual({
      priority: 'success',
      message:
        'Un email d’invitation a été envoyé aux membres que vous souhaitez ajouter à votre équipe',
    })
  })

  it('énumère les emails qui ne sont pas partis', () => {
    expect(
      issueDeLInvitation([], {
        ...sansEchec,
        echecs: [Courriel('edith@piaf.com'), Courriel('leo@med.fr')],
      }).message,
    ).toBe(
      'L’invitation est enregistrée, mais l’email n’a pas pu être envoyé à edith@piaf.com, leo@med.fr : vous pourrez la relancer depuis votre équipe.',
    )
  })
})
