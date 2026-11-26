export interface LinkedInStartResponse {
  authorizationUrl: string;
}

export interface LinkedInStatusResponse {
  connected: boolean;
  name: string | null;
  email: string | null;
  pictureUrl: string | null;
  connectedAt: string | null;
}
