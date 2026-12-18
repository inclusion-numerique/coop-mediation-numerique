import { expect, test } from '@playwright/test'
import { afficherLaStory, storiesPubliees } from './stories-publiees'

storiesPubliees('storybook-static/index.json').map((story) =>
  test(story.titre, async ({ page }) => {
    expect(await afficherLaStory(page, story)).toEqual([])
  }),
)
