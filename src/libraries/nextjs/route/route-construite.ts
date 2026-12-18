import type { Route } from 'next'
import { z } from 'zod'

const route = z.custom<Route>((valeur) => typeof valeur === 'string')

export const routeConstruite = (adresse: string): Route => route.parse(adresse)
