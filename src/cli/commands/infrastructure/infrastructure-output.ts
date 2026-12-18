import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { getDirname } from '@/libraries/chemins'

const infrastructureOutput = z.object({
  web_base_url: z.string(),
  database_url: z.string(),
})

export type InfrastructureOutput = z.infer<typeof infrastructureOutput>

const tofuOutput = z.record(z.string(), z.object({ value: z.unknown() }))

type TofuOutput = z.infer<typeof tofuOutput>

export const valuesOfTofuOutput = (sortie: TofuOutput): InfrastructureOutput =>
  infrastructureOutput.parse(
    Object.fromEntries(
      Object.entries(sortie).map(([name, { value }]) => [name, value]),
    ),
  )

const infrastructureOutputFile = path.resolve(
  getDirname(import.meta.url),
  '../../../../infrastructure/outputs.json',
)

export const readInfrastructureOutput =
  async (): Promise<InfrastructureOutput> =>
    valuesOfTofuOutput(
      tofuOutput.parse(
        JSON.parse(await readFile(infrastructureOutputFile, 'utf8')),
      ),
    )
