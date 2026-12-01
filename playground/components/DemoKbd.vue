<template>
  <PUCard class="p-6 w-full flex flex-col items-start gap-8">
    <h2 class="text-lg font-semibold dark:text-white -mb-4">
      Kbd
    </h2>
    <div
      v-for="section in kbdSections"
      :key="section.title"
    >
      <div
        class="text-black/60 dark:text-white/50 text-xs font-semibold uppercase tracking-[0.1em] border-b border-white/[0.06] pb-2.5 mb-2"
      >
        {{ section.title }}
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <div
          v-for="item in section.items"
          :key="item.label"
          class="flex flex-col items-center gap-2"
        >
          <div
            v-if="item.label"
            class="text-xs dark:text-white font-semibold uppercase mb-2"
          >
            {{ item.label }}
          </div>
          <PUKbd
            keys="mod+k"
            v-bind="item.props"
          />
        </div>
      </div>
    </div>

    <div>
      <div
        class="text-black/60 dark:text-white/50 text-xs font-semibold uppercase tracking-[0.1em] border-b border-white/[0.06] pb-2.5 mb-2"
      >
        Inline in text
      </div>
      <p class="text-sm text-black/70 dark:text-white/70">
        Press
        <PUKbd keys="mod+shift+p" />
        to open the command palette, or
        <PUKbd keys="escape" />
        to close it.
      </p>
    </div>
  </PUCard>
</template>

<script setup lang="ts">
type Section = {
  title: string
  items: { label?: string, props: Record<string, unknown> }[]
}

const kbdSections: Section[] = [
  {
    title: 'Keys',
    items: [
      { label: 'mod', props: { keys: 'mod+k' } },
      { label: 'command', props: { keys: 'command+k' } },
      { label: 'shift', props: { keys: 'shift+p' } },
      { label: 'control', props: { keys: 'control+c' } },
      { label: 'option', props: { keys: 'option+d' } },
      { label: 'enter', props: { keys: 'enter' } },
      { label: 'arrows', props: { keys: ['up', 'down', 'left', 'right'] } },
      { label: 'slot', props: { keys: ['mod', 'shift'], label: 'F' } },
    ],
  },
  {
    title: 'Variants',
    items: [
      { label: 'default', props: { variant: 'default' } },
      { label: 'outline', props: { variant: 'outline' } },
      { label: 'flat', props: { variant: 'flat' } },
    ],
  },
  {
    title: 'Colors',
    items: (
      ['default', 'primary', 'success', 'danger', 'warning', 'ios'] as const
    ).map(color => ({
      label: color,
      props: { color, variant: 'flat' },
    })),
  },
  {
    title: 'Sizes',
    items: [
      { label: 'small', props: { size: 'sm' } },
      { label: 'medium', props: { size: 'md' } },
      { label: 'large', props: { size: 'lg' } },
    ],
  },
  {
    title: 'Rounded',
    items: [
      { label: 'none', props: { rounded: 'none' } },
      { label: 'sm', props: { rounded: 'sm' } },
      { label: 'md', props: { rounded: 'md' } },
      { label: 'lg', props: { rounded: 'lg' } },
      { label: 'full', props: { rounded: 'full' } },
    ],
  },
]
</script>
