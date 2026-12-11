import { vi } from 'vitest'

vi.useFakeTimers({
  toFake: ['Date'],
  now: new Date('2026-06-15T10:00:00.000Z'),
})
