export function addBlog(pages) {
  const index = pages.find(page => page.path === '/blog')
  if (!index) throw Error('Missing blog/index.md')

  const posts = []
  for (const page of pages) {
    if (!page.path.startsWith('/blog/')) continue
    const date = page.path.match(/^\/blog\/(\d{4}-\d{2}-\d{2})-[a-z0-9-]+$/)?.[1]
    if (!date || !Number.isFinite(Date.parse(date)) || !new Date(date).toISOString().startsWith(date)) {
      throw Error(`Expected blog/YYYY-MM-DD-slug.md with a valid date: ${page.path}`)
    }
    if (!page.summary) throw Error(`Start ${page.path} with a paragraph after the title`)
    page.date = date
    posts.push({ date, title: page.title, path: page.path, summary: page.summary })
  }
  index.posts = posts.sort((a, b) => b.date.localeCompare(a.date))
}
