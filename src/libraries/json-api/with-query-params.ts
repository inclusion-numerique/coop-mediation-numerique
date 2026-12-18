import { type NextRequest, NextResponse } from 'next/server'
import type { ZodObject, ZodRawShape } from 'zod'
import {
  getApiRequestParams,
  type ParametresDeRequete,
} from '@/libraries/json-api/get-api-request-params'

export const withQueryParams =
  <Shape extends ZodRawShape>(schema: ZodObject<Shape>) =>
  (
    _ctx: object,
    request: NextRequest,
  ): Promise<
    { ctx: { queryParams: ParametresDeRequete<Shape> } } | NextResponse
  > => {
    const parsed = getApiRequestParams(request, schema)

    return Promise.resolve(
      parsed.success
        ? { ctx: { queryParams: parsed.params } }
        : NextResponse.json({ error: parsed.error }, { status: 400 }),
    )
  }
