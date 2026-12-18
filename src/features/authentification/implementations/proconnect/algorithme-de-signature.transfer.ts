import jwt from 'jsonwebtoken'
import { z } from 'zod'

const EnTete = z.object({ header: z.object({ alg: z.string() }) })

export const algorithmeDeSignature = (jeton: string): string => {
  const lu = EnTete.safeParse(jwt.decode(jeton, { complete: true }))
  return lu.success ? lu.data.header.alg : 'illisible'
}
