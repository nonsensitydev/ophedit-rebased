export function isTestingModeEnabled(): boolean {
  for (const [key, value] of Object.entries(process.env)) {
    const normalizedKey = key.trim().toLowerCase()
    if (normalizedKey === 'testing_mode' || normalizedKey === 'next_public_testing_mode') {
      const normalizedVal = (value ?? '')
        .trim()
        .replace(/^['"]|['"]$/g, '')
        .toLowerCase()
      if (normalizedVal === 'true' || normalizedVal === '1' || normalizedVal === 'yes') {
        return true
      }
    }
  }
  return false
}
