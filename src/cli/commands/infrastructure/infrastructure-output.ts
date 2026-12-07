import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getDirname } from '@/libraries/chemins'

export type InfrastructureOutput = {
  web_base_url: string
  container_domain_name: string
  database_name: string
  database_url: string
  database_password: string
  database_user: string
  database_host: string
  database_port: number
  web_container_id: string
  web_container_image: string
  web_container_status: 'ready' | 'error'
}

type TofuOutput = Record<string, { value: unknown }>

export const valuesOfTofuOutput = (
  tofuOutput: TofuOutput,
): InfrastructureOutput =>
  Object.fromEntries(
    Object.entries(tofuOutput).map(([name, { value }]) => [name, value]),
  ) as InfrastructureOutput

const infrastructureOutputFile = path.resolve(
  getDirname(import.meta.url),
  '../../../../infrastructure/outputs.json',
)

export const readInfrastructureOutput =
  async (): Promise<InfrastructureOutput> =>
    valuesOfTofuOutput(
      JSON.parse(
        await readFile(infrastructureOutputFile, 'utf8'),
      ) as TofuOutput,
    )
