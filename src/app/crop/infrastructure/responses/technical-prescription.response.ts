import { TechnicalPrescriptionProps } from '../../domain/model/entities/technical-prescription.entity';

/**
 * Values allowed for a technical prescription resource.
 */
export type TechnicalPrescriptionResource = Omit<TechnicalPrescriptionProps, 'reportId'> & {
  pestReportId: number;
};
