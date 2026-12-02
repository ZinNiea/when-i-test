import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: reactHooks.configs.recommended.rules,
    plugins: { 'react-hooks': reactHooks },
  },
)
