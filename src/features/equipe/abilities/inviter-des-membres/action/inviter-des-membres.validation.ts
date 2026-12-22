import { z } from 'zod'

const NOMBRE_MAXIMAL_D_INVITATIONS_A_LA_FOIS = 50

export const InviterDesMembresValidation = z.object({
  emails: z
    .array(z.email())
    .min(1)
    .max(
      NOMBRE_MAXIMAL_D_INVITATIONS_A_LA_FOIS,
      `Vous pouvez inviter au plus ${NOMBRE_MAXIMAL_D_INVITATIONS_A_LA_FOIS} personnes à la fois`,
    ),
})
