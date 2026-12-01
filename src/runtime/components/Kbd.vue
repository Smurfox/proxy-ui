<template>
  <kbd :class="kbdClass">
    <template
      v-for="(token, index) in tokens"
      :key="index"
    >
      <abbr
        v-if="token.title"
        :title="token.title"
        class="no-underline"
      >{{ token.label }}</abbr>
      <span v-else>{{ token.label }}</span>
    </template>
    <slot v-if="!label" />
    <span v-else>{{ label }}</span>
  </kbd>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { twMerge } from 'tailwind-merge'
import { formatKeys, parseKeys, useIsMac } from '../composables/keyboard'
import type {
  KbdKeys,
  KbdSize,
  KbdVariant,
  KbdColor,
  KbdRounded,
} from '../types'

const sizes = {
  sm: 'h-4 min-w-4 px-1 gap-0.5 text-[10px]',
  md: 'h-5 min-w-5 px-1.5 gap-1 text-xs',
  lg: 'h-6 min-w-6 px-2 gap-1 text-sm',
} as const

const variantClasses = {
  default: '',
  outline: '',
  flat: '',
} as const

const roundedClasses = {
  none: 'rounded-none',
  xs: 'rounded-xs',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
} as const

const props = withDefaults(
  defineProps<{
    keys?: KbdKeys
    label?: string
    size?: KbdSize
    variant?: KbdVariant
    color?: KbdColor
    rounded?: KbdRounded
    customClass?: string
  }>(),
  {
    size: 'md',
    variant: 'default',
    color: 'default',
    rounded: 'md',
  },
)

const isMac = useIsMac()
const tokens = computed(() => formatKeys(parseKeys(props.keys), isMac.value))

// #region Color Logic
// `inherit` takes the text color from the parent and tints the background with it,
// so the key blends into whatever it sits in (e.g. a PUButton of any variant/color).
const defaultColorClasses = {
  default: 'bg-default text-black/70 dark:text-white/80',
  ios: 'bg-blue-500 text-white',
  primary: 'bg-primary text-white',
  danger: 'bg-danger text-black',
  success: 'bg-success text-black',
  warning: 'bg-warning text-black',
  inherit: 'bg-current/15',
} as const

const outlineColorClasses = {
  default: 'border border-b-2 border-default text-black/70 dark:text-white/80',
  ios: 'border border-b-2 border-blue-500/50 text-blue-500',
  primary: 'border border-b-2 border-primary/50 text-primary',
  danger: 'border border-b-2 border-danger/50 text-danger',
  success: 'border border-b-2 border-success/50 text-success',
  warning: 'border border-b-2 border-warning/50 text-warning',
  inherit: 'border border-b-2 border-current/30',
} as const

const flatColorClasses = {
  default: 'bg-default/50 text-black/70 dark:text-white/80',
  ios: 'bg-blue-500/15 text-blue-500',
  primary: 'bg-primary/15 text-primary',
  danger: 'bg-danger/15 text-danger',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  inherit: 'bg-current/10',
} as const

function getColorBtn(variant: KbdVariant, color: KbdColor) {
  if (color === 'custom') return props.customClass ?? ''
  switch (variant) {
    case 'outline':
      return outlineColorClasses[color]
    case 'flat':
      return flatColorClasses[color]
    default:
      return defaultColorClasses[color]
  }
}
// #endregion

const kbdClass = computed(() =>
  twMerge(
    'inline-flex items-center justify-center shrink-0 font-sans font-medium leading-none whitespace-nowrap select-none',
    sizes[props.size],
    variantClasses[props.variant],
    getColorBtn(props.variant, props.color),
    roundedClasses[props.rounded],
    props.customClass,
  ),
)
</script>

<style scoped></style>
