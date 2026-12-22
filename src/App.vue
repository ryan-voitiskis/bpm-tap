<script setup vapor lang="ts">
import { computed, onMounted, onUnmounted, shallowReactive } from "vue"
import LockButton from "@/components/LockButton.vue"
import { TempoMeter } from "@/tempo"

// Only the readings need to be reactive. Keep the timing samples out of Vue.
const meter = shallowReactive(new TempoMeter())
let timer: number | undefined

function tap(event: Event) {
  if (!meter.tap(event.timeStamp)) return

  window.clearTimeout(timer)
  timer = window.setTimeout(() => meter.pause(), meter.resetDelay)
}

function handlePointer(event: PointerEvent) {
  if (event.isPrimary && event.button === 0) tap(event)
}

function handleKey(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing)
    return
  const button = event.target instanceof HTMLButtonElement ? event.target : null
  if (button && button.id !== "tap_button") return
  if (event.code !== "Space" && !(button && event.key === "Enter")) return

  // Measure on the downbeat even when the tap button has focus.
  event.preventDefault()
  if (!event.repeat) tap(event)
}

onMounted(() => window.addEventListener("keydown", handleKey))
onUnmounted(() => {
  window.removeEventListener("keydown", handleKey)
  window.clearTimeout(timer)
})

const reading = computed(() =>
  meter.tapCount !== 1 && meter.bpm ? meter.bpm.toFixed(1) : "",
)
const detail = computed(() =>
  reading.value ? "BPM" : meter.tapCount ? "Again" : "To the beat",
)
const accent = computed(() => {
  if (!reading.value) return "#58f5c4"
  const progress = Math.min(1, Math.max(0, (meter.bpm - 80) / 90))
  return `hsl(${Math.round(156 + progress * 185)} 96% 78%)`
})
const status = computed(() => {
  if (meter.tapCount === 1) return "Tap again on the beat"
  if (!reading.value) return "Tap to the beat"
  const tempo = `${reading.value} beats per minute`
  if (meter.tapCount) return tempo
  return meter.locked ? `${tempo}. Reference locked.` : `Saved ${tempo}.`
})
</script>

<template>
  <main :style="{ '--accent': accent }">
    <h1>
      <svg
        viewBox="0 0 32 28"
        fill="none"
        stroke="currentColor"
        stroke-width="3.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M3 12v4M9.5 7v14M16 2v24M22.5 9v10M29 12v4" />
      </svg>
      BPM Tap
    </h1>

    <!-- A click with no pointer presses also supports assistive activation. -->
    <button
      id="tap_button"
      type="button"
      aria-describedby="hint"
      aria-keyshortcuts="Space"
      @pointerdown="handlePointer"
      @click="$event.detail === 0 && tap($event)"
    >
      <span class="dial">
        <span class="face">
          <span v-if="meter.tapCount" :key="meter.tapCount" class="pulse" />
          <span v-if="reading" class="reading">
            <span>{{ reading.slice(0, -2) }}</span>
            <span class="fraction">{{ reading.slice(-2) }}</span>
          </span>
          <span v-else class="prompt">TAP</span>
          <span class="detail">{{ detail }}</span>
        </span>
      </span>
    </button>
    <span id="hint" class="hint">
      <template v-if="meter.tapCount === 1">Keep tapping</template>
      <template v-else-if="meter.tapCount">
        {{ meter.tapCount }} taps
        <span class="separator">·</span>
        {{ meter.locked ? "Pause to finish" : "Pause to save" }}
      </template>
      <template v-else>
        <span class="keyboard">Click anywhere or press <kbd>Space</kbd></span>
        <span class="touch">{{
          reading ? "Tap to start again" : "Tap anywhere"
        }}</span>
      </template>
    </span>

    <span id="status" role="status">{{ status }}</span>
    <LockButton
      v-if="meter.savedBpm"
      :locked="meter.locked"
      :bpm="meter.savedBpm.toFixed(1)"
      :show-value="!!meter.tapCount"
      @toggle="meter.toggleLock()"
    />
  </main>
</template>

