<template>
  <motion.button
    ref="buttonRef"
    :type="props.type"
    :class="buttonClass"
    :aria-keyshortcuts="ariaKeyshortcuts"
    :animate="isShortcutPressed ? { scale: 0.95 } : { scale: 1 }"
    :while-press="disabled || loading ? {} : { scale: 0.95 }"
    @click="emit('click', $event)"
  >
    <template v-if="isIconOnly">
      <Icon
        v-if="loading"
        name="svg-spinners:ring-resize"
      />
      <Icon
        v-else-if="icon"
        :name="icon"
        :size="iconSize"
        :class="iconColor ? `text-${iconColor}` : ''"
      />
      <slot v-else-if="!label" />
      <span
        v-else
        class="font-medium leading-none"
      >{{ label }}</span>
    </template>
    <template v-else>
      <Icon
        v-if="loading"
        name="svg-spinners:ring-resize"
        class="mr-2"
      />
      <Icon
        v-if="startIcon"
        :name="startIcon"
        class="mr-2"
        :class="startIconClass"
      />
      <slot v-if="!label" />
      <span
        v-else
        class="font-medium"
      >{{ label }}</span>
      <Icon
        v-if="endIcon"
        :name="endIcon"
        class="ml-2"
        :class="endIconClass"
      />
      <!-- aria-hidden: the combo is already announced through aria-keyshortcuts -->
      <Kbd
        v-if="shortcut && !hideShortcut"
        :keys="shortcut"
        :size="size"
        :rounded="kbdRounded[rounded]"
        color="inherit"
        class="ml-2"
        aria-hidden="true"
      />
    </template>
  </motion.button>
</template>

<script setup lang="ts">
import { motion } from 'motion-v'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { twMerge } from 'tailwind-merge'
import Kbd from './Kbd.vue'
import {
  isKeyOwnedByTarget,
  matchesShortcut,
  parseKeys,
  toAriaKeyshortcuts,
  useIsMac,
} from '../composables/keyboard'
import type {
  ButtonSize,
  ButtonVariant,
  ButtonColor,
  ButtonRounded,
  KbdKeys,
  KbdRounded,
} from '../types'

const sizes = {
  sm: 'text-xs min-w-20 py-1.5 px-2',
  md: 'text-sm min-w-24 py-2 px-4',
  lg: 'text-base min-w-32 py-3 px-6',
} as const

const iconOnlySizes = {
  sm: 'size-7 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-11 text-base',
} as const

const variantClasses = {
  default: '',
  secondary: '',
  outline: '',
  ghost: '',
  flat: '',
} as const

const roundedClasses = {
  'none': 'rounded-none',
  'xs': 'rounded-xs',
  'sm': 'rounded-sm',
  'md': 'rounded-md',
  'lg': 'rounded-lg',
  'xl': 'rounded-xl',
  '2xl': 'rounded-2xl',
  'full': 'rounded-full',
} as const

// The shortcut badge is ~half the button's height, so it gets roughly half the radius
const kbdRounded = {
  'none': 'none',
  'xs': 'xs',
  'sm': 'xs',
  'md': 'sm',
  'lg': 'sm',
  'xl': 'md',
  '2xl': 'lg',
  'full': 'full',
} as const satisfies Record<ButtonRounded, KbdRounded>

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    label?: string
    size?: ButtonSize
    variant?: ButtonVariant
    color?: ButtonColor
    rounded?: ButtonRounded
    disabled?: boolean
    loading?: boolean
    isIconOnly?: boolean
    icon?: string
    startIcon?: string
    startIconClass?: string
    endIcon?: string
    endIconClass?: string
    iconSize?: string
    iconColor?: string
    customClass?: string
    shortcut?: KbdKeys
    hideShortcut?: boolean
  }>(),
  {
    type: 'button',
    size: 'md',
    variant: 'default',
    color: 'default',
    rounded: 'lg',
  },
)

// #region Color Logic
const defaultColorClasses = {
  default:
    'bg-default text-black dark:text-white hover:brightness-95 dark:hover:brightness-125',
  ios: 'bg-blue-500 text-white hover:brightness-110',
  primary: 'bg-primary text-white hover:brightness-120',
  danger: 'bg-danger text-black hover:brightness-110',
  success: 'bg-success text-black hover:brightness-110',
  warning: 'bg-warning text-black hover:brightness-110',
} as const

const secondaryColorClasses = {
  default: 'bg-default/60 text-black dark:text-white hover:bg-default',
  ios: 'bg-default/60 text-blue-500 hover:bg-default',
  primary: 'bg-default/60 text-primary hover:bg-default',
  danger: 'bg-default/60 text-danger hover:bg-default',
  success: 'bg-default/60 text-success hover:bg-default',
  warning: 'bg-default/60 text-warning hover:bg-default',
} as const

