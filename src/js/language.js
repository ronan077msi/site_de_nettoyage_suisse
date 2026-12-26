export function localise(french, english, german) {
  const language = document.documentElement.lang;
  if (language === 'en-CH') return english;
  if (language === 'de-CH') return german;
  return french;
}
