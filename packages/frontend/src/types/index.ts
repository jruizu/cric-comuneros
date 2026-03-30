export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'operator';
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Territory {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comunero {
  id: string;
  documentType: string;
  documentNumber: string;
  firstName: string;
  secondName: string;
  firstLastName: string;
  secondLastName: string;
  birthDate: string;
  sex: string;
  phone: string;
  email: string;
  isActive: boolean;
  territoryId: string;
  territory: Territory;
  fullName: string;
  age: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Stats {
  totalComuneros: number;
  activeComuneros: number;
  inactiveComuneros: number;
  byGender: { MASCULINO: number; FEMENINO: number };
  byTerritory: { territoryId: string; territoryName: string; count: number }[];
}
