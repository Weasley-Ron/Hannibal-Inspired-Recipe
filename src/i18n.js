export function localized(value, language = 'en') {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[language] ?? value.en ?? value.zh ?? ''
  }
  return value ?? ''
}

export function localizedArray(value, language = 'en') {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[language] ?? value.en ?? value.zh ?? []
  }
  return Array.isArray(value) ? value : []
}
