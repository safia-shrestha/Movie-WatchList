export interface AuthUser {
  username: string;
  displayName: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  issuedAt: number;
}