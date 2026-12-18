import { projectVersion } from '@/configuration/projet'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const GET = () =>
  Response.json({ status: 'ok', version: projectVersion() })
