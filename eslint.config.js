import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'docs/**',
    '_quarantine/**',
    // keep generated / non-runtime experiments out of the lint surface area
    '**/*.bak',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: ['_quarantine/*', '**/_quarantine/*'],
        },
      ],
    },
  },
  {
    // Brain-core modules must not import the provider module directly: model
    // calls go through brain/runtime (BrainModelGateway) or services/ai
    // adapters so gateway metering, spend guards and provider substitution
    // cannot be bypassed.
    files: ['src/services/brain/**/*.ts', 'src/services/brain/**/*.tsx'],
    ignores: ['src/services/brain/runtime/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/gemini', '**/gemini.*'], message: 'Use services/ai adapters or brain/runtime (BrainModelGateway) instead of the provider module.' },
            { group: ['**/_quarantine/*'], message: 'Quarantined code is out of the runtime surface.' },
          ],
        },
      ],
    },
  },
])
