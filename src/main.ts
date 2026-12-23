import "./main.css"
import { TempoMeter } from "./tempo"

const meter = new TempoMeter()
const element = (id: string) => document.getElementById(id)!
const app = element("app")
const button = element("tap_button")
const face = element("face")
const lock = element("lock_button")
let timer: number | undefined

// Leave unchanged text alone, especially the screen reader's live region.
function text(id: string, value: string) {
  const node = element(id)
  if (node.textContent !== value) node.textContent = value
}

function renderDial() {
  const { bpm, tapCount, locked } = meter
  const reading = tapCount !== 1 && bpm ? bpm.toFixed(1) : ""
  element("prompt").hidden = !!reading
  element("reading").hidden = !reading

  if (!reading) {
    app.style.setProperty("--accent", "#58f5c4")
    text("detail", tapCount ? "Again" : "To the beat")
    text("status", tapCount ? "Tap again on the beat" : "Tap to the beat")
    return
  }

  const progress = Math.min(1, Math.max(0, (bpm - 80) / 90))
  app.style.setProperty(
    "--accent",
    `hsl(${Math.round(156 + progress * 185)} 96% 78%)`,
  )
  text("whole", reading.slice(0, -2))
  text("fraction", reading.slice(-2))
  text("detail", "BPM")

  const tempo = `${reading} beats per minute`
  if (tapCount) {
    text("status", tempo)
  } else {
    text("status", locked ? `${tempo}. Reference locked.` : `Saved ${tempo}.`)
  }
}

function renderHint() {
  const { tapCount, locked, bpm } = meter
  element("idle").hidden = tapCount > 0
  element("active").hidden = !tapCount
  if (!tapCount) {
    text("touch", bpm ? "Tap to start again" : "Tap anywhere")
    return
  }
  text("count", tapCount === 1 ? "Keep tapping" : `${tapCount} taps `)
  element("pause").hidden = tapCount === 1
  text("action", locked ? " Pause to finish" : " Pause to save")
}

function renderLock() {
  const { savedBpm, locked, tapCount } = meter
  lock.hidden = !savedBpm
  if (!savedBpm) return

  const saved = savedBpm.toFixed(1)
  const showValue = locked || tapCount > 0
  lock.title = locked ? "Unlock tempo" : "Lock tempo"
  lock.setAttribute("aria-pressed", String(locked))
  if (showValue) {
    lock.removeAttribute("aria-label")
  } else {
    lock.setAttribute("aria-label", `Lock tempo at ${saved} beats per minute`)
  }

  text("mode", locked ? "Locked" : showValue ? "Last" : "Lock tempo")
  element("saved").hidden = !showValue
  text("saved", `${saved} BPM`)
}

function render(updateLock = true) {
  renderDial()
  renderHint()
  if (updateLock) renderLock()
}

function tap(event: Event) {
  if (!meter.tap(event.timeStamp)) return
  window.clearTimeout(timer)

  // Restart the pulse on each accepted beat without forcing a layout.
  face.querySelector(".pulse")?.remove()
  const pulse = document.createElement("span")
  pulse.className = "pulse"
  face.prepend(pulse)
  // A saved reading only changes on a session boundary or a lock click.
  render(meter.tapCount === 1)

  timer = window.setTimeout(() => {
    meter.pause()
    pulse.remove()
    render()
  }, meter.resetDelay)
}

button.addEventListener("pointerdown", (event) => {
  if (event.isPrimary && event.button === 0) tap(event)
})

// Keyboard and assistive activation can produce a click without a pointer.
button.addEventListener("click", (event) => {
  if (event.detail === 0) tap(event)
})

window.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing)
    return
  if (event.target instanceof HTMLButtonElement && event.target !== button)
    return
  if (
    event.code !== "Space" &&
    !(event.target === button && event.key === "Enter")
  )
    return
  event.preventDefault()
  if (!event.repeat) tap(event)
})

lock.addEventListener("click", (event) => {
  meter.toggleLock()
  render()
  // Give Space back to tapping after a pointer click. Preserve keyboard focus.
  if (event.detail > 0) lock.blur()
})

render()
app.hidden = false
