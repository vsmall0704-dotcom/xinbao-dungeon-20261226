import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
mkdirSync(destination, { recursive: true })
for (const name of ['game', 'screenshots']) {
  cpSync(resolve(import.meta.dirname, name), resolve(destination, name), { recursive: true })
}
const entry = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
})
writeFileSync(resolve(destination, 'dossier.json'), entry)
