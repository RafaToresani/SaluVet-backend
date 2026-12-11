import { Vaccines } from '../../../../generated/prisma';
import { VaccineResponse } from '../dtos/vaccine.response';

export function vaccineToResponse(vaccine: Vaccines): VaccineResponse {
  return {
    id: vaccine.id,
    name: vaccine.name,
    description: vaccine.description || 'No se definió',
    date: vaccine.date,
  };
}
