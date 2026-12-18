import { describe, expect, it } from 'vitest'
import { valuesOfTofuOutput } from './infrastructure-output'

describe('valuesOfTofuOutput', () => {
  it('keeps the value of each output read from tofu output -json', () => {
    expect(
      valuesOfTofuOutput({
        web_base_url: { value: 'dev.example.org' },
        database_url: { value: 'postgresql://coop@base:5432/coop' },
        database_port: { value: 5432 },
      }),
    ).toEqual({
      web_base_url: 'dev.example.org',
      database_url: 'postgresql://coop@base:5432/coop',
    })
  })
})
