import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import vm from 'node:vm'

let definition
globalThis.window = { __ModuleLoader__: { load(value) { definition = value } } }
vm.runInThisContext(fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8'), { filename: 'client.js' })
assert.equal(definition.id, 'dsh-overtime-calculator')

const React = {
  createElement(type, props, ...children) {
    return { type, props: props || {}, children }
  },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
}
const registrations = {}
let dictionaries
const ctx = {
  effect(fn) { fn() },
  locale: {
    register(ns, dicts) { dictionaries = { ns, ...dicts }; return () => {} },
    bind(ns) {
      return (key, params = {}) => {
        assert.equal(ns, 'overtime-calculator')
        const text = dictionaries.zh[key]
        assert.ok(text, `missing zh key ${key}`)
        return text.replace(/\{(\w+)\}/g, (_match, name) => String(params[name]))
      }
    },
  },
  slots: {
    inject(_name, callback) { callback() },
    register(options, Component) {
      registrations[options.name] = { options, Component }
      return () => {}
    },
  },
}
const assetRefs = []
function requireStub(name) {
  assert.equal(name, 'react')
  return React
}
requireStub.asset = reference => {
  assetRefs.push(reference)
  return `/plugins/${reference.slice('plugins/'.length)}`
}
const plugin = definition.factory(requireStub)
assert.deepEqual(plugin.inject, ['slots', 'locale'])
plugin.apply(ctx)
assert.equal(registrations.main.options.key, 'overtime-calculator')
assert.equal(registrations['sidebar.panellist'].options.id, 'overtime-calculator')
assert.equal(registrations.main.options.locale, 'overtime-calculator')
assert.deepEqual(Object.keys(dictionaries.zh).sort(), Object.keys(dictionaries.en).sort())
const t = (key, params) => ctx.locale.bind('overtime-calculator')(key, params)
assert.equal(registrations['sidebar.panellist'].options.label(), '加班计算器')

const renderPage = () => {
  function tree(node) {
    if (node === null || node === undefined || node === false || node === true) return null
    if (Array.isArray(node)) return node.map(tree).filter(Boolean)
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (typeof node.type === 'function') return tree(node.type({ ...node.props, children: node.children }))
    return { type: node.type, props: node.props, children: node.children.map(tree).flat().filter(node => node !== null) }
  }
  return tree(React.createElement(registrations.main.Component, { t }))
}
const text = tree => {
  if (tree === null || tree === undefined) return ''
  if (typeof tree === 'string') return tree
  if (Array.isArray(tree)) return tree.map(text).join(' ')
  return text(tree.children)
}
const walk = (tree, out = []) => {
  if (!tree) return out
  if (typeof tree === 'string') return out
  if (Array.isArray(tree)) { tree.forEach(item => walk(item, out)); return out }
  out.push(tree)
  walk(tree.children, out)
  return out
}
const find = (tree, predicate) => walk(tree).find(predicate)
const findInput = (tree, name) => find(tree, node => node.type === 'input' && node.props.name === name)
const input = (tree, name, value) => findInput(tree, name).props.onChange({ target: { value } })
const button = (tree, label) => find(tree, node => node.type === 'button' && text(node).trim() === label)

assert.deepEqual(assetRefs, ['plugins/dsh-overtime-calculator/assets/wechat-qr-28a3dc2d8e08.jpg'])
const qrFile = new URL('../assets/wechat-qr-28a3dc2d8e08.jpg', import.meta.url)
const qrHash = createHash('sha1').update(fs.readFileSync(qrFile)).digest('hex').slice(0, 12)
assert.equal(qrHash, '28a3dc2d8e08')
const qrUrl = '/plugins/dsh-overtime-calculator/assets/wechat-qr-28a3dc2d8e08.jpg'

let tree = renderPage()
assert.match(text(tree), /加班计算器/)
assert.match(text(tree), /填写基础时薪后显示金额/)
assert.match(text(tree), /估算加班费/)
assert.match(text(tree), /只做估算，不会读取或保存你的加班记录/)
const qrImage = find(tree, node => node.type === 'img')
assert.ok(qrImage, 'the QR code is always rendered')
assert.equal(qrImage.props.src, qrUrl)
assert.match(qrImage.props.alt, /灰灰加班计/)
const mobileCard = find(tree, node => node.props.className === 'otcalc-mobile-card')
assert.ok(mobileCard)
assert.match(text(mobileCard), /移动加班计/)
assert.match(text(mobileCard), /微信扫一扫/)
assert.ok(text(mobileCard).indexOf('移动加班计') < text(mobileCard).indexOf('微信扫一扫'))
assert.equal(find(tree, node => node.props['data-otcalc'] === 'mobile-trigger'), undefined)
const content = find(tree, node => node.props.className === 'otcalc-content')
const grid = content.children[content.children.length - 1]
assert.equal(grid.props.className, 'otcalc-grid')
const sideColumn = grid.children[1]
assert.equal(sideColumn.props.className, 'otcalc-side')
assert.equal(sideColumn.children[0].props.className, 'otcalc-card otcalc-result')
assert.equal(sideColumn.children[sideColumn.children.length - 1].props.className, 'otcalc-mobile-card')
const styleText = find(tree, node => node.type === 'style').children.join('')
const mobileRuleStart = styleText.indexOf('.otcalc-mobile-card {')
const mobileRule = styleText.slice(mobileRuleStart, styleText.indexOf('}', mobileRuleStart))
assert.match(mobileRule, /width: 100%/)
assert.doesNotMatch(mobileRule, /max-width|margin-top|position: sticky/)
assert.match(styleText, /\.otcalc-side \{[^}]*gap: 12px/)

// Default type depends on today, just as the mini-program's add form does.
const todayWeekend = [0, 6].includes(new Date().getDay())
const baseRate = todayWeekend ? 2 : 1.5
input(tree, 'baseHourlyWage', '50')
tree = renderPage()
let expected = (2.5 * 50 * baseRate).toFixed(2)
assert.ok(text(tree).includes(`¥${expected}`), `expected default result ¥${expected}`)
assert.ok(text(tree).includes(`150 分钟 ÷ 60 × ¥50/小时 × ${baseRate} ≈ ¥${expected}`))
assert.match(text(tree), /2 小时 30 分/)
assert.ok(find(tree, node => node.props['aria-pressed'] === true && node.props['data-type'] === (todayWeekend ? 'weekend' : 'weekday')))

// Choosing the statutory-holiday type resets the multiplier to 3x.
find(tree, node => node.props['data-type'] === 'holiday').props.onClick()
tree = renderPage()
assert.equal(findInput(tree, 'rate').props.value, '3')
assert.ok(text(tree).includes(`¥${(2.5 * 50 * 3).toFixed(2)}`))

// Custom multiplier.
input(tree, 'rate', '2.25')
tree = renderPage()
assert.ok(text(tree).includes(`¥${(2.5 * 50 * 2.25).toFixed(2)}`))
// Clicking the already selected type must not wipe a custom multiplier.
find(tree, node => node.props['data-type'] === 'holiday').props.onClick()
tree = renderPage()
assert.equal(findInput(tree, 'rate').props.value, '2.25')

// Cross-midnight with the overnight default multiplier.
find(tree, node => node.props['data-type'] === 'overnight').props.onClick()
input(tree, 'start', '23:30')
input(tree, 'end', '01:00')
tree = renderPage()
assert.equal(findInput(tree, 'rate').props.value, '2.5')
assert.match(text(tree), /已按跨天计算/)
assert.ok(text(tree).includes(`¥${(1.5 * 50 * 2.5).toFixed(2)}`))

// Only the invalid time field is marked, and its own message is associated.
input(tree, 'start', 'bad')
tree = renderPage()
assert.equal(findInput(tree, 'start').props['aria-invalid'], true)
assert.equal(findInput(tree, 'end').props['aria-invalid'], undefined)
assert.equal(findInput(tree, 'start').props.inputMode, 'text')
assert.match(findInput(tree, 'start').props['aria-describedby'], /otcalc-start-error/)
assert.match(text(tree), /请输入 HH:mm 格式的时间/)
input(tree, 'start', '23:30')
tree = renderPage()

// Duration mode accepts decimal hours.
button(tree, '按时长').props.onClick()
tree = renderPage()
input(tree, 'duration', '3.5')
find(tree, node => node.props['data-type'] === 'weekend').props.onClick()
tree = renderPage()
assert.ok(text(tree).includes(`¥${(3.5 * 50 * 2).toFixed(2)}`))

// Validation + missing wage guidance.
input(tree, 'baseHourlyWage', '-1')
tree = renderPage()
assert.match(text(tree), /请输入大于 0 的基础时薪/)
input(tree, 'baseHourlyWage', '')
tree = renderPage()
assert.match(text(tree), /填写基础时薪后显示金额/)

// Reset returns the initial form and rate of the current default type.
button(tree, '重置').props.onClick()
tree = renderPage()
assert.equal(findInput(tree, 'baseHourlyWage').props.value, '')
assert.equal(findInput(tree, 'duration'), undefined) // range mode is active again
assert.equal(findInput(tree, 'start').props.value, '18:30')

console.log('client component smoke test passed')
