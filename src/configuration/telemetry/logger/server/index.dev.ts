import { getScope } from '@arckit/telemetry/context'
import { createConsoleLogger } from '@arckit/telemetry/logger'

export const journal = createConsoleLogger({ getScope })
