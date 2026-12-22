<script setup vapor lang="ts">
const emit = defineEmits<{ toggle: [] }>()
defineProps<{
  bpm: string
  locked: boolean
  showValue: boolean
}>()

function toggleLock(event: MouseEvent) {
  emit("toggle")
  // A pointer click hands Space back to tapping. Keyboard users keep focus.
  if (event.detail > 0) (event.currentTarget as HTMLButtonElement).blur()
}
</script>

<template>
  <button
    id="lock_button"
    type="button"
    :aria-label="
      locked || showValue ? undefined : `Lock tempo at ${bpm} beats per minute`
    "
    :aria-pressed="locked"
    :title="locked ? 'Unlock tempo' : 'Lock tempo'"
    @click="toggleLock"
  >
    <!-- Lucide lock-keyhole icons; see public/licenses/Lucide-LICENSE.txt. -->
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="16" r="1" />
      <rect width="18" height="12" x="3" y="10" rx="2" />
      <path v-if="locked" d="M7 10V7a5 5 0 0 1 10 0v3" />
      <path v-else d="M7 10V7a5 5 0 0 1 9.33-2.5" />
    </svg>
    <template v-if="locked || showValue">
      {{ locked ? "Locked" : "Last" }} <strong>{{ bpm }} BPM</strong>
    </template>
    <template v-else>Lock tempo</template>
  </button>
</template>

<style>
#lock_button {
  position: absolute;
  top: var(--top);
  right: max(var(--inset), env(safe-area-inset-right));
  display: flex;
  align-items: center;
  gap: 0.6em;
  height: 3rem;
  border: 1px solid #39404c;
  border-radius: 2rem;
  padding: 0 1.1em;
  font-size: clamp(0.8rem, 2vmin, 1rem);
  background: #1a202a;
}

#lock_button[aria-pressed="true"] {
  color: #58f5c4;
  border-color: #316256;
}

#lock_button svg {
  width: 1.25em;
}

#lock_button strong {
  color: #fff;
}

@media (hover: hover) {
  #lock_button:hover {
    background: #2c3544;
  }
}
</style>
