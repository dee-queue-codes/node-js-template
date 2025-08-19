// Social auth placeholders; can be expanded per provider.

export type OAuthProvider = 'google' | 'facebook';

export type OAuthBeginParams = {
  provider: OAuthProvider;
  state?: string;   // CSRF protection state
  scope?: string[]; // provider-specific scopes
};

export type OAuthCallbackParams = {
  provider: OAuthProvider;
  code: string;
  state?: string;
  // PKCE fields if you enable them later
  codeVerifier?: string;
};

export type OAuthUserProfile = {
  email?: string;
  emailVerified?: boolean;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  provider: OAuthProvider;
  providerUserId: string;
};
