export const shortcuts = [
  { action: 'search', label: 'Поиск по материалам', key: 'Ctrl+KeyK' },
  { action: 'find', label: 'Поиск в текущем билете или ответе', key: 'Ctrl+KeyF' },
  { action: 'sidebar', label: 'Переключить боковую панель', key: 'Ctrl+KeyB' },
  { action: 'previousTicket', label: 'Предыдущий билет', key: 'Alt+ArrowUp' },
  { action: 'nextTicket', label: 'Следующий билет', key: 'Alt+ArrowDown' },
  { action: 'settings', label: 'Открыть настройки', key: 'Ctrl+KeyP' },
  { action: 'dismiss', label: 'Закрыть окно или поиск', key: 'Escape' },
] as const;

export type Shortcut = (typeof shortcuts)[number]['action'];
export const defaultBindings = Object.fromEntries(shortcuts.map(({ action, key }) => [action, key])) as Record<Shortcut, string>;
export const readingSizes = [14, 16, 18, 20] as const;
export type Preferences = {
  readingSize: (typeof readingSizes)[number];
  startup: 'overview' | 'resume';
  bindings: Record<Shortcut, string>;
};

const defaults: Preferences = { readingSize: 14, startup: 'overview', bindings: defaultBindings };
const functionKey = /^F(?:[1-9]|1[0-2])$/;
const allowedKey = /^(?:Key[A-Z]|Digit[0-9]|Numpad[0-9]|Arrow(?:Up|Down|Left|Right)|Escape|Home|End|PageUp|PageDown|Insert|Delete|Backspace|Enter|Space|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|F(?:[1-9]|1[0-2]))$/;

function validCombination(binding: string) {
  const parts = binding.split('+');
  const code = parts.pop() ?? '';
  if (!allowedKey.test(code)) return false;
  if (code === 'Escape' || functionKey.test(code)) return true;
  return parts.some((modifier) => modifier === 'Ctrl' || modifier === 'Alt' || modifier === 'Meta');
}

export function shortcutFor(event: Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey' | 'isComposing' | 'getModifierState'>) {
  if (!event.code || event.isComposing || event.getModifierState('AltGraph')) return null;
  const binding = [
    event.ctrlKey && 'Ctrl', event.altKey && 'Alt', event.shiftKey && 'Shift', event.metaKey && 'Meta', event.code,
  ].filter(Boolean).join('+');
  return validCombination(binding) ? binding : null;
}

const keySymbols: Record<string, string> = {
  Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Space: 'Пробел', Minus: '−', Equal: '=', BracketLeft: '[', BracketRight: ']',
  Backslash: '\\', Semicolon: ';', Quote: "'", Backquote: '`', Comma: ',', Period: '.', Slash: '/',
};

export function shortcutLabel(binding: string) {
  return binding.split('+').map((part) => keySymbols[part] ?? part.replace(/^(Key|Digit)/, '')).join('+');
}

export function readPreferences(raw?: string | null): Preferences {
  if (!raw) return defaults;
  try {
    const data = JSON.parse(raw) as Partial<Preferences> | null;
    if (!data) return defaults;
    const bindings = { ...defaultBindings, ...data.bindings };
    const values = shortcuts.map(({ action }) => bindings[action]);
    return {
      readingSize: data.readingSize && readingSizes.includes(data.readingSize) ? data.readingSize : defaults.readingSize,
      startup: data.startup === 'resume' ? 'resume' : 'overview',
      bindings: values.every((key) => typeof key === 'string' && validCombination(key)) && new Set(values).size === values.length
        ? bindings : defaultBindings,
    };
  } catch {
    return defaults;
  }
}
