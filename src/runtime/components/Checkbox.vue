<template>
  <div
    class="flex items-center gap-2 select-none"
    :class="props.disabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'"
    :aria-disabled="props.disabled || undefined"
    @click="toggle"
  >
    <span
      v-if="props.label && props.labelPosition === 'left'"
      :class="['dark:text-white', props.labelClass]"
    >{{ props.label }}</span>
    <div
      class="border border-border bg-card flex items-center justify-center overflow-hidden shrink-0"
      :class="[sizeClasses[props.size], roundedClasses[props.rounded]]"
    >
      <AnimatePresence>
        <motion.div
          v-if="props.modelValue"
          :initial="{ scale: 0, opacity: 0 }"
          :animate="{ scale: 1, opacity: 1 }"
          :exit="{ scale: 0, opacity: 0 }"
          :transition="{ duration: 0.2, ease: 'easeInOut' }"
          :class="fillClass"
        >
          <Icon
            :name="props.icon"
            :class="checkSizeClasses[props.size]"
          />
        </motion.div>
      </AnimatePresence>
    </div>
    <span
      v-if="props.label && props.labelPosition === 'right'"
      :class="['dark:text-white', props.labelClass]"
    >{{ props.label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AnimatePresence, motion } from 'motion-v'
import { twMerge } from 'tailwind-merge'
import type {
  CheckboxColor,
  CheckboxLabelPosition,
  CheckboxRounded,
  CheckboxSize,
} from '../types'

const sizeClasses = {
  sm: 'w-4 h-4 min-w-4 min-h-4',
  md: 'w-5 h-5 min-w-5 min-h-5',
  lg: 'w-7 h-7 min-w-7 min-h-7',
} as const

const checkSizeClasses = {
  sm: 'text-[10px]',
  md: 'text-sm',
  lg: 'text-xl',
} as const

const roundedClasses = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
} as const

// Fill and check color of the checked box. `default` keeps the original blue
// so existing checkboxes don't change; the rest follow PUButton's palette.
const colorClasses = {
  default: 'bg-blue-600 text-white',
  ios: 'bg-blue-500 text-white',
  primary: 'bg-primary text-white',
  danger: 'bg-danger text-black',
  success: 'bg-success text-black',
  warning: 'bg-warning text-black',
} as const

const props = withDefaults(
  defineProps<{
    label?: string
    modelValue?: boolean
    size?: CheckboxSize
    rounded?: CheckboxRounded
    labelPosition?: CheckboxLabelPosition
    labelClass?: string
    icon?: string
    color?: CheckboxColor
    customClass?: string
    disabled?: boolean
  }>(),
  {
    modelValue: false,
    size: 'md',
    rounded: 'md',
    labelPosition: 'right',
    labelClass: 'text-sm',
    icon: 'ic:round-check',
    color: 'default',
    customClass: undefined,
    disabled: false,
  },
)

const fillClass = computed(() =>
  twMerge(
    'w-full h-full flex items-center justify-center',
    roundedClasses[props.rounded],
    props.color === 'custom' ? '' : colorClasses[props.color],
    props.customClass,
  ),
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>
