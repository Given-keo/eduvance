import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// public/404.html is copied verbatim by Vite. Inject the deployed base path
// so GitHub Pages deep links resolve to the correct /<repo>/index.html.
const file = resolve(process.cwd(), 'dist/404.html')
const base = process.env.VITE_BASE_PATH || '/'
const html = readFileSync(file, 'utf8').replace('__EDUVANCE_BASE_PATH__', base)
writeFileSync(file, html)
console.log(`Injected base path "${base}" into dist/404.html`)
