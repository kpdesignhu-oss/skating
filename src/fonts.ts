import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'

const s = document.createElement('style')
s.textContent = `@font-face{font-family:'Inter Variable';font-style:normal;font-display:swap;font-weight:100 900;src:url(${inter}) format('woff2-variations');}`
document.head.appendChild(s)
