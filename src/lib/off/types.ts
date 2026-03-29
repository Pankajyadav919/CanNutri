export type ProductAttributeForScoring = {
  id: string;
  match?: number;
  status?: string;
};

export type ProductAttributeForScoringGroup = {
  id: string;
  attributes: ProductAttributeForScoring[];
};

export type AttributePreference = {
  type: 'attribute';
  groupId: string;
  attributeId: string;
  value: string;
};

export type TagsPreference = {
  groupId: string;
  attributeId: string;
  type: 'tags';
  tagtype: string;
  value: string[];
};

export type UserPreference = AttributePreference | TagsPreference;

export type MatchStatus =
  | 'unknown_match'
  | 'does_not_match'
  | 'may_not_match'
  | 'very_good_match'
  | 'good_match'
  | 'poor_match';

export type ScoreData = {
  score: number;
  matchStatus: MatchStatus;
  totalWeights: number;
  totalWeightedScore: number;
};

export type Product = {
  code: string;
  product_name?: string;
  brands?: string;
  image_url?: string;
  attribute_groups?: ProductAttributeForScoringGroup[];
};

export type ProductWithAttributes<T = Product> = {
  product: T;
  attributes?: ProductAttributeForScoringGroup[];
};

export type ScoredProduct<T = Product> = {
  product: ProductWithAttributes<T>;
  score: number;
  matchStatus: MatchStatus;
  scoreData: ScoreData;
};
