import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { platform } from 'node:process'
import { test } from 'node:test'

const root = join(import.meta.dirname, '..')
const read = (path) => readFileSync(join(root, path), 'utf8')
const skills = ['doop-design', 'doop-implement']
const files = [
  '.cursor-plugin/plugin.json',
  'LICENSE',
  'README.md',
  'SECURITY.md',
  'assets/logo.png',
  'mcp.json',
  ...skills.map((name) => `skills/${name}/SKILL.md`),
]

function json(path) {
  const source = read(path)
  const parsed = JSON.parse(source)
  // Round-tripping also rejects duplicate keys hidden by JSON.parse.
  assert.equal(source.trim().replaceAll('\r\n', '\n'), JSON.stringify(parsed, null, 2), path)
  return parsed
}

test('only reviewed files ship, with no symlinks, hooks or executable bits', () => {
  const allowed = new Set([...files, 'tests/package.test.mjs'])
  function visit(dir) {
    for (const entry of readdirSync(join(root, dir))) {
      const path = dir ? dir + '/' + entry : entry
      if (path === '.git') continue
      const stat = lstatSync(join(root, path))
      if (stat.isDirectory()) {
        assert.ok(
          [...allowed].some((file) => file.startsWith(path + '/')),
          path,
        )
        visit(path)
      } else {
        assert.ok(allowed.has(path) && stat.isFile(), path)
        if (platform !== 'win32') assert.equal(stat.mode & 0o111, 0, path)
      }
    }
  }
  visit('')
  const bytes = files.reduce((sum, file) => sum + lstatSync(join(root, file)).size, 0)
  assert.ok(bytes < 48 * 1024, `Review plugin size (${bytes} bytes)`)
})

test('the single plugin exposes only the two skills and the remote server', () => {
  const { description, keywords, version, ...fields } = json('.cursor-plugin/plugin.json')
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  assert.ok(typeof description === 'string')
  assert.ok(description.includes('Doop') && description.length <= 200)
  assert.ok(Array.isArray(keywords) && keywords.includes('design'))
  assert.equal(new Set(keywords).size, keywords.length)
  assert.ok(keywords.every((tag) => typeof tag === 'string' && /^[a-z-]+$/.test(tag)))
  assert.deepEqual(fields, {
    name: 'doop',
    displayName: 'Doop',
    author: { name: 'Doop' },
    homepage: 'https://doop.design',
    repository: 'https://github.com/doop-design/doop-cursor-plugin',
    license: 'MIT',
    logo: 'assets/logo.png',
    mcpServers: './mcp.json',
    skills: './skills/',
  })
})

test('OAuth goes to one fixed HTTPS endpoint without commands, headers or variables', () => {
  assert.deepEqual(json('mcp.json'), { mcpServers: { doop: { url: 'https://doop.design/mcp' } } })
})

test('the local logo matches the reviewed 512 px Doop PNG', () => {
  const logo = readFileSync(join(root, 'assets/logo.png'))
  const digest = createHash('sha256').update(logo).digest('hex')
  assert.equal(digest, '529bac80571a2364179f499d8275d6899811f3e6980244fddd0d9306337e3b6e')
})

test('the plugin includes MIT terms and links to privacy, terms and security help', () => {
  assert.match(
    read('LICENSE'),
    /^MIT License[\s\S]*Permission is hereby granted[\s\S]*THE SOFTWARE IS PROVIDED "AS IS"/,
  )
  const readme = read('README.md')
  assert.ok(readme.includes(json('.cursor-plugin/plugin.json').repository))
  assert.ok(readme.includes('AGPLv3'))
  for (const url of ['https://doop.design/privacy', 'https://doop.design/terms', 'SECURITY.md']) {
    assert.ok(readme.includes('](' + url + ')'), url)
  }
})

// Guard documented capabilities. Runtime permissions still come from the client and Doop.
const handoffReads = [
  'get_guide',
  'get_profile',
  'list_canvases',
  'get_canvas',
  'get_frame',
  'get_frame_screenshot',
  'inspect_frame',
  'get_tokens',
  'get_guidelines',
]
const designTools = [
  ...handoffReads,
  'list_folders',
  'list_guidelines',
  'create_canvas',
  'set_status',
  'create_tokens',
  'create_components',
  'create_frame',
  'append_frame_html',
  'edit_frame_html',
  'update_frame',
]
for (const [name, tools] of [
  ['doop-implement', handoffReads],
  ['doop-design', designTools],
]) {
  test(name + ' mentions only reviewed tool names and parameters', () => {
    const source = read(`skills/${name}/SKILL.md`)
    const mentions = new Set(source.match(/\b[a-z]+(?:_[a-z]+)+\b/g))
    const parameters =
      name === 'doop-design'
        ? ['agent_name', 'canvas_id', 'expand_components', 'html_chunk', 'old_str', 'new_str']
        : ['agent_name', 'page_id', 'expand_components']
    assert.deepEqual(mentions, new Set([...tools, ...parameters]))
    for (const tool of tools) assert.ok(source.includes('`' + tool + '`') || source.includes('`' + tool + '('), tool)
  })
}

for (const skill of skills) {
  test(`${skill} is discoverable with bounded, plain-text instructions`, () => {
    const source = read(`skills/${skill}/SKILL.md`)
    const [start, name, description, end, ...body] = source.split(/\r?\n/)
    assert.deepEqual([start, name, end], ['---', 'name: ' + skill, '---'])
    assert.match(description, /^description: [\w ,.'-]+Doop[\w ,.'-]+$/)
    assert.ok(description.length <= 260)
    assert.deepEqual(
      new Set(source.match(/https?:\/\/[^\s`]+/gi)),
      new Set([
        'https://doop.design/mcp',
        'https://doop.design/c/<canvasId>',
        'https://doop.design/c/<canvasId>?frame=<frameId>',
      ]),
    )
    assert.ok(Buffer.byteLength(source) < 5120)
    assert.match(body.join('\n'), /get_guide\(\{ topic: "doop-instructions" \}\)/)
    assert.doesNotMatch(source, /http:\/\/|https:\/\/(?!doop\.design\/)|[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/i)
  })
}
