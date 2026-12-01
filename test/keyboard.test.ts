import { describe, it, expect } from 'vitest'
import {
  formatKeys,
  hasCommandModifier,
  matchesShortcut,
  parseKeys,
  toAriaKeyshortcuts,
} from '../src/runtime/composables/keyboard'

function keydown(init: Partial<KeyboardEvent>): KeyboardEvent {
  return {
    key: '',
    code: '',
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    isComposing: false,
    ...init,
  } as KeyboardEvent
}

describe('parseKeys', () => {
  it('accepts strings and arrays and resolves aliases', () => {
    expect(parseKeys('mod+K')).toEqual(['mod', 'k'])
    expect(parseKeys(['Cmd', 'Esc'])).toEqual(['command', 'escape'])
    expect(parseKeys('ctrl + shift + p')).toEqual(['ctrl', 'shift', 'p'])
    expect(parseKeys(undefined)).toEqual([])
  })

  it('treats a trailing "+" as the plus key', () => {
    expect(parseKeys('mod++')).toEqual(['mod', '+'])
    expect(parseKeys('+')).toEqual(['+'])
  })
})

describe('formatKeys', () => {
  const labels = (input: string, isMac: boolean) =>
    formatKeys(parseKeys(input), isMac).map(token => token.label)

  it('renders platform-aware modifiers', () => {
    expect(labels('mod+shift+p', true)).toEqual(['⌘', '⇧', 'P'])
    expect(labels('mod+shift+p', false)).toEqual(['Ctrl', '⇧', 'P'])
    expect(labels('alt+d', false)).toEqual(['Alt', 'D'])
  })

  it('always renders macOS names with their symbol', () => {
    expect(labels('command+option+control+k', false)).toEqual(['⌘', '⌥', '⌃', 'K'])
  })

  it('renders named keys and leaves unknown ones readable', () => {
    expect(labels('enter', false)).toEqual(['↵'])
    expect(labels('f5', false)).toEqual(['F5'])
    expect(formatKeys(parseKeys('k'), false)[0]?.title).toBeUndefined()
    expect(formatKeys(parseKeys('mod'), true)[0]?.title).toBe('Command')
  })
})

describe('matchesShortcut', () => {
  const mac = true
  const win = false

  it('maps mod to ⌘ on macOS and Ctrl elsewhere', () => {
    const keys = parseKeys('mod+k')
    expect(matchesShortcut(keydown({ key: 'k', metaKey: true }), keys, mac)).toBe(true)
    expect(matchesShortcut(keydown({ key: 'k', ctrlKey: true }), keys, mac)).toBe(false)
    expect(matchesShortcut(keydown({ key: 'k', ctrlKey: true }), keys, win)).toBe(true)
  })

  it('requires exact modifiers', () => {
    const keys = parseKeys('mod+k')
    expect(matchesShortcut(keydown({ key: 'k' }), keys, win)).toBe(false)
    expect(matchesShortcut(keydown({ key: 'K', ctrlKey: true, shiftKey: true }), keys, win)).toBe(false)
    expect(matchesShortcut(keydown({ key: 'K', ctrlKey: true, shiftKey: true }), parseKeys('mod+shift+k'), win)).toBe(true)
  })

  it('does not enforce Shift for symbols that need it', () => {
    expect(matchesShortcut(keydown({ key: '?', shiftKey: true }), parseKeys('?'), win)).toBe(true)
  })

  it('falls back to the physical key when ⌥ changes event.key', () => {
    const event = keydown({ key: '˚', code: 'KeyK', altKey: true })
    expect(matchesShortcut(event, parseKeys('option+k'), mac)).toBe(true)
  })

  it('uses the layout letter, not the physical key, when they differ (AZERTY)', () => {
    // On AZERTY the "A" key sits where QWERTY has "Q"
    expect(matchesShortcut(keydown({ key: 'a', code: 'KeyQ' }), parseKeys('a'), win)).toBe(true)
    expect(matchesShortcut(keydown({ key: 'q', code: 'KeyA' }), parseKeys('a'), win)).toBe(false)
  })

  it('matches named keys', () => {
    expect(matchesShortcut(keydown({ key: 'Escape' }), parseKeys('esc'), win)).toBe(true)
    expect(matchesShortcut(keydown({ key: 'Enter', metaKey: true }), parseKeys('mod+enter'), mac)).toBe(true)
    expect(matchesShortcut(keydown({ key: ' ' }), parseKeys('space'), win)).toBe(true)
  })

  it('ignores events without a key (autofill) and IME composition', () => {
    expect(matchesShortcut(keydown({ key: undefined }), parseKeys('a'), win)).toBe(false)
    expect(matchesShortcut(keydown({ key: 'a', isComposing: true }), parseKeys('a'), win)).toBe(false)
  })

  it('needs exactly one non-modifier key', () => {
    expect(matchesShortcut(keydown({ key: 'Shift', shiftKey: true }), parseKeys('shift'), win)).toBe(false)
  })
})

describe('helpers', () => {
  it('builds aria-keyshortcuts', () => {
    expect(toAriaKeyshortcuts(parseKeys('mod+shift+p'), false)).toBe('Control+Shift+P')
    expect(toAriaKeyshortcuts(parseKeys('mod+enter'), true)).toBe('Meta+Enter')
    expect(toAriaKeyshortcuts([], true)).toBeUndefined()
  })

  it('detects combos that are safe to fire while typing', () => {
    expect(hasCommandModifier(parseKeys('mod+s'))).toBe(true)
    expect(hasCommandModifier(parseKeys('shift+a'))).toBe(false)
    expect(hasCommandModifier(parseKeys('escape'))).toBe(false)
  })
})
