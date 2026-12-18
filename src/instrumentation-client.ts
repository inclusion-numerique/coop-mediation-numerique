import '@/configuration/zod'
import { register } from '@/configuration/telemetry'

register()

export { onRouterTransitionStart } from '@/configuration/telemetry'
