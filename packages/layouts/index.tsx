import type { ReactNode } from 'react'
import Image from 'next/image'
import { MainMenu } from './main-menu'
import type { Site } from './sites'
import header from '@repo/branding/header.png'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/source-sans-3'
import './style.css'

export { Home, homePage, Guide, generateMetadata, generateStaticParams } from './pages'

/** Render the shared header and footer for one of the three static sites. */
export function siteLayout(site: Site) {
  return function Layout({ children }: { children: ReactNode }) {
    return (
      <html lang="en-GB">
        <body>
          <a className="skip" href="#_content">Skip to content</a>
          <header>
            <div className="bar">
              <a href="/" aria-label="Vigesco home">
                <Image src={header} alt="Vigesco" width={200} unoptimized preload />
              </a>
              <MainMenu site={site} />
            </div>
          </header>
          {children}
          <footer>© {new Date().getUTCFullYear()} Vigesco</footer>
        </body>
      </html>
    )
  }
}
