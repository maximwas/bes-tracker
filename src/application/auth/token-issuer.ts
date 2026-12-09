export type IssuedToken = { accessToken: string; expiresAt: Date };

export abstract class TokenIssuer {
  abstract issue(userId: string): Promise<IssuedToken>;
  abstract verify(accessToken: string): Promise<{ userId: string } | null>;
}
