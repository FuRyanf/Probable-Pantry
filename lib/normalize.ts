const aliases: Record<string, string> = {
  'garbanzo beans': 'chickpeas',
  'garbanzo bean': 'chickpeas',
  'chickpea': 'chickpeas',
};

export function normalizeName(input: string) {
  const base = input.trim().toLowerCase().replace(/[.,]+$/g, '');
  return aliases[base] ?? base;
}

export function titleize(input: string) {
  return input
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
