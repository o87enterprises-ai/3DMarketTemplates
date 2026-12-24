// trims the shop build and keeps the demo out of search engines
import { readFileSync, rmSync, writeFileSync } from 'node:fs'

for (const unused of ['models', 'storefront.png', 'icons.svg', 'brand/nb-lockup-dark.svg', 'brand/nb-lockup-gold.svg', 'brand/nb-lockup-ivory.svg', 'brand/nb-monogram-gold.svg', 'brand/nb-monogram-ivory.svg', 'brand/nb-wordmark-gold.svg']) rmSync(`dist-shop/${unused}`, { recursive: true, force: true })
const page = 'dist-shop/index.html'
writeFileSync(page, readFileSync(page, 'utf8').replace(/<title>.*<\/title>/, '<title>Natural Beauty</title>'))
writeFileSync('dist-shop/_headers', '/*\n  X-Robots-Tag: noindex\n')
