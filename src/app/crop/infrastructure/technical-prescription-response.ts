import { TechnicalPrescriptionProps } from '../domain/model/technical-prescription.entity';

export type TechnicalPrescriptionResource = Omit<TechnicalPrescriptionProps, 'reportId'> & {
  pestReportId: number;
};
