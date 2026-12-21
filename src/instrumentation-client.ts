import '@/configuration/zod'
import { onRouterTransitionStart, register } from '@/configuration/telemetry'

register()

export { onRouterTransitionStart }