<style>
main {
  --inset: clamp(0.75rem, 4vmin, 2.5rem);
  --top: calc(var(--inset) + env(safe-area-inset-top));
  position: relative;
  height: 100%;
  background: radial-gradient(ellipse at center, #18202b, #0b0e15 75%);
}

h1 {
  position: absolute;
  top: var(--top);
  left: max(var(--inset), env(safe-area-inset-left));
  display: flex;
  gap: 0.55em;
  align-items: center;
  height: 3rem;
  font-size: clamp(1rem, 2.8vmin, 1.35rem);
  font-weight: 650;
  letter-spacing: -0.034em;
  pointer-events: none;
}

h1 svg {
  width: 1.55em;
  color: #58f5c4;
}

#tap_button {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: none;
  container-type: size;
}

#tap_button:focus-visible {
  outline-offset: -5px;
}

.dial {
  position: relative;
  width: min(86cqw, 68cqh, 38rem);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  color: var(--accent);
  container-type: inline-size;
  pointer-events: none;
}

.dial::before,
.dial::after {
  position: absolute;
  content: "";
  inset: 0;
  border-radius: 50%;
  background: repeating-conic-gradient(
    from -0.45deg,
    transparent,
    currentColor 0.25deg 0.65deg,
    transparent 0.9deg 6deg
  );
  mask: radial-gradient(closest-side, transparent 94%, black 94.5%);
  opacity: 0.36;
}

.dial::after {
  background: repeating-conic-gradient(
    from -0.5deg,
    transparent,
    currentColor 0.2deg 0.8deg,
    transparent 1deg 30deg
  );
  mask: radial-gradient(closest-side, transparent 90%, black 90.5%);
  opacity: 1;
}

.face {
  position: relative;
  width: 84%;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3cqw;
  border: 2px solid currentColor;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 90%, #111720, #1b2530);
  box-shadow:
    0 0 2cqw color-mix(in srgb, currentColor 20%, transparent),
    0 0 24cqw color-mix(in srgb, currentColor 12%, transparent),
    inset 0 0 12cqw color-mix(in srgb, currentColor 12%, transparent);
}

.pulse {
  position: absolute;
  inset: -2px;
  border: 3px solid currentColor;
  border-radius: inherit;
  animation: pulse 380ms ease-out forwards;
}

@keyframes pulse {
  to {
    transform: scale(1.22);
    opacity: 0;
  }
}

.prompt,
.reading {
  color: #fafcff;
  font-family: "Barlow Condensed", system-ui, sans-serif;
  font-size: 35cqw;
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.01em;
  padding-right: 0.01em;
}

.reading {
  font-size: 32cqw;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.024em;
  padding-right: 0.024em;
}

.fraction {
  font-size: 0.65em;
  color: #cdd6e4;
}

.detail {
  padding-left: 0.2em;
  font-size: max(0.75rem, 4.35cqw);
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 0.2em;
}

.hint {
  position: absolute;
  inset-inline: 0;
  text-align: center;
  bottom: max(6%, calc(env(safe-area-inset-bottom) + 1rem));
  font-size: clamp(0.875rem, 2vmin, 1rem);
  color: #bbc6d5;
  pointer-events: none;
}

.separator {
  margin: 0 0.3em;
  color: var(--accent);
}

kbd {
  display: inline-block;
  padding: 0.22em 0.55em;
  border: 1px solid #505865;
  border-bottom-width: 3px;
  border-radius: 0.45em;
  font: inherit;
  color: white;
  background: #232a34;
}

.touch {
  display: none;
}

#status {
  position: absolute;
  top: 0;
  width: 1px;
  height: 1px;
  clip-path: inset(50%);
}

@media (pointer: coarse) {
  .keyboard {
    display: none;
  }
  .touch {
    display: inline;
  }
}

@media (max-width: 380px), (max-height: 500px) {
  h1 {
    font-size: 0;
  }
  h1 svg {
    width: 1.75rem;
  }
}

@media (max-height: 500px) {
  .dial {
    width: min(80cqw, 59cqh, 100cqh - 8.25rem);
  }
  .hint {
    bottom: max(3%, env(safe-area-inset-bottom));
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse {
    display: none;
  }
}
</style>
