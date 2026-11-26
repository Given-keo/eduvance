export function reasonLabel(code: string, language: 'id' | 'en') {
  const [key, value] = code.split(':')
  const labels: Record<string, { id: string; en: string }> = {
    skill_fit: { id: 'Kesesuaian skill', en: 'Skill fit' },
    interest_fit: { id: 'Kesesuaian minat', en: 'Interest fit' },
    availability_fit: { id: 'Ketersediaan waktu', en: 'Availability' },
    role_fit: { id: 'Role yang relevan', en: 'Relevant role' },
    complementary_skill: { id: 'Skill yang melengkapi tim', en: 'Complementary skills' },
    availability_overlap: { id: 'Waktu yang bertemu', en: 'Availability overlap' },
    role_needs: { id: 'Kebutuhan role terpenuhi', en: 'Role needs fulfilled' },
    communication_match: { id: 'Preferensi komunikasi sama', en: 'Communication preference match' },
  }
  const label = labels[key]
  if (!label) return code
  return `${label[language]}${value ? ` · ${value}%` : ''}`
}
