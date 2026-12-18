import { z } from 'zod'

// Endpoints with no params must chose this schema
// This allos to throw a 400 error if the query params are not empty
export const NoQueryParamsValidation = z.object({})
