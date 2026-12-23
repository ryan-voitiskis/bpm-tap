import assert from "node:assert/strict"
import test from "node:test"
import { TempoMeter } from "../src/tempo.ts"

function measure(...times: number[]) {
  const meter = new TempoMeter()
  for (const time of times) meter.tap(time)
  return meter
}

test("a steady session settles and stays precise through long runs", () => {
  const meter = new TempoMeter()
  const readings: number[] = []
  for (let beat = 0; beat <= 1250; beat++) {
    const jitter = 18 * Math.sin(beat * 1.7) + 8 * Math.sin(beat * 0.37)
    meter.tap(beat * 480 + jitter)
    readings.push(meter.bpm)
  }

  for (const end of [125, 1250]) {
    const sample = readings.slice(end - 19, end + 1)
    const range = Math.max(...sample) - Math.min(...sample)
    assert.ok(Math.abs(readings[end]! - 125) < 0.01)
    assert.ok(range < 0.01)
    assert.ok(range < Math.abs(readings[7]! - 125))
  }
})

test("the displayed tenth stays stable on a fast track as old taps expire", () => {
  const meter = new TempoMeter()
  for (let beat = 0; beat < 520; beat++) {
    const jitter = 16 * Math.sin(beat * 1.7) + 9 * Math.sin(beat * 0.03)
    meter.tap((beat * 60000) / 174 + jitter)
    if (beat >= 280) assert.equal(meter.bpm.toFixed(1), "174.0")
  }
})

test("an isolated badly timed tap does not skew a settled reading", () => {
  const times = Array.from({ length: 40 }, (_, beat) => beat * 480)
  times[20]! += 180
  assert.ok(Math.abs(measure(...times).bpm - 125) < 0.01)
})

test("duplicate, out-of-order and early taps leave the measurement alone", () => {
  const meter = measure(0, 0, 100, 500, 1000)
  assert.equal(meter.bpm, 120)
  assert.equal(meter.tap(999), false)
  assert.equal(meter.tap(1200), false)
  assert.equal(meter.tapCount, 3)
  assert.equal(meter.tap(1500), true)
  assert.equal(meter.bpm, 120)
  assert.equal(measure(0, 150, 300).bpm, 400)
})

test("a missed beat does not halve the tempo", () => {
  const meter = measure(0, 480, 960, 1920, 2400)
  assert.ok(Math.abs(meter.bpm - 125) < 0.01)
  assert.equal(meter.tapCount, 5)
})

test("a sustained tempo change replaces the historical estimate", () => {
  const meter = new TempoMeter()
  let time = 0
  for (let i = 0; i < 40; i++) meter.tap((time += 480))
  for (let i = 0; i < 20; i++) meter.tap((time += 60000 / 130))
  assert.ok(Math.abs(meter.bpm - 130) < 0.1)
})

test("repeated long gaps establish a slower tempo after a false start or a change", () => {
  assert.equal(measure(0, 250, 750, 1250, 1750).bpm, 120)
  assert.equal(measure(0, 500, 1000, 1500, 2500, 3500, 4500).bpm, 60)
})

test("the pause adapts to the tempo and the first tap always gets two seconds", () => {
  assert.equal(measure(0).resetDelay, 2000)
  assert.equal(measure(0, 1000).resetDelay, 2000)
  assert.equal(measure(0, 750).resetDelay, 1575)
  assert.equal(measure(0, 480).resetDelay, 1008)
  assert.equal(measure(0, 350).resetDelay, 1000)
})

test("a late timer still saves the reading before the next session", () => {
  const meter = measure(0, 500, 1550)
  assert.equal(meter.savedBpm, 120)
  assert.equal(meter.tapCount, 1)
  assert.equal(meter.resetDelay, 2000)
  meter.tap(2300)
  assert.equal(meter.bpm, 80)
  meter.pause()
  assert.equal(meter.savedBpm, 80)
  assert.equal(meter.tapCount, 0)
})

test("one tap cannot replace a result or create a reading", () => {
  const meter = measure(0)
  meter.pause()
  assert.equal(meter.savedBpm, 0)
  meter.tap(2500)
  meter.tap(3000)
  meter.pause()
  meter.tap(4500)
  meter.pause()
  assert.equal(meter.bpm, 120)
  assert.equal(meter.savedBpm, 120)
})

test("pausing keeps the result and respects a locked reference", () => {
  const meter = measure(0, 500)
  meter.pause()
  meter.toggleLock()
  meter.tap(2000)
  meter.tap(2750)
  meter.pause()
  assert.equal(meter.bpm, 80)
  assert.equal(meter.savedBpm, 120)
  meter.toggleLock()
  assert.equal(meter.savedBpm, 80)
  meter.tap(5000)
  meter.pause()
  assert.equal(meter.savedBpm, 80)
  assert.equal(meter.bpm, 80)
  meter.tap(8000)
  meter.tap(8400)
  meter.pause()
  assert.equal(meter.savedBpm, 150)
})
