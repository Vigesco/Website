import config from '@repo/eslint-config'

const rules = [
  ...config,
  { rules: { '@next/next/no-html-link-for-pages': 'off' } },
]

export default rules
