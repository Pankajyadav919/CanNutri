import type {
  ProductAttributeForScoringGroup,
  UserPreference,
  ScoreData,
  MatchStatus,
} from './types';

// Preference importance weights (Professional Specification)
const PREF_WEIGHT_FACTORS = {
  mandatory: 4,
  very_important: 2,
  important: 1,
  not_important: 0,
} as const;

// Grade Scores (+2 to -2)
const GRADE_SCORES: Record<string, number> = {
  'a': 2,
  'b': 1,
  'c': 0,
  'd': -1,
  'e': -2,
  '1': 2, // For NOVA
  '2': 1,
  '3': -1,
  '4': -2
};

export function calculateScore(
  productAttributes: ProductAttributeForScoringGroup[],
  currentPrefs: UserPreference[]
): ScoreData {
  let score = 0;
  let maxScore = 0;
  let hasMandatoryFailure = false;
  let hasMandatoryUnknown = false;

  // Flatten attributes for easier processing
  const allAttributes = productAttributes.flatMap(g => g.attributes);

  for (const pref of currentPrefs) {
    if (pref.type !== 'attribute') continue;

    const factor = PREF_WEIGHT_FACTORS[pref.value as keyof typeof PREF_WEIGHT_FACTORS] ?? 0;
    if (factor === 0) continue;

    // Find the matching attribute in product data
    const attr = allAttributes.find(a => a.id === pref.attributeId || a.id.includes(pref.attributeId));
    
    maxScore += 2 * factor;

    if (!attr || attr.status === 'unknown') {
        if (pref.value === 'mandatory') hasMandatoryUnknown = true;
        continue;
    }

    // Map grade/value to -2/+2 score
    // OFF attribute IDs look like "en:a", "en:low", "en:1" (for nova)
    const attrId = attr.id.toLowerCase();
    let gradeScore = 0;
    
    if (attrId.endsWith(':a') || attrId.includes('_a')) gradeScore = 2;
    else if (attrId.endsWith(':b') || attrId.includes('_b')) gradeScore = 1;
    else if (attrId.endsWith(':c') || attrId.includes('_c')) gradeScore = 0;
    else if (attrId.endsWith(':d') || attrId.includes('_d')) gradeScore = -1;
    else if (attrId.endsWith(':e') || attrId.includes('_e')) gradeScore = -2;
    else if (attrId.endsWith(':1')) gradeScore = 2;
    else if (attrId.endsWith(':2')) gradeScore = 1;
    else if (attrId.endsWith(':3')) gradeScore = -1;
    else if (attrId.endsWith(':4')) gradeScore = -2;
    
    score += gradeScore * factor;

    // Mandatory check
    if (pref.value === 'mandatory' && gradeScore < 0) {
        hasMandatoryFailure = true;
    }
  }

  // Formula: percentage = ((score + maxScore) / (2 * maxScore)) * 100
  const normalizedScore = maxScore > 0 ? Math.round(((score + maxScore) / (2 * maxScore)) * 100) : 100;

  let matchStatus: MatchStatus;
  if (hasMandatoryFailure) {
    matchStatus = 'does_not_match';
  } else if (hasMandatoryUnknown) {
    matchStatus = 'unknown_match';
  } else if (normalizedScore >= 90) {
    matchStatus = 'very_good_match';
  } else if (normalizedScore >= 70) {
    matchStatus = 'good_match';
  } else if (normalizedScore >= 50) {
    matchStatus = 'poor_match'; // "Moderate" in spec, mapping to poor_match for compatibility
  } else {
    matchStatus = 'poor_match';
  }

  return {
    score: normalizedScore,
    matchStatus,
    totalWeights: maxScore,
    totalWeightedScore: score,
  };
}
