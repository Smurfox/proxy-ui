<template>
  <div
    :class="{ dark: isDark }"
    class="min-h-screen"
  >
    <div class="bg-background min-h-screen p-8 transition-colors duration-300">
      <!-- Toggle button -->
      <button
        class="fixed top-4 right-4 p-2 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-white cursor-pointer"
        @click="toggleDark"
      >
        <Icon
          :name="isDark ? 'lucide:sun' : 'lucide:moon'"
          size="20"
        />
      </button>

      <div class="mb-4">
        <h1 class="text-2xl font-semibold dark:text-white mb-1">
          ProxyUI
        </h1>
        <p class="text-sm dark:text-white/70">
          A collection of accessible and customizable Vue components built with
          Tailwind CSS.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-6 gap-6 max-w-7xl mx-auto">
        <PUTabs
          v-model="activeTab"
          :tabs="demoTabs"
          rounded="lg"
          :disabled-tabs="['docs']"
          :is-vertical="true"
          class="col-span-1 w-full"
        />
        <div class="col-span-1 md:col-span-5 max-h-[85vh] overflow-y-auto">
          <DemoButtons v-if="activeTab === 'buttons'" />
          <DemoChips v-else-if="activeTab === 'chips'" />
          <DemoKbd v-else-if="activeTab === 'kbd'" />
          <DemoAvatars v-else-if="activeTab === 'avatars'" />
          <DemoCards v-else-if="activeTab === 'cards'" />
          <DemoInputs v-else-if="activeTab === 'inputs'" />
          <DemoInputOTP v-else-if="activeTab === 'inputotp'" />
          <DemoCheckbox v-else-if="activeTab === 'checkbox'" />
          <DemoSelect v-else-if="activeTab === 'select'" />
          <DemoDatePicker v-else-if="activeTab === 'datepicker'" />
          <DemoCalendar v-else-if="activeTab === 'calendar'" />
          <DemoAutocomplete v-else-if="activeTab === 'autocomplete'" />
          <DemoTable v-else-if="activeTab === 'table'" />
          <DemoDropdown v-else-if="activeTab === 'dropdown'" />
          <DemoSkeleton v-else-if="activeTab === 'skeleton'" />
          <DemoPagination v-else-if="activeTab === 'pagination'" />
          <DemoLottie v-else-if="activeTab === 'lottie'" />
          <DemoTabs v-else-if="activeTab === 'tabs'" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isDark = ref(false)

const activeTab = ref('buttons')
const demoTabs = [
  { label: 'Buttons', value: 'buttons' },
  { label: 'Chips', value: 'chips' },
  { label: 'Kbd', value: 'kbd' },
  { label: 'Avatars', value: 'avatars' },
  { label: 'Cards', value: 'cards' },
  { label: 'Inputs', value: 'inputs' },
  { label: 'Input OTP', value: 'inputotp' },
  { label: 'Checkbox', value: 'checkbox' },
  { label: 'Select', value: 'select' },
  { label: 'Date Picker', value: 'datepicker' },
  { label: 'Calendar', value: 'calendar' },
  { label: 'Autocomplete', value: 'autocomplete' },
  { label: 'Table', value: 'table' },
  { label: 'Dropdown', value: 'dropdown' },
  { label: 'Skeleton', value: 'skeleton' },
  { label: 'Pagination', value: 'pagination' },
  { label: 'Lottie', value: 'lottie' },
  { label: 'Tabs', value: 'tabs' },
]

function toggleDark() {
  isDark.value = !isDark.value
}

// Keyboard shortcut — press D to toggle
onMounted(() => {
  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement)?.tagName
    const isEditable
      = tag === 'INPUT'
        || tag === 'TEXTAREA'
        || (e.target as HTMLElement)?.isContentEditable
    if (e.key === 'd' && !e.metaKey && !e.ctrlKey && !isEditable) {
      toggleDark()
    }
  })
})
</script>
