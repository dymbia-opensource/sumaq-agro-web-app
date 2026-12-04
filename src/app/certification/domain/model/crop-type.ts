/**
 * Crops that a cooperative can certify.
 */
export const HarvestCropType = {
  ANDEAN_POTATO: 'ANDEAN_POTATO',
  SPECIALTY_COFFEE: 'SPECIALTY_COFFEE',
} as const;

/**
 * Crop of a harvest batch.
 */
export type HarvestCropType = (typeof HarvestCropType)[keyof typeof HarvestCropType];
