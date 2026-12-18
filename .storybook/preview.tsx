import '@codegouvfr/react-dsfr/main.css'
import '@codegouvfr/react-dsfr/dsfr/utility/colors/colors.min.css'
import '@/styles/index.css'
import { startReactDsfr } from '@codegouvfr/react-dsfr/spa'
import type { Preview } from '@storybook/react'
import Link from 'next/link'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { toast } from 'react-hot-toast'
import { configure } from 'storybook/test'
import { MINIMAL_VIEWPORTS } from 'storybook/viewport'

configure({ asyncUtilTimeout: 5000 })

startReactDsfr({
  defaultColorScheme: 'system',
  useLang: () => 'fr',
  Link,
})

const preview: Preview = {
  beforeEach: () => toast.remove(),
  decorators: [
    (Story) => <NuqsTestingAdapter hasMemory>{Story()}</NuqsTestingAdapter>,
  ],
  parameters: {
    a11y: {
      test: 'error',
      config: { rules: [{ id: 'target-size', enabled: true }] },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    docs: {
      story: {
        // inline: false,
      },
    },
    nextjs: {
      appDirectory: true,
    },
    viewport: {
      viewports: {
        ...MINIMAL_VIEWPORTS,
        mediumContainer: {
          name: 'Medium container',
          styles: {
            width: '792px',
            height: '1000px',
          },
        },
        narrowContainer: {
          name: 'Narrow container',
          styles: {
            width: '588px',
            height: '1000px',
          },
        },
        container: {
          name: 'Container',
          styles: {
            width: '1200px',
            height: '1000px',
          },
        },
      },
    },
  },
}

export default preview
