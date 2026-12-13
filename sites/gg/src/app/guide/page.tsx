import Link from 'next/link'

const gettingStarted = '/guide/getting-started/'

/** Static hosts serve this redirect without a Next.js server or client JavaScript. */
export default function GuideIndex() {
  return (
    <main id="_content">
      <meta httpEquiv="refresh" content={`0; url=${gettingStarted}`} />
      <Link href={gettingStarted}>Getting started</Link>
    </main>
  )
}
