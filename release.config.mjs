export default {
  branches: ['main'],
  plugins: [
    ['@semantic-release/commit-analyzer', { preset: 'conventionalcommits' }],
    [
      '@semantic-release/release-notes-generator',
      {
        preset: 'conventionalcommits',
        presetConfig: {
          types: [
            { type: 'feat', section: 'Nouveautés' },
            { type: 'fix', section: 'Corrections' },
            { type: 'perf', section: 'Performances' },
            { type: 'revert', section: 'Retours en arrière' },
          ],
        },
      },
    ],
    [
      '@semantic-release/github',
      { successComment: false, failComment: false, releasedLabels: false },
    ],
  ],
}
