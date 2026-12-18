import { getScope } from '@arckit/telemetry/context'
import { createPinoLogger } from '@arckit/telemetry/logger'

export const journal = createPinoLogger({ getScope })
