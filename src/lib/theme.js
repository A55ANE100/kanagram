const KEY = 'kanagram:theme' // also read in index.html, before the page first paints

export const currentTheme = () => document.documentElement.dataset.theme ?? 'light'

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Applies now, just won't be remembered.
  }
}
