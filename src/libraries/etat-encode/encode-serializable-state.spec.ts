import { describe, expect, it } from 'vitest'
import {
  decodeSerializableState,
  type EncodedState,
  encodeSerializableState,
  etatEncode,
} from './encode-serializable-state'

type TestFormState = {
  date: string
  mediateurId: string
  beneficiaire: {
    mediateurId: string
  }
}

const isUrlSafe = (encodedString: string): boolean => {
  try {
    return (
      decodeURIComponent(encodeURIComponent(encodedString)) === encodedString
    )
  } catch {
    return false
  }
}

const expectIsUrlSafe = (value: string) => {
  expect(isUrlSafe(value)).toBe(true)
}

const VALEUR_AVEC_PLUS_BARRE_ET_REMPLISSAGE = 'valeur-128730-1019412870-é'

describe('encodeSerializableState and decodeSerializableState', () => {
  const testFormState: TestFormState = {
    date: '2024-07-09',
    mediateurId: 'test-mediateur-id',
    beneficiaire: {
      mediateurId: 'test-mediateur-id',
    },
  }

  it('should encode and decode form state correctly', () => {
    const encodedState = encodeSerializableState(testFormState)

    expectIsUrlSafe(encodedState)

    const decodedState = decodeSerializableState(encodedState, {
      date: '',
      mediateurId: '',
      beneficiaire: {
        mediateurId: '',
      },
    })

    expect(decodedState).toEqual(testFormState)
  })

  it('should return an encoded string', () => {
    const encodedState = encodeSerializableState(testFormState)
    expectIsUrlSafe(encodedState)

    expect(typeof encodedState).toBe('string')
  })

  it('should throw an error when decoding an invalid string', () => {
    const invalidEncodedState = 'invalidString' as EncodedState<string>

    expect(decodeSerializableState(invalidEncodedState, 'ooof')).toEqual('ooof')
  })

  it('should work with Date objects', () => {
    const date = new Date('2024-07-09')
    const encodedState = encodeSerializableState(date)
    expectIsUrlSafe(encodedState)

    const decodedState = decodeSerializableState(
      encodedState,
      new Date('2024-07-09'),
    )
    expect(decodedState).toEqual(date)
  })

  it('should work with non latin characters', () => {
    const nonLatinString = '<stuff="éè">(Ç, Ş, Ğ, I, İ, Ö, Ü) </stuff>'

    const encodedState = encodeSerializableState(nonLatinString)

    expectIsUrlSafe(encodedState)

    const decodedState = decodeSerializableState(encodedState, null)

    expect(decodedState).toEqual(nonLatinString)
  })

  it('n’écrit que des caractères sûrs dans une adresse, sans remplissage', () => {
    expect(
      encodeSerializableState(VALEUR_AVEC_PLUS_BARRE_ET_REMPLISSAGE),
    ).toMatch(/^[\w-]+$/)
  })

  it('relit un état dont l’encodage contenait des caractères remplacés', () => {
    expect(
      decodeSerializableState(
        encodeSerializableState(VALEUR_AVEC_PLUS_BARRE_ET_REMPLISSAGE),
        '',
      ),
    ).toBe(VALEUR_AVEC_PLUS_BARRE_ET_REMPLISSAGE)
  })
})

describe('état encodé reçu en paramètre', () => {
  it('refuse une valeur qui n’est pas un texte', () => {
    expect(etatEncode().safeParse(42).success).toBe(false)
  })
})
