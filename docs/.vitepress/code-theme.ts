// The code colors of Orbel: ink for the names, and two touches of color. The words of the language take the earth of the
// skin of the armadillo, the texts take the green of a success. Each one has a contrast of 4.5 at least on its ground.
type Colors = { ink: string; muted: string; earth: string; green: string }

const theme = (name: string, type: 'light' | 'dark', { ink, muted, earth, green }: Colors) => ({
  name,
  type,
  colors: { 'editor.foreground': ink, 'editor.background': 'transparent' },
  settings: [
    { settings: { foreground: ink } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: muted, fontStyle: 'italic' } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: green } },
    { scope: ['support.type.property-name', 'punctuation.support.type.property-name'], settings: { foreground: ink } },
    { scope: ['keyword', 'storage', 'entity.name.tag', 'markup.heading', 'constant.numeric', 'constant.language'], settings: { foreground: earth } },
    { scope: ['keyword.operator'], settings: { foreground: ink } },
  ],
})

export const codeTheme = {
  light: theme('orbel-light', 'light', { ink: '#0c0c0d', muted: '#5f6065', earth: '#a3451f', green: '#0f7a4a' }),
  dark: theme('orbel-dark', 'dark', { ink: '#ffffff', muted: '#a6a7ac', earth: '#f0a884', green: '#2fbf7f' }),
}
