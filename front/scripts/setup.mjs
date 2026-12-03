// Verifica o ambiente e instala as dependências do projeto só se for preciso.
// Uso: node scripts/setup.mjs   (ou: npm run setup)
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const MIN_NODE = [22, 12, 0]

const log = (message) => console.log(`[setup] ${message}`)
const fail = (message) => {
  console.error(`[setup] ERRO: ${message}`)
  process.exit(1)
}

function run(command, args) {
  // No Windows, "npm" é um .cmd e precisa de shell.
  return spawnSync(command, args, {
    cwd: projectDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
}

function isOlderVersion(current, minimum) {
  for (let i = 0; i < minimum.length; i++) {
    if (current[i] !== minimum[i]) return current[i] < minimum[i]
  }
  return false
}

function checkNode() {
  const current = process.versions.node.split('.').map(Number)
  if (isOlderVersion(current, MIN_NODE)) {
    fail(`Node ${process.versions.node} é antigo. Instale o Node ${MIN_NODE.join('.')} ou mais novo (https://nodejs.org).`)
  }
  log(`Node ${process.versions.node} ok`)
}

function checkNpm() {
  const result = spawnSync('npm', ['--version'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) {
    fail('npm não encontrado. Ele vem junto com o Node (https://nodejs.org).')
  }
  log(`npm ${result.stdout.trim()} ok`)
}

function findMissingPackages() {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(
    readFileSync(join(projectDir, 'package.json'), 'utf8'),
  )
  return Object.keys({ ...dependencies, ...devDependencies }).filter(
    (name) => !existsSync(join(projectDir, 'node_modules', name, 'package.json')),
  )
}

function installPackages() {
  // "npm ci" instala exatamente o que está no package-lock.json.
  const command = existsSync(join(projectDir, 'package-lock.json')) ? 'ci' : 'install'
  log(`Rodando npm ${command}...`)
  if (run('npm', [command]).status !== 0) {
    fail(`npm ${command} falhou. Confira sua conexão com a internet e tente de novo.`)
  }
}

checkNode()
checkNpm()

const missing = findMissingPackages()
if (missing.length === 0) {
  log('Todas as dependências já estão instaladas.')
} else {
  log(`Faltam ${missing.length} dependência(s): ${missing.join(', ')}`)
  installPackages()
}

log('Pronto! Para rodar o app: npm run dev')
