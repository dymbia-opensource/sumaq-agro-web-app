/**
 * Represents a regional bulletin in the crop health domain model.
 */
export interface RegionalBulletin {
  id: number;
  agronomistId: number;
  region: string;
  title: string;
  content: string;
  publishedAt: string;
}
