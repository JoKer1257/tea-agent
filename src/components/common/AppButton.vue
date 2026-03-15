<template>
  <button
    class="app-btn relative py-3 px-10 border border-[var(--theme-primary)] overflow-hidden transition-all duration-500 active:scale-95 group"
    :class="[
      type === 'primary' ? 'bg-[var(--theme-primary)] text-[var(--theme-bg)]' : 'bg-transparent text-[var(--theme-primary)]',
      size === 'lg' ? 'py-4 px-12 text-base' : 'py-3 px-10 text-sm'
    ]"
    @click="$emit('click')"
  >
    <!-- Background slide effect for primary/outline -->
    <div 
      v-if="type === 'outline'"
      class="absolute inset-0 bg-[var(--theme-primary)] -translate-x-full group-hover:translate-x-0 transition-transform duration-700"
    ></div>
    
    <!-- Text layer -->
    <span 
      class="relative z-10 tracking-[1em] transition-colors duration-500"
      :class="type === 'outline' ? 'group-hover:text-[var(--theme-bg)]' : ''"
    >
      <slot />
    </span>

    <!-- Shine effect (tea-btn-shine) -->
    <div class="shine-overlay absolute inset-0 pointer-events-none overflow-hidden">
      <div class="shine-line absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-all duration-800 ease-in-out group-hover:left-full"></div>
    </div>
  </button>
</template>

<script setup>
defineProps({
  type: {
    type: String,
    default: 'outline' // 'primary' or 'outline'
  },
  size: {
    type: String,
    default: 'md'
  }
})

defineEmits(['click'])
</script>

<style scoped>
.app-button {
  border-radius: var(--theme-radius);
  /* Very soft glowing shadow for primary buttons */
  box-shadow: 0 4px 12px rgba(47, 93, 80, 0.08);
}
.app-button.bg-transparent {
  box-shadow: none;
}
</style>
