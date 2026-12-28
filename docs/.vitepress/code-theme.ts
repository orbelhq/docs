// The code colors of Orbel: black and white, so the weight of a word carries the structure instead of a hue.
const theme = (name: string, type: 'light' | 'dark', ink: string, muted: string) => ({
  name,
  type,
  colors: { 'editor.foreground': ink, 'editor.background': 'transparent' },
  settings: [
    { settings: { foreground: ink } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: muted, fontStyle: 'italic' } },
    { scope: ['string', 'punctuation.definition.string', 'constant.numeric', 'constant.language'], settings: { foreground: muted } },
    { scope: ['keyword', 'storage', 'entity.name.tag', 'markup.heading'], settings: { foreground: ink, fontStyle: 'bold' } },
    { scope: ['keyword.operator'], settings: { foreground: ink, fontStyle: '' } },
  ],
})

export const codeTheme = {
  light: theme('orbel-light', 'light', '#0c0c0d', '#5f6065'),
  dark: theme('orbel-dark', 'dark', '#ffffff', '#a6a7ac'),
}
