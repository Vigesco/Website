import type { CSSProperties } from 'react'
import railway from '@repo/branding/railway.svg'
import Image from 'next/image'
import { homePage } from '@repo/layouts'
import icon from './vigesco.png'
import styles from './home.module.css'

// Append the fragment after bundling because CSS asset resolution drops SVG fragments.
const artwork = { '--moving-railway': `url("${railway.src}#train")` } as CSSProperties

/** The player landing page shares the site header and uses its own full-width artwork. */
export default function Home() {
  const page = homePage()

  return (
    <main className={styles.hero} style={artwork} id="_content">
      <h1>
        <Image src={icon} alt={page.title} preload unoptimized />
      </h1>
      <div dangerouslySetInnerHTML={{ __html: page.html }} />
    </main>
  )
}
