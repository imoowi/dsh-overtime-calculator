import test from 'node:test'
import assert from 'node:assert/strict'
import {
  OVERTIME_TYPE_IDS,
  calculateOvertime,
  durationTextZh,
  parseClockTime,
} from '../core.js'

test('weekday time range uses the mini-program default multiplier 1.5', () => {
  const result = calculateOvertime({
    baseHourlyWage: 50,
    overtimeType: 'weekday',
    startTime: '18:30',
    endTime: '21:00',
  })
  assert.equal(result.durationMinutes, 150)
  assert.equal(result.durationHours, 2.5)
  assert.equal(result.rate, 1.5)
  assert.equal(result.estimatedPay, 187.5)
  assert.equal(result.crossesMidnight, false)
  assert.equal(result.formula, '150 分钟 ÷ 60 × ¥50/小时 × 1.5 ≈ ¥187.50')
})

test('time range crossing midnight uses next-day minutes and the overnight multiplier', () => {
  const result = calculateOvertime({
    baseHourlyWage: 100,
    overtimeType: 'overnight',
    startTime: '23:30',
    endTime: '01:00',
  })
  assert.equal(result.durationMinutes, 90)
  assert.equal(result.crossesMidnight, true)
  assert.equal(result.rate, 2.5)
  assert.equal(result.estimatedPay, 375)
})

test('weekend 8-hour shift uses the 2x default', () => {
  const result = calculateOvertime({
    baseHourlyWage: 40,
    overtimeType: 'weekend',
    startTime: '09:00',
    endTime: '17:00',
  })
  assert.equal(result.estimatedPay, 640)
})

test('holiday duration uses the 3x default', () => {
  const result = calculateOvertime({
    baseHourlyWage: 60,
    overtimeType: 'holiday',
    durationHours: 4,
  })
  assert.equal(result.estimatedPay, 720)
  assert.equal(result.rate, 3)
})

test('a custom multiplier overrides the type default', () => {
  const result = calculateOvertime({
    baseHourlyWage: 80,
    overtimeType: 'weekday',
    rate: 1.25,
    durationHours: 2,
  })
  assert.equal(result.rate, 1.25)
  assert.equal(result.estimatedPay, 200)
})

test('pay is rounded to two decimal places like the mini-program display', () => {
  const result = calculateOvertime({
    baseHourlyWage: 33.33,
    overtimeType: 'weekday',
    durationHours: 2.5,
  })
  assert.equal(result.estimatedPay, 124.99)
})

test('the displayed equation uses exact minutes and unrounded operands', () => {
  const tenMinutes = calculateOvertime({
    baseHourlyWage: 60,
    overtimeType: 'weekday',
    startTime: '18:30',
    endTime: '18:40',
  })
  assert.equal(tenMinutes.estimatedPay, 15)
  assert.equal(tenMinutes.formula, '10 分钟 ÷ 60 × ¥60/小时 × 1.5 ≈ ¥15.00')

  const oneMinute = calculateOvertime({
    baseHourlyWage: 100,
    overtimeType: 'weekday',
    startTime: '18:30',
    endTime: '18:31',
  })
  assert.equal(oneMinute.estimatedPay, 2.5)
  assert.equal(oneMinute.formula, '1 分钟 ÷ 60 × ¥100/小时 × 1.5 ≈ ¥2.50')

  const preciseRate = calculateOvertime({
    baseHourlyWage: 50,
    rate: 1.23456,
    durationHours: 1,
  })
  assert.equal(preciseRate.estimatedPay, 61.73)
  assert.equal(preciseRate.formula, '60 分钟 ÷ 60 × ¥50/小时 × 1.23456 ≈ ¥61.73')
})

test('12:00 midnight end is handled as a cross-day range', () => {
  const result = calculateOvertime({
    baseHourlyWage: 20,
    startTime: '23:00',
    endTime: '00:00',
  })
  assert.equal(result.durationMinutes, 60)
  assert.equal(result.crossesMidnight, true)
  assert.equal(result.estimatedPay, 30)
})

test('time parsing accepts H:mm and rejects impossible clocks', () => {
  assert.equal(parseClockTime('9:05'), 545)
  assert.equal(parseClockTime('09:05'), 545)
  assert.equal(parseClockTime('24:00'), null)
  assert.equal(parseClockTime('12:60'), null)
  assert.equal(parseClockTime('noon'), null)
})

test('duration text matches the model-facing formatting', () => {
  assert.equal(durationTextZh(30), '30 分钟')
  assert.equal(durationTextZh(60), '1 小时')
  assert.equal(durationTextZh(90), '1 小时 30 分钟')
  assert.equal(durationTextZh(0), '0 分钟')
})

test('all four mini-program overtime types are present', () => {
  assert.deepEqual([...OVERTIME_TYPE_IDS], ['weekday', 'weekend', 'holiday', 'overnight'])
})

const invalidInputs = [
  ['missing base wage', { startTime: '18:30', endTime: '21:00' }],
  ['zero base wage', { baseHourlyWage: 0, startTime: '18:30', endTime: '21:00' }],
  ['negative base wage', { baseHourlyWage: -1, startTime: '18:30', endTime: '21:00' }],
  ['missing duration form', { baseHourlyWage: 50 }],
  ['both duration forms', { baseHourlyWage: 50, durationHours: 2, startTime: '18:30', endTime: '21:00' }],
  ['only start time', { baseHourlyWage: 50, startTime: '18:30' }],
  ['invalid clock', { baseHourlyWage: 50, startTime: '25:00', endTime: '21:00' }],
  ['same start and end', { baseHourlyWage: 50, startTime: '18:30', endTime: '18:30' }],
  ['zero duration', { baseHourlyWage: 50, durationHours: 0 }],
  ['duration under one minute', { baseHourlyWage: 50, durationHours: 0.001 }],
  ['unknown overtime type', { baseHourlyWage: 50, durationHours: 2, overtimeType: 'bonus' }],
  ['zero multiplier', { baseHourlyWage: 50, durationHours: 2, rate: 0 }],
  ['overflowing pay', { baseHourlyWage: 1e200, durationHours: 1e200 }],
]

for (const [label, input] of invalidInputs) {
  test(`rejects: ${label}`, () => {
    assert.throws(() => calculateOvertime(input))
  })
}
