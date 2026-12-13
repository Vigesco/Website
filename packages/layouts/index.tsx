import type { ReactNode } from 'react'
import Image from 'next/image'
import header from '@repo/branding/header.png'
import { Navigation } from './navigation'
import { pages } from './pages'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/source-sans-3'
import './style.css'

export { Home, Guide, generateMetadata, generateStaticParams } from './pages'

const sites = {
  gg: { label: 'Players', domain: 'vigesco.gg', port: 3000 },
  dev: { label: 'Developers', domain: 'dev.vigesco.gg', port: 3001 },
  pack: { label: 'Modpacks', domain: 'pack.vigesco.gg', port: 3002 },
}

export function siteLayout(site: keyof typeof sites) {
  return function Layout({ children }: { children: ReactNode }) {
    const entries = pages().filter(page => !page.date).map(({ title, path, headings }) => ({ title, path, headings }))
    return (
      <html lang="en-GB">
        <body>
          <a className="skip" href="#_content">Skip to content</a>
          <header>
            <div className="bar">
              <a href="/" aria-label="Vigesco home">
                <Image src={header} alt="Vigesco" width={200} unoptimized preload />
              </a>
              <nav aria-label="Sites">
                {Object.entries(sites).map(([key, { label, domain, port }]) => (
                  <a key={key} aria-current={key === site ? 'true' : undefined}
                    href={key === site ? '/' : process.env.NODE_ENV === 'development'
                      ? `http://localhost:${port}/` : `https://${domain}/`}>
                    {label}
                  </a>
                ))}
              </nav>
            </div>
          </header>
          <div className="workspace">
            <Navigation entries={entries} />
            {children}
          </div>
        </body>
      </html>
    )
  }
}
