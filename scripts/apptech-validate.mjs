import { readFileSync } from 'node:fs'
import { parseCatalog, summarize } from '../src/lib/apptech/model.ts'

const filename = process.argv[2] ?? 'src/lib/apptech/catalog.json'
const parsed = parseCatalog(JSON.parse(readFileSync(filename, 'utf-8')))
process.stdout.write(JSON.stringify({ date: parsed.date, ...summarize(parsed) }) + '\n')
