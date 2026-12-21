export function localise(french, english) {
  return document.documentElement.lang === 'en-CH' ? english : french;
}
