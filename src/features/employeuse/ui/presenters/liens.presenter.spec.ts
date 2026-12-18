import { describe, expect, it } from 'vitest'
import { hrefDeLaStructureEmployeuse } from './liens.presenter'

describe('liens', () => {
  it('mène à la structure employeuse en administration', () => {
    expect(hrefDeLaStructureEmployeuse('s1')).toBe(
      '/administration/structures-employeuses/s1',
    )
  })
})
