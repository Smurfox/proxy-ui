import { onMounted, ref } from 'vue'
import type { KbdKeys } from '../types'

export interface KbdToken {
  label: string
  title?: string
}

type Label = [label: string, title: string]

const ALIASES: Record<string, string> = {
  cmd: 'command',
  opt: 'option',
  esc: 'escape',
  return: 'enter',
  del: 'delete',
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  spacebar: 'space',
}

// Modifiers that differ between macOS and Windows/Linux keyboards
const PLATFORM_LABELS: Record<string, { mac: Label, other: Label }> = {
  mod: { mac: ['⌘', 'Command'], other: ['Ctrl', 'Control'] },
  meta: { mac: ['⌘', 'Command'], other: ['Win', 'Windows'] },
  ctrl: { mac: ['⌃', 'Control'], other: ['Ctrl', 'Control'] },
  alt: { mac: ['⌥', 'Option'], other: ['Alt', 'Alt'] },
}

const FIXED_LABELS: Record<string, Label> = {
  shift: ['⇧', 'Shift'],
  command: ['⌘', 'Command'],
  control: ['⌃', 'Control'],
  option: ['⌥', 'Option'],
  enter: ['↵', 'Enter'],
  escape: ['Esc', 'Escape'],
  tab: ['⇥', 'Tab'],
  space: ['Space', 'Space'],
  backspace: ['⌫', 'Backspace'],
  delete: ['⌦', 'Delete'],
  capslock: ['⇪', 'Caps Lock'],
  up: ['↑', 'Arrow Up'],
  down: ['↓', 'Arrow Down'],
  left: ['←', 'Arrow Left'],
  right: ['→', 'Arrow Right'],
  pageup: ['⇞', 'Page Up'],
  pagedown: ['⇟', 'Page Down'],
  home: ['↖', 'Home'],
  end: ['↘', 'End'],
  fn: ['fn', 'Function'],
}

// Normalized key → KeyboardEvent.key
const EVENT_KEYS: Record<string, string> = {
  enter: 'Enter',
  escape: 'Escape',
  tab: 'Tab',
  space: ' ',
  backspace: 'Backspace',
  delete: 'Delete',
  capslock: 'CapsLock',
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  home: 'Home',
  end: 'End',
}

const MODIFIERS = new Set(['mod', 'meta', 'command', 'ctrl', 'control', 'alt', 'option', 'shift'])

// Own-property lookup, so arbitrary key names never hit Object.prototype
function lookup<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined
}

function normalizeKey(key: string): string {
  const lower = key.toLowerCase()
  const alias = lookup(ALIASES, lower)
  if (alias) return alias
  if (lookup(PLATFORM_LABELS, lower) || lookup(FIXED_LABELS, lower) || key.length === 1) return lower
  return key
}

/** `'mod+k'` / `['mod', 'k']` → `['mod', 'k']`, with aliases resolved. */
export function parseKeys(input?: KbdKeys): string[] {
  if (!input) return []
  // Split on "+" unless it is the last character, so "mod++" means mod + the plus key
  const list = Array.isArray(input) ? input : input.split(/\+(?!$)/)
  return list
    .map(key => (key === ' ' ? 'space' : key.trim()))
    .filter(Boolean)
    .map(normalizeKey)
}

export function formatKeys(keys: string[], isMac: boolean): KbdToken[] {
  return keys.map((key) => {
    const platform = lookup(PLATFORM_LABELS, key)
    const [label, title] = platform
      ? platform[isMac ? 'mac' : 'other']
      : lookup(FIXED_LABELS, key) ?? [key.length === 1 || /^f\d{1,2}$/i.test(key) ? key.toUpperCase() : key, '']
    return { label, title: title || undefined }
  })
}

function wantsModifiers(keys: string[], isMac: boolean) {
  const has = (...names: string[]) => names.some(name => keys.includes(name))
  return {
    meta: has('meta', 'command') || (has('mod') && isMac),
    ctrl: has('ctrl', 'control') || (has('mod') && !isMac),
    alt: has('alt', 'option'),
    shift: has('shift'),
  }
}

/** True when the combo uses Ctrl/⌘/Alt — safe to fire while the user is typing in a field. */
export function hasCommandModifier(keys: string[]): boolean {
  return keys.some(key => MODIFIERS.has(key) && key !== 'shift')
}

function matchesKey(event: KeyboardEvent, key: string): boolean {
  const expected = lookup(EVENT_KEYS, key) ?? key
  if (event.key.toLowerCase() === expected.toLowerCase()) return true
  // ⌥ and ⇧ change `event.key` (⌥K → "˚", ⇧1 → "!"), so fall back to the physical key.
  // Only when `event.key` isn't itself a letter/digit, to stay correct on AZERTY & co.
  if (/^[a-z]$/.test(key)) return event.code === `Key${key.toUpperCase()}` && !/^[a-z]$/i.test(event.key)
  if (/^\d$/.test(key)) return event.code === `Digit${key}` && !/^\d$/.test(event.key)
  return false
}

export function matchesShortcut(event: KeyboardEvent, keys: string[], isMac: boolean): boolean {
  // Chrome fires keydown without `key` on autofill
  if (!event.key || event.isComposing) return false
  const main = keys.filter(key => !MODIFIERS.has(key))
  if (main.length !== 1) return false
  const key = main[0]!
  const want = wantsModifiers(keys, isMac)
  if (event.metaKey !== want.meta || event.ctrlKey !== want.ctrl || event.altKey !== want.alt) return false
  // Symbols such as "?" already need Shift on most layouts, so Shift is only enforced when asked for
  const isSymbol = key.length === 1 && !/[a-z0-9]/.test(key)
  if (want.shift ? !event.shiftKey : event.shiftKey && !isSymbol) return false
  return matchesKey(event, key)
}

/** Value for the `aria-keyshortcuts` attribute, e.g. `"Control+Shift+P"`. */
export function toAriaKeyshortcuts(keys: string[], isMac: boolean): string | undefined {
  if (!keys.length) return undefined
  const want = wantsModifiers(keys, isMac)
  const parts = [
    want.ctrl && 'Control',
    want.alt && 'Alt',
    want.shift && 'Shift',
    want.meta && 'Meta',
  ].filter((part): part is string => Boolean(part))
  for (const key of keys) {
    if (MODIFIERS.has(key)) continue
    parts.push(key === 'space' ? 'Space' : lookup(EVENT_KEYS, key) ?? (key.length === 1 ? key.toUpperCase() : key))
  }
  return parts.join('+')
}

const ACTIVATION_KEYS = new Set(['enter', 'space'])
const INTERACTIVE_SELECTOR = 'button, a[href], summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"]'

/**
 * Plain-key combos ("n", "escape", "enter"…) must not steal keys from the focused element:
 * typing in a field, or Enter/Space activating a focused button or link.
 * Combos with Ctrl/⌘/Alt always go through.
 */
export function isKeyOwnedByTarget(keys: string[], target: EventTarget | null): boolean {
  if (hasCommandModifier(keys) || !(target instanceof HTMLElement)) return false
  if (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return true
  return keys.some(key => ACTIVATION_KEYS.has(key)) && target.closest(INTERACTIVE_SELECTOR) !== null
}

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent)
}

/**
 * Detects macOS after mount. SSR and the first client render assume Windows/Linux,
 * so hydration matches and the labels switch to ⌘/⌥ right after mount.
 */
export function useIsMac() {
  const isMac = ref(false)
  onMounted(() => {
    isMac.value = isMacPlatform()
  })
  return isMac
}
