import config from '@repo/eslint-config'

export default [
  ...config,
  { rules: { '@next/next/no-html-link-for-pages': 'off' } },
]
