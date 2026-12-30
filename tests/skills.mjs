import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { test } from 'node:test'
import { read, skills } from './contracts.mjs'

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

for (const skill of skills) {
  const path = `skills/${skill}/SKILL.md`
  test(`${skill} uses the reviewed tool and snake_case argument vocabulary`, () => {
    const expected =
      skill === 'doop-design'
        ? [...designTools, 'agent_name', 'canvas_id', 'expand_components', 'html_chunk', 'old_str', 'new_str']
        : [...handoffReads, 'agent_name', 'page_id', 'expand_components']
    const mentions = read(path).match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/gi)
    assert.deepEqual(new Set(mentions), new Set(expected))
  })

  test(`${skill} is discoverable with bounded, plain-text instructions`, () => {
    const source = read(path)
    const [start, name, description, end, ...body] = source.split('\n')
    assert.deepEqual([start, name, end], ['---', 'name: ' + skill, '---'])
    assert.match(description, /^description: [A-Za-z][\w ,.'-]*Doop[\w ,.'-]*$/)
    assert.ok(description.length <= 260)
    assert.deepEqual(
      new Set(source.match(/[a-z][\w+.-]*:\/\/[^\s`]+/gi)),
      new Set([
        'https://doop.design/mcp',
        'https://doop.design/c/<canvasId>',
        'https://doop.design/c/<canvasId>?frame=<frameId>',
      ]),
    )
    assert.ok(Buffer.byteLength(source) < 5120)
    assert.match(body.join('\n'), /get_guide\(\{ topic: "doop-instructions" \}\)/)
    assert.doesNotMatch(source, /\p{Cf}/u)
  })
}

test('new screens specify the page, empty HTML and stream boundaries', () => {
  const design = read('skills/doop-design/SKILL.md')
  assert.match(design, /`create_frame`[^.]*\bpageId\b[^.]*html: ""/)
  assert.match(design, /`start: true`[^.]*\bversion\b[^.]*first chunk[^.]*`done: true`[^.]*last/)
})
