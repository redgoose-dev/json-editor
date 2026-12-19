import JsonEditor from '@redgoose/json-editor'

declare const editor: JsonEditor
declare const json: boolean
const data: object = editor.export()
const formatted: string = editor.export(undefined, true, 2)
const compact: string = editor.export(undefined, true, false)
const dynamic: object|string = editor.export(undefined, json)
// @ts-expect-error Default export returns data
const invalid: string = editor.export()
