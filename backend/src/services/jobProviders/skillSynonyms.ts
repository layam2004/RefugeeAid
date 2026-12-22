// ── Skill → search keyword expansion ────────────────────────────────────────
// A literal single word like "cooking" won't substring-match a job titled
// "Chef Wanted" or "Kitchen Staff". This expands common refugee-relevant
// skills into the words job postings actually use, so a simple one-word
// skill search returns real, relevant results instead of nothing.
const SYNONYMS: Record<string, string[]> = {
  cooking      : ['cook', 'chef', 'kitchen', 'culinary'],
  cook         : ['cooking', 'chef', 'kitchen'],
  driving      : ['driver', 'delivery', 'chauffeur', 'logistics'],
  driver       : ['driving', 'delivery', 'chauffeur'],
  cleaning     : ['cleaner', 'housekeeping', 'janitor', 'custodian'],
  cleaner      : ['cleaning', 'housekeeping', 'janitor'],
  construction : ['builder', 'labourer', 'laborer', 'mason', 'carpenter'],
  security     : ['guard', 'watchman', 'surveillance'],
  tailoring    : ['tailor', 'sewing', 'seamstress', 'garment'],
  tailor       : ['tailoring', 'sewing', 'garment'],
  electrician  : ['electrical', 'wiring', 'electric'],
  plumbing     : ['plumber', 'pipefitter'],
  plumber      : ['plumbing', 'pipefitter'],
  farming      : ['farm', 'agriculture', 'agricultural', 'harvest'],
  delivery     : ['driver', 'courier', 'dispatch', 'rider'],
  computer     : ['computer skills', 'it support', 'data entry', 'typing'],
  'data entry' : ['typing', 'clerical', 'admin', 'office assistant'],
  hospitality  : ['hotel', 'housekeeping', 'front desk', 'waiter', 'waitress'],
  warehouse    : ['storekeeper', 'logistics', 'packing', 'loader'],
  gardening    : ['landscaping', 'horticulture', 'groundskeeper'],
  sewing       : ['tailoring', 'tailor', 'garment', 'stitching'],
  carpentry    : ['carpenter', 'woodwork', 'furniture'],
  painting     : ['painter', 'decorator'],
  welding      : ['welder', 'fabrication', 'metalwork'],
};

// Expands a list of user-entered skills into a broader, de-duplicated set of
// search keywords (original words + known synonyms), all lowercased.
export const expandSkillKeywords = (skills: string[]): string[] => {
  const base = skills.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const expanded = new Set<string>(base);
  for (const skill of base) {
    for (const syn of SYNONYMS[skill] || []) expanded.add(syn);
  }
  return Array.from(expanded);
};
