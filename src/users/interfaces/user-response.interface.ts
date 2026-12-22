export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  birthDate: string | null;
  age?: number | null;
  numberIdentifier: number;
}
