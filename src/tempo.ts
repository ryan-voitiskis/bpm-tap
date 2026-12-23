interface TempoTap {
  beat: number
  time: number
}

const MIN_TAP_GAP_MS = 150 // Allow up to 400 BPM, even for the first pair.
const MIN_INTERVAL_RATIO = 0.45
const HUBER_ITERATIONS = 4
const MIN_RESIDUAL_SCALE_MS = 4
// Keep fast readings stable to one decimal without refitting an entire track.
const MAX_TAPS = 256
const RECENT_TEMPO_TAPS = 10
const TEMPO_CHANGE_THRESHOLD = 0.02
const TEMPO_CHANGE_CONFIRMATIONS = 3

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2
    ? sorted[middle]!
    : (sorted[middle - 1]! + sorted[middle]!) / 2
}

function fitInterval(taps: TempoTap[], weights: number[]) {
  let totalWeight = 0
  let weightedBeats = 0
  let weightedTime = 0

  taps.forEach((tap, index) => {
    const weight = weights[index]!
    totalWeight += weight
    weightedBeats += weight * tap.beat
    weightedTime += weight * tap.time
  })

  const meanBeat = weightedBeats / totalWeight
  const meanTime = weightedTime / totalWeight
  let covariance = 0
  let variance = 0

  taps.forEach((tap, index) => {
    const beatOffset = tap.beat - meanBeat
    const weight = weights[index]!
    covariance += weight * beatOffset * (tap.time - meanTime)
    variance += weight * beatOffset * beatOffset
  })

  return covariance / variance
}

// Fit time against beat number. Huber weights limit the influence of isolated
// timing errors. Centring the residuals removes the need to fit an intercept.
function estimateBeatInterval(taps: TempoTap[]) {
  const adjacentIntervals = taps.slice(1).map((tap, index) => {
    const previous = taps[index]!
    return (tap.time - previous.time) / (tap.beat - previous.beat)
  })
  let interval = median(adjacentIntervals)

  for (let iteration = 0; iteration < HUBER_ITERATIONS; iteration++) {
    const residuals = taps.map((tap) => tap.time - interval * tap.beat)
    const centre = median(residuals)
    const distances = residuals.map((residual) => Math.abs(residual - centre))
    const scale = Math.max(median(distances) * 1.4826, MIN_RESIDUAL_SCALE_MS)
    const threshold = scale * 1.5
    const weights = distances.map((distance) =>
      distance <= threshold ? 1 : threshold / distance,
    )
    const fit = fitInterval(taps, weights)
    if (fit === interval) break
    interval = fit
  }

  return interval
}

export class TempoMeter {
  bpm = 0
  savedBpm = 0
  locked = false
  tapCount = 0

  private taps: TempoTap[] = []
  private interval = 0
  private changeEvidence = 0
  private consecutiveSkips = 0

  // Leave room for a missed beat, with a little extra for human timing.
  get resetDelay() {
    return this.interval
      ? Math.min(2000, Math.max(1000, this.interval * 2.1))
      : 2000
  }

  toggleLock() {
    this.locked = !this.locked
    // Once released, the result on screen can be locked without retapping.
    if (!this.locked && !this.tapCount) this.savedBpm = this.bpm
  }

  pause() {
    if (!this.locked) this.savedBpm = this.bpm
    this.tapCount = 0
    this.taps.length = 0
    this.interval = 0
    this.changeEvidence = 0
    this.consecutiveSkips = 0
  }

  tap(time: number) {
    const previous = this.taps.at(-1)
    const gap = previous ? time - previous.time : 0

    // A timer in a background tab may not have fired yet.
    if (!previous || gap >= this.resetDelay) {
      if (previous) this.pause()
      this.taps.push({ beat: 0, time })
      this.tapCount = 1
      return true
    }

    if (gap < Math.max(MIN_TAP_GAP_MS, this.interval * MIN_INTERVAL_RATIO)) {
      return false
    }

    const beats = this.interval
      ? Math.max(1, Math.round(gap / this.interval))
      : 1
    this.taps.push({ beat: previous.beat + beats, time })
    if (this.taps.length > MAX_TAPS) this.taps.shift()
    this.tapCount++

    // One missed beat is common. Repeated misses mean the player has
    // settled into a slower pulse, so count those taps as consecutive.
    this.consecutiveSkips = beats > 1 ? this.consecutiveSkips + 1 : 0
    if (this.consecutiveSkips === TEMPO_CHANGE_CONFIRMATIONS) {
      this.taps = this.taps.slice(-1 - this.consecutiveSkips)
      this.taps.forEach((tap, index) => {
        tap.beat = index
      })
      this.consecutiveSkips = 0
    }

    this.interval = this.tapCount === 2 ? gap : this.measureInterval()
    this.bpm = 60000 / this.interval
    return true
  }

  private measureInterval() {
    const interval = estimateBeatInterval(this.taps)
    if (this.taps.length < RECENT_TEMPO_TAPS + TEMPO_CHANGE_CONFIRMATIONS) {
      this.changeEvidence = 0
      return interval
    }

    const recent = this.taps.slice(-RECENT_TEMPO_TAPS)
    const recentInterval = estimateBeatInterval(recent)
    const difference = Math.abs(recentInterval - interval) / interval
    this.changeEvidence =
      difference >= TEMPO_CHANGE_THRESHOLD ? this.changeEvidence + 1 : 0

    if (this.changeEvidence < TEMPO_CHANGE_CONFIRMATIONS) return interval

    this.taps = recent
    this.changeEvidence = 0
    return recentInterval
  }
}
