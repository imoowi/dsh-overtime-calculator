/**
 * Overtime pay rules carried over from the 加班计 mini-program:
 *   pay = duration (hours) × base hourly wage × overtime multiplier.
 *
 * A bare HH:mm range uses the same convention as the mini-program's add form:
 * when the end clock is earlier than the start clock, the end belongs to the
 * next day. There is no date, project, or record persistence in this module.
 */

/** Supported overtime types and the mini-program's default multipliers. */
export const OVERTIME_TYPES = Object.freeze({
  weekday: Object.freeze({ name: '工作日延时', rate: 1.5 }),
  weekend: Object.freeze({ name: '周末加班', rate: 2 }),
  holiday: Object.freeze({ name: '法定节假日', rate: 3 }),
  overnight: Object.freeze({ name: '通宵', rate: 2.5 }),
})

/** Ordered ids for schemas and UI. */
export const OVERTIME_TYPE_IDS = Object.freeze(Object.keys(OVERTIME_TYPES))

/** Parse a 24-hour "H:mm" / "HH:mm" clock into minutes after midnight. */
export function parseClockTime(value) {
  if (typeof value !== 'string') return null
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

/** Human-readable duration used by the model-facing tool result. */
export function durationTextZh(totalMinutes) {
  const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} 分钟`
  if (rest === 0) return `${hours} 小时`
  return `${hours} 小时 ${rest} 分钟`
}

/** Keep a number readable without rounding its precision. */
export function formatRate(rate) {
  return String(Number(rate))
}

function positiveFinite(value, label) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) {
    throw new RangeError(`${label} must be a positive number`)
  }
  return number
}

/**
 * Calculate an overtime pay estimate.
 *
 * Provide exactly one duration form:
 *   - `startTime` and `endTime` (each "HH:mm"), or
 *   - `durationHours` (a positive number).
 *
 * `rate` is optional; when omitted the selected type's mini-program default is
 * used. `baseHourlyWage` is required and must be positive: never invent a wage.
 */
export function calculateOvertime(input = {}) {
  const {
    overtimeType = 'weekday',
    startTime,
    endTime,
    durationHours,
    rate,
  } = input

  const type = OVERTIME_TYPES[overtimeType]
  if (!type) {
    throw new RangeError(`overtimeType must be one of: ${OVERTIME_TYPE_IDS.join(', ')}`)
  }

  const baseHourlyWage = positiveFinite(input.baseHourlyWage, 'baseHourlyWage')
  const multiplier = rate === undefined || rate === null
    ? type.rate
    : positiveFinite(rate, 'rate')

  const hasStart = startTime !== undefined && startTime !== null && startTime !== ''
  const hasEnd = endTime !== undefined && endTime !== null && endTime !== ''
  const hasRange = hasStart || hasEnd
  const hasDuration = durationHours !== undefined && durationHours !== null && durationHours !== ''
  if (hasRange && hasDuration) {
    throw new RangeError('provide either startTime and endTime, or durationHours — not both')
  }
  if (!hasRange && !hasDuration) {
    throw new RangeError('provide startTime and endTime, or durationHours')
  }

  let durationMinutes
  let crossesMidnight = false
  if (hasRange) {
    if (!hasStart || !hasEnd) throw new RangeError('startTime and endTime must be provided together')
    const start = parseClockTime(startTime)
    const end = parseClockTime(endTime)
    if (start === null) throw new RangeError('startTime must use 24-hour HH:mm, for example 18:30')
    if (end === null) throw new RangeError('endTime must use 24-hour HH:mm, for example 21:00')
    durationMinutes = end - start
    if (durationMinutes < 0) {
      durationMinutes += 24 * 60
      crossesMidnight = true
    }
    if (durationMinutes === 0) throw new RangeError('startTime and endTime must be different')
  } else {
    const hours = positiveFinite(durationHours, 'durationHours')
    durationMinutes = Math.round(hours * 60)
    if (!Number.isFinite(durationMinutes)) throw new RangeError('durationHours is too large')
    if (durationMinutes <= 0) throw new RangeError('durationHours must be at least one minute')
  }

  const hours = durationMinutes / 60
  const rawPay = hours * baseHourlyWage * multiplier
  if (!Number.isFinite(rawPay)) {
    throw new RangeError('baseHourlyWage, duration, and rate are too large to calculate')
  }
  const estimatedPay = Number(rawPay.toFixed(2))
  // Showing minutes and the unrounded operands makes the displayed equation
  // agree with the amount, including short shifts and custom multipliers.
  const formula = `${durationMinutes} 分钟 ÷ 60 × ¥${baseHourlyWage}/小时 × `
    + `${formatRate(multiplier)} ≈ ¥${estimatedPay.toFixed(2)}`

  return {
    overtimeType,
    overtimeTypeName: type.name,
    durationMinutes,
    durationHours: Number(hours.toFixed(4)),
    baseHourlyWage,
    rate: multiplier,
    estimatedPay,
    crossesMidnight,
    formula,
  }
}
