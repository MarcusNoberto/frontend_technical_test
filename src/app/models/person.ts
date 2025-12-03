// src/app/models/person.ts
export interface Person {
  id?: number;
  name: string;
  birth_date: string; // formato 'YYYY-MM-DD'
  cpf: string;
  gender: 'M' | 'F';
  height: number;
  weight: number;
}
