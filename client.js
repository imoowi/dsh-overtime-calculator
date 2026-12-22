window.__ModuleLoader__.load({
  id: 'dsh-overtime-calculator',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'overtime-calculator'
    const PANEL_ID = 'overtime-calculator'
    const TYPE_KEYS = ['weekday', 'weekend', 'holiday', 'overnight']
    const DEFAULT_RATES = { weekday: 1.5, weekend: 2, holiday: 3, overnight: 2.5 }
    const qrImageUrl = require.asset(
      'plugins/dsh-overtime-calculator/assets/wechat-qr-28a3dc2d8e08.jpg'
    )

    const zh = {
      'nav.label': '加班计算器',
      'page.title': '加班计算器',
      'page.subtitle': '按「时长 × 基础时薪 × 倍率」估算本次加班费，口径取自加班计小程序。',
      'action.reset': '重置',
      'mobile.title': '移动加班计',
      'mobile.note': '微信扫一扫，打开「灰灰加班计」小程序',
      'mobile.qrAlt': '灰灰加班计微信小程序码',
      'form.title': '本次加班',
      'block.type': '加班类型',
      'type.weekday': '工作日延时',
      'type.weekend': '周末加班',
      'type.holiday': '法定节假日',
      'type.overnight': '通宵',
      'rate.times': '×{rate}',
      'block.duration': '时间与时长',
      'mode.label': '计时方式',
      'mode.range': '按时间段',
      'mode.duration': '按时长',
      'field.start': '开始时间',
      'field.end': '结束时间',
      'field.duration': '加班时长',
      'field.durationUnit': '小时',
      'placeholder.time': 'HH:mm',
      'placeholder.duration': '例如 2.5',
      'hint.range': '结束时间早于开始时间时，自动按跨天计算。',
      'hint.duration': '可填小数，例如 2.5 表示 2 小时 30 分。',
      'note.crossesMidnight': '已按跨天计算',
      'block.pay': '薪资',
      'field.baseWage': '基础时薪',
      'field.wageUnit': '元/小时',
      'field.rate': '加班倍率',
      'placeholder.wage': '输入你的时薪',
      'placeholder.rate': '1.5',
      'rate.unit': '×',
      'hint.pay': '倍率随加班类型自动填入，可直接修改；切换类型会恢复该类型的默认倍率。',
      'summary.estimate': '估算加班费',
      'summary.badge': '估算',
      'summary.amount': '¥{amount}',
      'summary.durationAndRate': '{duration} · ×{rate}',
      'summary.needWage': '填写基础时薪后显示金额',
      'summary.needWageHint': '不会预填或猜一个时薪。',
      'formula.line': '{minutes} 分钟 ÷ 60 × ¥{wage}/小时 × {rate} ≈ ¥{amount}',
      'summary.fix': '请先修正标红的输入项',
      'error.wage': '请输入大于 0 的基础时薪',
      'error.rate': '请输入大于 0 的加班倍率',
      'error.timeFormat': '请输入 HH:mm 格式的时间，例如 18:30',
      'error.sameTime': '开始时间和结束时间不能相同',
      'error.duration': '请输入至少 1 分钟的加班时长',
      'error.tooLarge': '数值过大，请检查时长、时薪和倍率',
      'duration.minutes': '{minutes} 分钟',
      'duration.hours': '{hours} 小时',
      'duration.both': '{hours} 小时 {minutes} 分',
      'method.title': '计算口径',
      'method.formula': '加班费 = 时长（小时）× 基础时薪 × 加班倍率',
      'method.crossday': '结束时间早于开始时间时，按跨到次日计算。',
      'method.privacy': '只做估算，不会读取或保存你的加班记录。',
    }

    const en = {
      'nav.label': 'Overtime calculator',
      'page.title': 'Overtime calculator',
      'page.subtitle': 'Estimate this overtime payment with hours × base hourly wage × multiplier. The rules follow the 加班计 mini-program.',
      'action.reset': 'Reset',
      'mobile.title': 'Overtime on mobile',
      'mobile.note': 'Scan with WeChat to open the 灰灰加班计 mini-program',
      'mobile.qrAlt': 'WeChat mini-program code for 灰灰加班计',
      'form.title': 'This overtime',
      'block.type': 'Overtime type',
      'type.weekday': 'Weekday overtime',
      'type.weekend': 'Weekend overtime',
      'type.holiday': 'Public holiday',
      'type.overnight': 'Overnight',
      'rate.times': '×{rate}',
      'block.duration': 'Time and duration',
      'mode.label': 'Calculate by',
      'mode.range': 'Time range',
      'mode.duration': 'Duration',
      'field.start': 'Start time',
      'field.end': 'End time',
      'field.duration': 'Overtime duration',
      'field.durationUnit': 'hours',
      'placeholder.time': 'HH:mm',
      'placeholder.duration': 'e.g. 2.5',
      'hint.range': 'If the end time is earlier than the start time, it is treated as the next day.',
      'hint.duration': 'Decimals are fine: 2.5 means 2 hours 30 minutes.',
      'note.crossesMidnight': 'Counted across midnight',
      'block.pay': 'Pay',
      'field.baseWage': 'Base hourly wage',
      'field.wageUnit': 'CNY/hour',
      'field.rate': 'Overtime multiplier',
      'placeholder.wage': 'Enter your hourly rate',
      'placeholder.rate': '1.5',
      'rate.unit': '×',
      'hint.pay': 'The multiplier follows the selected type and can be edited; switching types restores the default.',
      'summary.estimate': 'Estimated overtime pay',
      'summary.badge': 'Estimate',
      'summary.amount': '¥{amount}',
      'summary.durationAndRate': '{duration} · ×{rate}',
      'summary.needWage': 'Enter your base hourly wage to see an amount',
      'summary.needWageHint': 'We never prefill or guess a wage.',
      'formula.line': '{minutes} min ÷ 60 × ¥{wage}/h × {rate} ≈ ¥{amount}',
      'summary.fix': 'Fix the highlighted fields first',
      'error.wage': 'Enter a base hourly wage greater than 0',
      'error.rate': 'Enter an overtime multiplier greater than 0',
      'error.timeFormat': 'Use HH:mm, for example 18:30',
      'error.sameTime': 'Start and end times must be different',
      'error.duration': 'Enter an overtime duration of at least 1 minute',
      'error.tooLarge': 'Values are too large. Check the duration, wage, and multiplier.',
      'duration.minutes': '{minutes} min',
      'duration.hours': '{hours} h',
      'duration.both': '{hours} h {minutes} min',
      'method.title': 'How it is calculated',
      'method.formula': 'Overtime pay = hours × base hourly wage × overtime multiplier',
      'method.crossday': 'An end time earlier than the start time is counted into the next day.',
      'method.privacy': 'Estimate only — your overtime records are never read or saved.',
    }

    const pageCss = `
.otcalc-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.6;
}
.otcalc-scroll {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.otcalc-content {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  max-width: calc(960px + 2 * clamp(24px, 4vw, 48px));
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
}
.otcalc-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 20px;
}
[data-platform='darwin'] .otcalc-heading {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.otcalc-heading-text { min-width: 0; max-width: 100%; }
.otcalc-heading h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  line-height: 28px;
}
.otcalc-lede {
  margin: 6px 0 0;
  max-width: 62ch;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 21px;
}
.otcalc-reset {
  flex: none;
  box-sizing: border-box;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.otcalc-reset:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.otcalc-page button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.otcalc-grid {
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1.32fr) minmax(280px, 0.82fr);
  gap: 20px;
  align-items: start;
  align-content: stretch;
}
.otcalc-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-self: stretch;
  min-width: 0;
}
.otcalc-card {
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  padding: 22px;
}
.otcalc-card-title {
  margin: 0 0 18px;
  font-size: 15px;
  font-weight: 600;
  line-height: 23px;
}
.otcalc-block { min-width: 0; }
.otcalc-block + .otcalc-block {
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.otcalc-block-title {
  margin: 0 0 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.02em;
}
.otcalc-block-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 10px;
}
.otcalc-block-head .otcalc-block-title { margin: 0; }
.otcalc-types {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
.otcalc-type {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: border-color .15s, background-color .15s;
}
@media (hover: hover) {
  .otcalc-type:hover { border-color: var(--dsw-alias-border-l2); }
}
.otcalc-type[aria-pressed='true'] {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-base));
}
.otcalc-type-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.otcalc-type-rate {
  flex: none;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.otcalc-type[aria-pressed='true'] .otcalc-type-rate { color: var(--dsw-alias-brand-primary); }
.otcalc-mode {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
}
.otcalc-mode-button {
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.otcalc-mode-button[aria-pressed='true'] {
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
.otcalc-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.otcalc-fields--single { grid-template-columns: minmax(0, 1fr); }
.otcalc-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.otcalc-field-label { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.otcalc-field-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
.otcalc-control {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  transition: border-color .15s, box-shadow .15s;
}
.otcalc-control:hover { border-color: var(--dsw-alias-border-l2); }
.otcalc-control:focus-within {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.otcalc-control[data-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
.otcalc-input {
  flex: 1;
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 15px;
  line-height: 22px;
  font-variant-numeric: tabular-nums;
}
.otcalc-input::placeholder { color: var(--dsw-alias-label-tertiary); opacity: 1; }
.otcalc-input[type='number'] { appearance: textfield; -moz-appearance: textfield; }
.otcalc-input::-webkit-inner-spin-button,
.otcalc-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
.otcalc-suffix { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 12px; white-space: nowrap; }
.otcalc-hint { margin: 8px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.otcalc-cross { color: var(--dsw-alias-brand-primary); }
.otcalc-result {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1));
  background: linear-gradient(160deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)) 0%, var(--dsw-alias-bg-layer-1) 55%);
}
.otcalc-result-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.otcalc-result-label { color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.otcalc-badge {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  font-weight: 500;
  line-height: 18px;
}
.otcalc-amount {
  margin: 6px 0 2px;
  font-size: 42px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.otcalc-amount--empty { color: var(--dsw-alias-label-tertiary); font-weight: 500; }
.otcalc-sub { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.otcalc-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 12px 0 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 13px;
  line-height: 20px;
}
.otcalc-empty {
  margin-top: 12px;
  padding: 13px 14px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 10px;
}
.otcalc-empty-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.otcalc-empty-body { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.otcalc-equation {
  margin-top: 16px;
  padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.otcalc-method { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
.otcalc-method-title { margin: 0 0 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; line-height: 18px; }
.otcalc-method-line { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; }
.otcalc-method-line + .otcalc-method-line { margin-top: 4px; }
.otcalc-mobile-card {
  box-sizing: border-box;
  align-self: stretch;
  width: 100%;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}
.otcalc-mobile-qr { display: block; width: 100%; max-width: 208px; height: auto; aspect-ratio: 1; margin: 0 auto; }
.otcalc-mobile-title { margin: 12px 0 0; font-size: 15px; font-weight: 600; line-height: 22px; }
.otcalc-mobile-note { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
@media (max-width: 820px) {
  .otcalc-grid { flex: 0 0 auto; grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 767px) {
  .otcalc-content { padding-inline: 20px; }
  .otcalc-heading { padding-top: 20px; margin-bottom: 16px; }
  [data-platform='darwin'] .otcalc-heading { padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px)); }
  .otcalc-card { padding: 18px; }
}
@media (max-width: 560px) {
  .otcalc-fields { grid-template-columns: minmax(0, 1fr); }
  .otcalc-types { grid-template-columns: minmax(0, 1fr); }
}
@media (pointer: coarse) {
  .otcalc-input { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .otcalc-page * { transition: none !important; animation: none !important; }
}
`

    function defaultTypeForToday() {
      const day = new Date().getDay()
      return day === 0 || day === 6 ? 'weekend' : 'weekday'
    }

    function freshForm() {
      const type = defaultTypeForToday()
      return {
        mode: 'range',
        type,
        rate: String(DEFAULT_RATES[type]),
        baseWage: '',
        start: '18:30',
        end: '21:00',
        duration: '2.5',
      }
    }

    let formState = freshForm()
    const stateListeners = new Set()
    function subscribeState(listener) {
      stateListeners.add(listener)
      return () => { stateListeners.delete(listener) }
    }
    function getStateSnapshot() { return formState }
    function updateState(patch) {
      formState = { ...formState, ...patch }
      for (const listener of Array.from(stateListeners)) listener()
    }
    function resetForm() { updateState(freshForm()) }

    function parseClock(value) {
      if (typeof value !== 'string') return null
      const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
      if (!match) return null
      const hours = Number(match[1])
      const minutes = Number(match[2])
      if (hours > 23 || minutes > 59) return null
      return hours * 60 + minutes
    }

    function normalizeClock(value) {
      const minutes = parseClock(value)
      if (minutes === null) return value
      return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    }

    function formatRate(rate) {
      return String(Number(rate))
    }

    function durationText(minutes, t) {
      const hours = Math.floor(minutes / 60)
      const rest = minutes % 60
      if (hours === 0) return t('duration.minutes', { minutes: rest })
      if (rest === 0) return t('duration.hours', { hours })
      return t('duration.both', { hours, minutes: rest })
    }

    function inspectForm(form) {
      const wageText = String(form.baseWage ?? '').trim()
      const wageGiven = wageText !== ''
      const wage = Number(wageText)
      const wageValid = wageGiven && Number.isFinite(wage) && wage > 0

      const rateText = String(form.rate ?? '').trim()
      const rate = Number(rateText)
      const rateValid = rateText !== '' && Number.isFinite(rate) && rate > 0

      let minutes = null
      let crosses = false
      let startError = null
      let endError = null
      let durationError = null
      if (form.mode === 'range') {
        const start = parseClock(form.start)
        const end = parseClock(form.end)
        if (start === null) startError = 'error.timeFormat'
        if (end === null) endError = 'error.timeFormat'
        if (start !== null && end !== null) {
          let difference = end - start
          if (difference < 0) {
            difference += 24 * 60
            crosses = true
          }
          if (difference === 0) {
            startError = 'error.sameTime'
            endError = 'error.sameTime'
          }
          else minutes = difference
        }
      } else {
        const text = String(form.duration ?? '').trim()
        const hours = Number(text)
        if (text === '' || !Number.isFinite(hours) || hours <= 0) durationError = 'error.duration'
        else {
          const rawMinutes = hours * 60
          if (!Number.isFinite(rawMinutes)) durationError = 'error.tooLarge'
          else {
            minutes = Math.round(rawMinutes)
            if (minutes <= 0) durationError = 'error.duration'
          }
        }
      }

      let errorKey = startError || endError || durationError
        || (!rateValid ? 'error.rate' : (wageGiven && !wageValid ? 'error.wage' : null))
      let amount = null
      if (errorKey === null && wageValid && minutes !== null) {
        const rawAmount = (minutes / 60) * wage * rate
        if (!Number.isFinite(rawAmount)) errorKey = 'error.tooLarge'
        else amount = Number(rawAmount.toFixed(2))
      }
      return {
        wageGiven, wage, wageValid, rate, rateValid, minutes, crosses,
        startError, endError, durationError, errorKey, amount,
      }
    }

    function NumberField(props) {
      const {
        label, value, onChange, placeholder, suffix, invalid, inputMode, maxLength,
        onBlur, fieldName, describedBy, errorId, errorText,
      } = props
      const inputId = `otcalc-input-${fieldName}`
      const descriptionIds = [describedBy, errorText ? errorId : null].filter(Boolean).join(' ') || undefined
      return h('div', { className: 'otcalc-field' },
        h('label', { className: 'otcalc-field-label', htmlFor: inputId }, label),
        h('span', { className: 'otcalc-control', 'data-invalid': invalid ? 'true' : undefined },
          h('input', {
            className: 'otcalc-input',
            type: 'text',
            id: inputId,
            name: fieldName,
            value,
            placeholder,
            inputMode: inputMode || 'decimal',
            maxLength,
            autoComplete: 'off',
            autoCapitalize: 'none',
            autoCorrect: 'off',
            spellCheck: false,
            'aria-invalid': invalid ? true : undefined,
            'aria-describedby': descriptionIds,
            onChange: event => onChange(event.target.value),
            onBlur,
          }),
          suffix ? h('span', { className: 'otcalc-suffix' }, suffix) : null
        ),
        errorText ? h('span', { className: 'otcalc-field-error', id: errorId }, errorText) : null
      )
    }

    function CalculatorMethodIcon({ size }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, focusable: 'false',
      },
      h('rect', { x: 5, y: 3.5, width: 14, height: 17, rx: 3, stroke: 'currentColor', strokeWidth: 1.7 }),
      h('rect', { x: 8.5, y: 6.8, width: 7, height: 2.5, rx: 0.8, stroke: 'currentColor', strokeWidth: 1.5 }),
      h('circle', { cx: 9.4, cy: 13, r: 0.95, fill: 'currentColor' }),
      h('circle', { cx: 14.6, cy: 13, r: 0.95, fill: 'currentColor' }),
      h('circle', { cx: 9.4, cy: 17, r: 0.95, fill: 'currentColor' }),
      h('circle', { cx: 14.6, cy: 17, r: 0.95, fill: 'currentColor' })
      )
    }

    function OvertimePage(props) {
      const { t } = props
      const form = React.useSyncExternalStore(subscribeState, getStateSnapshot, getStateSnapshot)
      const calc = inspectForm(form)
      const ready = calc.amount !== null
      const duration = calc.minutes !== null ? durationText(calc.minutes, t) : null
      const rateText = calc.rateValid ? formatRate(calc.rate) : null
      const wageText = calc.wageValid ? String(calc.wage) : null
      const amountText = calc.amount !== null ? calc.amount.toFixed(2) : null
      const durationInvalid = form.mode === 'duration' && calc.durationError !== null

      function selectType(key) {
        if (key === form.type) return
        updateState({ type: key, rate: String(DEFAULT_RATES[key]) })
      }

      function modeButton(key, label) {
        return h('button', {
          key,
          type: 'button',
          className: 'otcalc-mode-button',
          'aria-pressed': form.mode === key,
          onClick: () => updateState({ mode: key }),
        }, label)
      }

      function timeFields() {
        if (form.mode === 'duration') {
          return h('div', null,
            h('div', { className: 'otcalc-fields otcalc-fields--single' },
              h(NumberField, {
                key: 'duration',
                fieldName: 'duration',
                label: t('field.duration'),
                value: form.duration,
                placeholder: t('placeholder.duration'),
                suffix: t('field.durationUnit'),
                invalid: durationInvalid,
                errorId: 'otcalc-duration-error',
                errorText: durationInvalid ? t(calc.durationError) : null,
                describedBy: 'otcalc-duration-hint',
                onChange: value => updateState({ duration: value }),
              })
            ),
            h('p', { className: 'otcalc-hint', id: 'otcalc-duration-hint' }, t('hint.duration'))
          )
        }
        return h('div', null,
          h('div', { className: 'otcalc-fields' },
            h(NumberField, {
              key: 'start',
              fieldName: 'start',
              label: t('field.start'),
              value: form.start,
              placeholder: t('placeholder.time'),
              inputMode: 'text',
              maxLength: 5,
              invalid: calc.startError !== null,
              errorId: 'otcalc-start-error',
              errorText: calc.startError ? t(calc.startError) : null,
              describedBy: 'otcalc-range-hint',
              onChange: value => updateState({ start: value }),
              onBlur: event => updateState({ start: normalizeClock(event.target.value) }),
            }),
            h(NumberField, {
              key: 'end',
              fieldName: 'end',
              label: t('field.end'),
              value: form.end,
              placeholder: t('placeholder.time'),
              inputMode: 'text',
              maxLength: 5,
              invalid: calc.endError !== null,
              errorId: 'otcalc-end-error',
              errorText: calc.endError ? t(calc.endError) : null,
              describedBy: 'otcalc-range-hint',
              onChange: value => updateState({ end: value }),
              onBlur: event => updateState({ end: normalizeClock(event.target.value) }),
            })
          ),
          h('p', { className: 'otcalc-hint', id: 'otcalc-range-hint' },
            t('hint.range'),
            calc.crosses ? h('span', { className: 'otcalc-cross' }, ` ${t('note.crossesMidnight')}`) : null
          )
        )
      }

      const resultChildren = [
        h('div', { className: 'otcalc-result-top', key: 'top' },
          h('span', { className: 'otcalc-result-label' }, t('summary.estimate')),
          h('span', { className: 'otcalc-badge' }, t('summary.badge'))
        ),
        h('p', {
          key: 'amount',
          className: ready ? 'otcalc-amount' : 'otcalc-amount otcalc-amount--empty',
          'aria-live': 'polite',
          'aria-atomic': 'true',
        }, ready ? t('summary.amount', { amount: amountText }) : '—'),
        duration && rateText ? h('p', { className: 'otcalc-sub', key: 'sub' },
          t('summary.durationAndRate', { duration, rate: rateText })) : null,
      ]

      if (calc.errorKey) {
        resultChildren.push(h('p', { className: 'otcalc-error', role: 'status', key: 'error' },
          t(calc.errorKey === 'error.tooLarge' ? calc.errorKey : 'summary.fix')))
      } else if (!calc.wageValid) {
        resultChildren.push(h('div', { className: 'otcalc-empty', key: 'empty' },
          h('p', { className: 'otcalc-empty-title' }, t('summary.needWage')),
          h('p', { className: 'otcalc-empty-body' }, t('summary.needWageHint'))
        ))
      } else if (ready) {
        resultChildren.push(h('div', { className: 'otcalc-equation', key: 'equation' },
          t('formula.line', {
            minutes: calc.minutes,
            wage: wageText,
            rate: rateText,
            amount: amountText,
          })))
      }

      resultChildren.push(h('div', { className: 'otcalc-method', key: 'method' },
        h('h3', { className: 'otcalc-method-title' }, t('method.title')),
        h('p', { className: 'otcalc-method-line' }, t('method.formula')),
        h('p', { className: 'otcalc-method-line' }, t('method.crossday')),
        h('p', { className: 'otcalc-method-line' }, t('method.privacy'))
      ))

      return h('div', { className: 'otcalc-page', 'data-otcalc': 'page' },
        h('style', { key: 'style' }, pageCss),
        h('div', { className: 'otcalc-scroll', key: 'scroll' },
          h('div', { className: 'otcalc-content' },
            h('header', { className: 'otcalc-heading' },
              h('div', { className: 'otcalc-heading-text' },
                h('h1', null, t('page.title')),
                h('p', { className: 'otcalc-lede' }, t('page.subtitle'))
              ),
              h('button', { type: 'button', className: 'otcalc-reset', onClick: resetForm }, t('action.reset'))
            ),
            h('div', { className: 'otcalc-grid' },
              h('section', { className: 'otcalc-card', 'aria-labelledby': 'otcalc-form-title' },
                h('h2', { className: 'otcalc-card-title', id: 'otcalc-form-title' }, t('form.title')),
                h('div', { className: 'otcalc-block', role: 'group', 'aria-label': t('block.type') },
                  h('div', { className: 'otcalc-block-title' }, t('block.type')),
                  h('div', { className: 'otcalc-types' },
                    TYPE_KEYS.map(key => h('button', {
                      key,
                      type: 'button',
                      className: 'otcalc-type',
                      'aria-pressed': form.type === key,
                      'data-type': key,
                      onClick: () => selectType(key),
                    },
                    h('span', { className: 'otcalc-type-name' }, t(`type.${key}`)),
                    h('span', { className: 'otcalc-type-rate' }, t('rate.times', { rate: DEFAULT_RATES[key] }))
                    ))
                  )
                ),
                h('div', { className: 'otcalc-block' },
                  h('div', { className: 'otcalc-block-head' },
                    h('div', { className: 'otcalc-block-title' }, t('block.duration')),
                    h('div', { className: 'otcalc-mode', role: 'group', 'aria-label': t('mode.label') },
                      modeButton('range', t('mode.range')),
                      modeButton('duration', t('mode.duration'))
                    )
                  ),
                  timeFields()
                ),
                h('div', { className: 'otcalc-block' },
                  h('div', { className: 'otcalc-block-title' }, t('block.pay')),
                  h('div', { className: 'otcalc-fields' },
                    h(NumberField, {
                      key: 'wage',
                      fieldName: 'baseHourlyWage',
                      label: t('field.baseWage'),
                      value: form.baseWage,
                      placeholder: t('placeholder.wage'),
                      suffix: t('field.wageUnit'),
                      invalid: calc.wageGiven && !calc.wageValid,
                      errorId: 'otcalc-wage-error',
                      errorText: calc.wageGiven && !calc.wageValid ? t('error.wage') : null,
                      describedBy: 'otcalc-pay-hint',
                      onChange: value => updateState({ baseWage: value }),
                    }),
                    h(NumberField, {
                      key: 'rate',
                      fieldName: 'rate',
                      label: t('field.rate'),
                      value: form.rate,
                      placeholder: t('placeholder.rate'),
                      suffix: t('rate.unit'),
                      invalid: !calc.rateValid,
                      errorId: 'otcalc-rate-error',
                      errorText: !calc.rateValid ? t('error.rate') : null,
                      describedBy: 'otcalc-pay-hint',
                      onChange: value => updateState({ rate: value }),
                    })
                  ),
                  h('p', { className: 'otcalc-hint', id: 'otcalc-pay-hint' }, t('hint.pay'))
                )
              ),
              h('div', { className: 'otcalc-side' },
                h('aside', { className: 'otcalc-card otcalc-result', 'aria-label': t('summary.estimate') },
                  ...resultChildren
                ),
                h('aside', { className: 'otcalc-mobile-card', 'aria-label': t('mobile.title') },
                  h('img', {
                    className: 'otcalc-mobile-qr',
                    src: qrImageUrl,
                    alt: t('mobile.qrAlt'),
                    width: 344,
                    height: 344,
                    draggable: false,
                    decoding: 'async',
                  }),
                  h('p', { className: 'otcalc-mobile-title' }, t('mobile.title')),
                  h('p', { className: 'otcalc-mobile-note' }, t('mobile.note'))
                )
              )
            )
          )
        )
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'overtime-calculator: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, OvertimePage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          label: () => t('nav.label'),
          locale: NS,
        }, function CalculatorNavIcon({ size }) {
          return h(CalculatorMethodIcon, { size: size || 18 })
        }))
      },
    }
  },
})
