import assert from 'node:assert/strict'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const dshToolsDir = path.dirname(require.resolve('@deepseek-ai/dsh-tools/package.json', {
  paths: [process.env.DSH_INSTALL_DIR],
}))
const tools = await import(pathToFileURL(path.join(dshToolsDir, 'lib/index.js')).href)
const plugin = await import('../index.js')

let registered
plugin.apply({
  effect(fn) { fn() },
  tools: { register(tool) { registered = tool; return () => {} } },
})
assert.ok(registered, 'apply registered a tool')
assert.equal(registered.name, 'calculate_overtime')
tools.assertSupportedJsonSchema(registered.parameters)
tools.assertSupportedJsonSchema(registered.output.schema)

const sampleArgs = {
  base_hourly_wage: 50,
  overtime_type: 'weekday',
  start_time: '18:30',
  end_time: '21:00',
}
assert.deepEqual(tools.validateJsonSchemaValue(registered.parameters, sampleArgs, ''), [])
const result = await registered.execute(sampleArgs, {})
assert.equal(result.estimatedPay, 187.5)
assert.match(result.formula, /^150 分钟 ÷ 60 /)
assert.deepEqual(tools.validateJsonSchemaValue(registered.output.schema, result, ''), [])
const blocks = registered.output.render(sampleArgs, result)
assert.ok(blocks.some(block => block.type === 'text' && block.text.includes('¥187.50')))

assert.deepEqual(tools.validateJsonSchemaValue(registered.parameters, { ...sampleArgs, extra: true }, '').length > 0, true)
console.log('tool schema + execution smoke check passed', result.estimatedPay)
