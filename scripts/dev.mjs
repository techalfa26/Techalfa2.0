import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { superviseDevProcesses } from './devLifecycle.mjs'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const galleryBuild = spawnSync(process.execPath, [resolve(projectRoot, 'scripts/build-gallery.mjs')], {
  cwd:projectRoot,
  stdio:'inherit',
})

if (galleryBuild.error) throw galleryBuild.error
if (galleryBuild.status !== 0) process.exit(galleryBuild.status ?? 1)

const processes = [
  { name:'API', script:resolve(projectRoot, 'server/src/server.js'), args:[] },
  { name:'Vite', script:resolve(projectRoot, 'node_modules/vite/bin/vite.js'), args:process.argv.slice(2) },
].map(({ name, script, args }) => ({
  name,
  child:spawn(process.execPath, [script, ...args], { cwd:projectRoot, env:process.env, stdio:'inherit' }),
}))

superviseDevProcesses(processes)