const outlineColorClasses = {
  default:
    'border-2 border-default/80 text-black dark:text-white hover:bg-default/80',
  ios: 'border border-blue-500 text-blue-500 hover:bg-blue-500/15 dark:hover:bg-blue-500/25',
  primary:
    'border border-primary text-primary hover:bg-primary/15 dark:hover:bg-primary/25',
  danger:
    'border border-danger text-danger hover:bg-danger/15 dark:hover:bg-danger/25',
  success:
    'border border-success text-success hover:bg-success/15 dark:hover:bg-success/25',
  warning:
    'border border-warning text-warning hover:bg-warning/15 dark:hover:bg-warning/25',
} as const

const ghostColorClasses = {
  default: 'text-black dark:text-white hover:bg-default/80',
  ios: 'text-blue-500 hover:bg-blue-500/20 dark:hover:bg-blue-500/30',
  primary: 'text-primary hover:bg-primary/20 dark:hover:bg-primary/30',
  danger: 'text-danger hover:bg-danger/20 dark:hover:bg-danger/30',
  success: 'text-success hover:bg-success/20 dark:hover:bg-success/30',
  warning: 'text-warning hover:bg-warning/20 dark:hover:bg-warning/30',
} as const

const flatColorClasses = {
  default: 'bg-default/50 text-black dark:text-white hover:bg-default/80',
  ios: 'bg-blue-500/15 text-blue-500 hover:bg-blue-500/25',
  primary:
    'bg-primary/15 text-primary hover:bg-primary/25 dark:hover:bg-primary/30',
  danger: 'bg-danger/15 text-danger hover:bg-danger/25 dark:hover:bg-danger/30',
  success:
    'bg-success/15 text-success hover:bg-success/25 dark:hover:bg-success/30',
  warning:
    'bg-warning/15 text-warning hover:bg-warning/25 dark:hover:bg-warning/30',
} as const

function getColorBtn(variant: ButtonVariant, color: ButtonColor) {
  if (color === 'custom') return props.customClass ?? ''
  switch (variant) {
    case 'secondary':
      return secondaryColorClasses[color]
    case 'outline':
      return outlineColorClasses[color]
    case 'ghost':
      return ghostColorClasses[color]
    case 'flat':
      return flatColorClasses[color]
    default:
      return defaultColorClasses[color]
  }
}
// #endregion

// #region Keyboard shortcut
const buttonRef = ref<{ $el: unknown } | null>(null)
const isMac = useIsMac()
const shortcutKeys = computed(() => parseKeys(props.shortcut))
const ariaKeyshortcuts = computed(() =>
  toAriaKeyshortcuts(shortcutKeys.value, isMac.value),
)

const isShortcutPressed = ref(false)
let pressTimer: ReturnType<typeof setTimeout> | undefined

function playPressFeedback() {
  isShortcutPressed.value = true
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => {
    isShortcutPressed.value = false
  }, 150)
}

function onShortcutKeydown(event: KeyboardEvent) {
  if (props.disabled || props.loading || event.repeat || event.defaultPrevented) return
  const keys = shortcutKeys.value
  if (!matchesShortcut(event, keys, isMac.value)) return
  // Don't steal typing from fields, or Enter/Space from a focused button or link
  if (isKeyOwnedByTarget(keys, event.target)) return
  const el = buttonRef.value?.$el
  // Skip buttons that aren't rendered (v-show, closed dialogs, hidden tabs…)
  if (!(el instanceof HTMLElement) || (el.checkVisibility && !el.checkVisibility())) return
  event.preventDefault()
  playPressFeedback()
  // A real click: runs @click and, for type="submit", submits the surrounding form
  el.click()
}

watch(
  () => shortcutKeys.value.length > 0,
  (enabled, _, onCleanup) => {
    if (!enabled || typeof window === 'undefined') return
    window.addEventListener('keydown', onShortcutKeydown)
    onCleanup(() => window.removeEventListener('keydown', onShortcutKeydown))
  },
  { immediate: true },
)

onBeforeUnmount(() => clearTimeout(pressTimer))
// #endregion

const buttonClass = computed(() =>
  twMerge(
    'flex items-center justify-center select-none transition-[color,background-color,opacity,filter] duration-200',
    props.isIconOnly ? iconOnlySizes[props.size] : sizes[props.size],
    variantClasses[props.variant],
    props.isIconOnly && props.customClass
      ? props.customClass
      : getColorBtn(props.variant, props.color),
    roundedClasses[props.rounded],
    props.customClass,
    (props.disabled || props.loading) && 'opacity-50',
    !props.disabled && !props.loading && 'cursor-pointer',
    (props.disabled || props.loading) && 'pointer-events-none',
  ),
)
</script>

<style scoped></style>
