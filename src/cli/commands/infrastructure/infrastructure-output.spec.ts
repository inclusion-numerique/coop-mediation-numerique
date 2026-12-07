import { describe, expect, it } from 'vitest'
import { valuesOfTofuOutput } from './infrastructure-output'

describe('valuesOfTofuOutput', () => {
  it('keeps the value of each output of tofu output -json', () => {
    expect(
      valuesOfTofuOutput({
        web_base_url: { value: 'dev.example.org' },
        database_port: { value: 5432 },
      }),
    ).toEqual({ web_base_url: 'dev.example.org', database_port: 5432 })
  })
})
