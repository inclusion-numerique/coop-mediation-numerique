import { z } from 'zod'

const facultatif = z
  .string()
  .nullish()
  .transform((valeur) => valeur ?? null)

const ConnexionProConnect = z.object({
  user: z.object({
    id: z.string(),
    firstName: facultatif,
    lastName: facultatif,
    phone: facultatif,
    siret: facultatif,
  }),
  profile: z.object({
    given_name: z.string(),
    usual_name: z.string(),
    phone_number: facultatif,
    siret: facultatif,
  }),
  account: z
    .object({
      provider: z.string(),
      id_token: facultatif,
    })
    .nullish()
    .transform((valeur) => valeur ?? null),
})

export type ConnexionProConnect = z.output<typeof ConnexionProConnect>

export const lireLaConnexionProConnect = (connexion: unknown) =>
  ConnexionProConnect.safeParse(connexion)
