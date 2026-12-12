import { readFileSync } from 'node:fs'
import { cache } from 'react'
import { notFound } from 'next/navigation'

export type Page = {
  path: string
  title: string
  html: string
  headings: { id: string, text: string, level: string }[]
}

export const pages = cache((): Page[] =>
  JSON.parse(readFileSync('pages.generated.json', 'utf8'))
)

type Params = { params: Promise<{ slug: string[] }> }

async function findPage({ params }: Params) {
  const { slug } = await params
  return pages().find(page => page.path === '/' + slug.join('/')) ?? notFound()
}

export function generateStaticParams() {
  return pages().filter(page => page.path !== '/').map(page => ({
    slug: page.path.slice(1).split('/'),
  }))
}

export async function generateMetadata(props: Params) {
  return { title: (await findPage(props)).title + ' | Vigesco' }
}

function Article({ page }: { page: Page }) {
  const sections = page.headings.filter(h => h.level === 'h2')
  return (
    <>
      <main id="_content">
        <div className="railway" aria-hidden="true" />
        <h1>{page.title}</h1>
        <article dangerouslySetInnerHTML={{ __html: page.html }} />
      </main>
      <aside>
        {sections.length > 0 && (
          <nav aria-label="On this page">
            <strong>On this page</strong>
            {sections.map(h =>
              <a key={h.id} href={'#' + h.id}>{h.text}</a>
            )}
          </nav>
        )}
      </aside>
    </>
  )
}

export async function Guide(props: Params) {
  return <Article page={await findPage(props)} />
}

export function Home() {
  return <Article page={pages().find(page => page.path === '/') ?? notFound()} />
}
