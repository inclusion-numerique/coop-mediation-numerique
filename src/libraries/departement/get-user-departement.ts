import { CodeInsee } from '@/libraries/insee'
import { type Departement, departementConnu } from './departement'
import { departementDeLActeur } from './departement-de-l-acteur'

export const getUserDepartement = (user: {
  emplois?: readonly { structure: { codeInsee: string | null } }[]
}): Departement | null => {
  const code = departementDeLActeur({
    employeuse:
      CodeInsee.schema.safeParse(user.emplois?.at(0)?.structure.codeInsee)
        .data ?? null,
    lieux: [],
  })
  return code && departementConnu(code)
}
