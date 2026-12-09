import raw from './catalog.json'
import { parseCatalog } from './model'
export const catalog = parseCatalog(raw)
