export interface AdminUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: "admin" | "operator";
  createdAt: Date;
}

export interface AdminSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  name: string;
  role: "admin" | "operator";
}
