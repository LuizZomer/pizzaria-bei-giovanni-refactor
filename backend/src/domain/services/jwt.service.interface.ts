export interface UserPayload {
  id: string;
  username: string;
  sub?: string;
  iss?: string;
  aud?: string | string[];
  iat?: number;
  exp?: number;
}

export interface CustomerPayload {
  id: string;
  email: string;
  name: string;
  sub?: string;
  iss?: string;
  aud?: string | string[];
  iat?: number;
  exp?: number;
}

export interface IJwtService {
  signUser(payload: { id: string; username: string }): string;
  signCustomer(payload: { id: string; email: string; name: string }): string;
  verifyUser(token: string): UserPayload | null;
  verifyCustomer(token: string): CustomerPayload | null;
}
