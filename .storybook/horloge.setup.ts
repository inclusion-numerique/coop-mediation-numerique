import { vi } from 'vitest'
import { MAINTENANT } from './maintenant'

vi.useFakeTimers({
  toFake: ['Date'],
  now: MAINTENANT,
})
