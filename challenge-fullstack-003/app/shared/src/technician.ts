export type TechnicianSpecialty =
  | 'electrical' | 'hydraulic' | 'refrigeration' | 'network' | 'automation';

export interface Technician {
  id: string;
  name: string;
  email: string;
  specialties: TechnicianSpecialty[];
  active: boolean;
}