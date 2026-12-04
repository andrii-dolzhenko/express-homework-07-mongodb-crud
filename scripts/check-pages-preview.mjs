// Validate the generated preview without running a browser or calling APIs.
import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve, join, extname } from 'node:path'
import { JSDOM } from 'jsdom'

const ROOT = resolve('.pages-dist')
const BASE = (process.env.PAGES_BASE_PATH || '/express-homework-07-mongodb-crud').replace(/\/$/, '')
const ORIGIN = 'https://andrii-dolzhenko.github.io'
const pages = []

async function crawl(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name)
    if (entry.isDirectory()) await crawl(full)
    else if (entry.name === 'index.html') pages.push(full)
  }
}

async function exists(file) {
  try { return (await stat(file)).isFile() } catch { return false }
}

async function main() {
  await crawl(ROOT)
  if (pages.length !== 10) throw new Error('Expected 10 HTML preview pages: ' + pages.length)

  for (const file of pages) {
    const html = await readFile(file, 'utf8')
    const dom = new JSDOM(html)
    const doc = dom.window.document

    if (!doc.querySelector('.preview-banner')) {
      throw new Error('Missing static preview disclaimer: ' + file)
    }
    if (doc.querySelectorAll('script').length !== 1 ||
        doc.querySelector('script')?.getAttribute('src') !== BASE + '/assets/js/pages-preview.js') {
      throw new Error('Live API script found in static preview: ' + file)
    }
    if (doc.querySelector('form.theme-form')) {
      throw new Error('Server-dependent theme form found: ' + file)
    }

    // Only browser-side theme buttons may be interactive in this export.
    for (const control of doc.querySelectorAll('button, input, select, textarea, fieldset')) {
      const themeButton = control.matches('button[type="button"][data-preview-theme], button[type="button"][data-theme-choice]')
      if (themeButton ? control.disabled : !control.disabled) {
        throw new Error('Unexpected control state in ' + file + ': ' + control.outerHTML)
      }
    }

    for (const element of doc.querySelectorAll('[href], [src]')) {
      for (const attr of ['href', 'src']) {
        const value = element.getAttribute(attr)
        if (!value?.startsWith('/') || value.startsWith('//')) continue
        if (!value.startsWith(BASE + '/')) {
          throw new Error('Incorrect preview base path: ' + value)
        }

        const url = new URL(value, ORIGIN)
        const rel = decodeURIComponent(url.pathname.slice(BASE.length + 1))
        const target = join(ROOT, rel)
        const path = rel.endsWith('/') || !extname(rel) ? join(target, 'index.html') : target
        if (!(await exists(path))) {
          throw new Error('Broken preview URL in ' + file + ': ' + value)
        }
      }
    }
  }

  for (const page of ['index.html', 'demo/index.html']) {
    const dashboard = new JSDOM(await readFile(join(ROOT, page), 'utf8')).window.document
    for (const id of ['#auth-submit', '#demo-email', '#demo-password', '#check-access', '#demo-logout', '#session-check', '#session-reset']) {
      if (!dashboard.querySelector(id)?.disabled) {
        throw new Error('Missing or enabled live control in ' + page + ': ' + id)
      }
    }
    if (dashboard.querySelectorAll('.demo-tabs button:disabled').length !== 2 ||
        !dashboard.querySelector('a[href="' + BASE + '/articles/database/"]')) {
      throw new Error('Invalid dashboard preview: ' + page)
    }
  }
  for (const path of ['demo/index.html', 'demo/icon/index.html', 'users/index.html', 'articles/index.html', 'articles/database/index.html']) {
    if (!(await exists(join(ROOT, path)))) throw new Error('Missing static page: ' + path)
  }

  const databasePage = new JSDOM(
    await readFile(join(ROOT, 'articles/database/index.html'), 'utf8')
  ).window.document

  if (databasePage.querySelector('.database-status')?.textContent.trim() !== 'Static sample data') {
    throw new Error('Database preview must identify sample data')
  }

  if (databasePage.querySelectorAll('.database-card').length !== 3) {
    throw new Error('Expected three sample database documents')
  }

  if (databasePage.body.textContent.includes('Read successful')) {
    throw new Error('Database preview must not claim a successful live query')
  }

  for (const id of ['db-check-auth', 'db-query-fields', 'db-operation-fields', 'db-execute', 'db-example', 'db-operation', 'db-payload']) {
    if (!databasePage.getElementById(id)?.disabled) {
      throw new Error('Missing or enabled database control: ' + id)
    }
  }
  if (databasePage.querySelector('#db-operation')?.options.length !== 7 ||
      databasePage.querySelector('#db-response')?.textContent !== 'Static preview: no live API response.' ||
      databasePage.querySelector('.db-session .db-hint')?.textContent !== 'Session renewal is available only in the local application.') {
    throw new Error('Invalid database preview content')
  }

  const originalIcon = await readFile(resolve('src/public/favicon.ico'))
  for (const file of ['favicon.ico', 'assets/favicon.ico']) {
    if (!originalIcon.equals(await readFile(join(ROOT, file)))) {
      throw new Error('Favicon differs from source: ' + file)
    }
  }
  for (const file of ['assets/js/demo.js', 'assets/js/database.js']) {
    if (await exists(join(ROOT, file))) throw new Error('Live client exported: ' + file)
  }
  console.log('Verified both dashboards, database controls and favicon integrity.')

  console.log('Verified MongoDB static sample documents.')
  console.log('Verified ' + pages.length + ' HTML pages, disclaimers, disabled actions, and local links.')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
