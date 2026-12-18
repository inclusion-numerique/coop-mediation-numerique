import type { NextRequest } from 'next/server'
import type { ZodError, ZodObject, ZodRawShape, z } from 'zod'
import { transformJsonApiQueryParamsToObject } from '@/libraries/json-api/transform-json-api-query-params-to-object'

export type ParametresDeRequete<Shape extends ZodRawShape> = z.output<
  ZodObject<Shape, z.core.$strict>
>

export const getApiRequestParams = <Shape extends ZodRawShape>(
  request: NextRequest,
  queryParamsValidation: ZodObject<Shape>,
):
  | { success: true; params: ParametresDeRequete<Shape>; error?: undefined }
  | {
      success: false
      error: ZodError
      params?: undefined
    } => {
  const { searchParams } = request.nextUrl

  const queryParams = transformJsonApiQueryParamsToObject(searchParams)

  const parsed = queryParamsValidation.strict().safeParse(queryParams)

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error,
    }
  }

  return {
    success: true,
    params: parsed.data,
  }
}
