import { z } from 'zod'

const EnTete = z.object({ alg: z.string() })

const jsonOuRien = (texte: string): unknown => {
  try {
    return JSON.parse(texte)
  } catch {
    return null
  }
}

const enTeteDecode = (jeton: string): unknown =>
  jsonOuRien(
    Buffer.from(jeton.split('.')[0] ?? '', 'base64url').toString('utf8'),
  )

export const algorithmeDeSignature = (jeton: string): string => {
  const lu = EnTete.safeParse(enTeteDecode(jeton))
  return lu.success ? lu.data.alg : 'illisible'
}
