import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const output = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(output, { recursive: true })
cpSync(join(import.meta.dirname, 'game'), join(output, 'game'), { recursive: true })
const shotsSrc = join(import.meta.dirname, 'screenshots')
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, join(output, 'screenshots'), { recursive: true })
} else {
  // Screenshots are stored base64-encoded so the repo stays text-only;
  // decode them back to the exact JPEG bytes for the dossier.
  mkdirSync(join(output, 'screenshots'), { recursive: true })
  const raw = readFileSync(join(import.meta.dirname, 'screenshots.b64.txt'), 'utf8')
  for (const block of raw.trim().split(/\n\n+/)) {
    const [name, ...lines] = block.split('\n')
    writeFileSync(join(output, 'screenshots', name.trim()), Buffer.from(lines.join(''), 'base64'))
  }
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
})
writeFileSync(join(output, 'dossier.json'), dossier)
