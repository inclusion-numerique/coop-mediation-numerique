import { deflate, inflate } from 'pako'
import superjson from 'superjson'

export type EncodedState<T> = string & { __encodedStateType: T }

const uint8ArrayToBase64 = (uint8Array: Uint8Array): string =>
  btoa(Array.from(uint8Array, (octet) => String.fromCharCode(octet)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')

const base64ToUint8Array = (base64String: string): Uint8Array =>
  Uint8Array.from(
    atob(base64String.replaceAll('-', '+').replaceAll('_', '/')),
    (caractere) => caractere.charCodeAt(0),
  )

export const encodeSerializableState = <T>(state: T): EncodedState<T> =>
  uint8ArrayToBase64(deflate(superjson.stringify(state))) as EncodedState<T>

export const decodeSerializableState = <T>(
  encodedState: EncodedState<T>,
  defaultValue: T,
): T => {
  try {
    return superjson.parse<T>(
      inflate(base64ToUint8Array(encodedState), { toText: true }),
    )
  } catch {
    return defaultValue
  }
}
