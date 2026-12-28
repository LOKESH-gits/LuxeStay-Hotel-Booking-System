/**
 * Checks that every photo referenced in src/lib/images.js exists in public/.
 *   npm run verify:images
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PHOTO_FILES } from '../src/lib/images.js'

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public')
let bad = 0
for (const f of PHOTO_FILES) {
  const ok = fs.existsSync(path.join(pub, f))
  console.log(ok ? 'OK  ' : 'MISSING', f)
  if (!ok) bad++
}
console.log(bad ? `\n${bad} image file(s) missing in public/` : '\nAll images present')
process.exit(bad ? 1 : 0)
