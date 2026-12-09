export function getUserInitials(name: string | null | undefined): string {
  const words = name?.trim().split(/\s+/u).filter(Boolean) ?? []
  if (words.length === 0) return 'U'

  const firstWord = Array.from(words[0] ?? '')
  if (words.length === 1) {
    return firstWord.slice(0, 2).join('').toLocaleUpperCase()
  }

  const lastWord = Array.from(words[words.length - 1] ?? '')
  return `${firstWord[0] ?? ''}${lastWord[0] ?? ''}`.toLocaleUpperCase()
}
