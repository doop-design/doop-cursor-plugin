import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const root = join(import.meta.dirname, '..')
export const read = (path) => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n')
export const skills = ['doop-design', 'doop-implement']
