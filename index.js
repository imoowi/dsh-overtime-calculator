/**
 * Host half of the overtime calculator plugin.
 *
 * It registers one read-only tool. The browser half owns the visible sidebar
 * calculator; neither half reads or writes the mini-program's real records.
 */
import {
  OVERTIME_TYPE_IDS,
  calculateOvertime,
  durationTextZh,
} from './core.js'

export const name = 'overtime-calculator'
export const inject = ['tools']

const TOOL_DESCRIPTION = [
  '按“加班费 = 时长 × 基础时薪 × 加班倍率”估算加班费。',
  '适用于用户给出加班起止时间（24 小时制 HH:mm）或加班时长、基础时薪和加班类型，想快速知道大概能拿多少加班费时。',
  '这只是估算工具，不会读取、创建或修改任何真实加班记录。',
  'base_hourly_wage 必须由用户提供，不要猜测；start_time/end_time 与 duration_hours 必须二选一。',
  '结束时间早于开始时间时按跨天计算；未提供 rate 时使用该加班类型在小程序里的默认倍率。',
].join('')

const PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    base_hourly_wage: {
      type: 'number',
      description: '基础时薪，单位为元/小时，必须大于 0。用户没有明确给出时，先向用户询问，不要编造。',
    },
    overtime_type: {
      type: 'string',
      enum: OVERTIME_TYPE_IDS,
      default: 'weekday',
      description: '加班类型：weekday 工作日延时（默认 1.5 倍），weekend 周末加班（默认 2 倍），holiday 法定节假日（默认 3 倍），overnight 通宵（默认 2.5 倍）。未指定时按工作日延时计算。',
    },
    rate: {
      type: 'number',
      description: '自定义加班倍率，必须大于 0；用户明确给出时填写。省略时采用对应加班类型的默认倍率。',
    },
    start_time: {
      type: 'string',
      description: '开始时间，24 小时制 HH:mm（例如 18:30）。必须与 end_time 成对提供，并且不能与 duration_hours 同时提供。',
    },
    end_time: {
      type: 'string',
      description: '结束时间，24 小时制 HH:mm（例如 21:00）。必须与 start_time 成对提供；早于开始时间时按跨到次日计算。',
    },
    duration_hours: {
      type: 'number',
      description: '加班时长，单位小时，必须大于 0，可用小数（例如 2.5 表示 2 小时 30 分）。不能与 start_time/end_time 同时提供。',
    },
  },
  required: ['base_hourly_wage'],
}

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'overtimeType', 'overtimeTypeName', 'durationMinutes', 'durationHours',
    'baseHourlyWage', 'rate', 'estimatedPay', 'crossesMidnight', 'formula',
  ],
  properties: {
    overtimeType: { type: 'string', enum: OVERTIME_TYPE_IDS },
    overtimeTypeName: { type: 'string' },
    durationMinutes: { type: 'integer' },
    durationHours: { type: 'number' },
    baseHourlyWage: { type: 'number' },
    rate: { type: 'number' },
    estimatedPay: { type: 'number' },
    crossesMidnight: { type: 'boolean' },
    formula: { type: 'string' },
  },
}

/** Validate before calculation so errors name the request shape, not internals. */
function readArguments(args) {
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    throw new TypeError('arguments must be an object')
  }
  for (const key of Object.keys(args)) {
    if (!Object.hasOwn(PARAMETERS.properties, key)) throw new TypeError(`unknown argument: ${key}`)
  }

  const hasStart = args.start_time !== undefined
  const hasEnd = args.end_time !== undefined
  const hasRange = hasStart || hasEnd
  const hasDuration = args.duration_hours !== undefined
  if (hasRange && hasDuration) {
    throw new RangeError('provide either start_time and end_time, or duration_hours — not both')
  }
  if (!hasRange && !hasDuration) {
    throw new RangeError('provide start_time and end_time, or duration_hours')
  }
  if (hasRange && (!hasStart || !hasEnd)) {
    throw new RangeError('start_time and end_time must be provided together')
  }

  return hasRange
    ? {
        baseHourlyWage: args.base_hourly_wage,
        overtimeType: args.overtime_type ?? 'weekday',
        rate: args.rate,
        startTime: args.start_time,
        endTime: args.end_time,
      }
    : {
        baseHourlyWage: args.base_hourly_wage,
        overtimeType: args.overtime_type ?? 'weekday',
        rate: args.rate,
        durationHours: args.duration_hours,
      }
}

export function apply(ctx) {
  const tool = {
    name: 'calculate_overtime',
    description: TOOL_DESCRIPTION,
    parameters: PARAMETERS,
    output: {
      schema: OUTPUT_SCHEMA,
      render(_args, value) {
        const lines = [
          `${value.overtimeTypeName} · ${value.formula}`,
          `估算加班费：¥${value.estimatedPay.toFixed(2)}`,
          `计薪时长：${durationTextZh(value.durationMinutes)}（${value.durationHours.toFixed(2)} 小时）`,
        ]
        if (value.crossesMidnight) lines.push('结束时间早于开始时间，已按跨天时段计算。')
        return [{ type: 'text', text: lines.join('\n') }]
      },
    },
    execute(args) {
      const input = readArguments(args)
      const result = calculateOvertime(input)
      return Promise.resolve(result)
    },
    isConcurrencySafe: () => true,
  }

  ctx.effect(() => ctx.tools.register(tool), 'overtime-calculator: calculate_overtime')
}
