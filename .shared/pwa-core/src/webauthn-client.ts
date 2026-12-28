/**
 * CUSM-derived WebAuthn / Passkey client utilities for quick-unlock & biometric confirmation
 * of sensitive actions across FaserF PWAs.
 */

export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "PublicKeyCredential" in window &&
    typeof navigator !== "undefined" &&
    typeof navigator.credentials?.create === "function" &&
    typeof navigator.credentials?.get === "function"
  );
}

export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
  if (!isPasskeySupported()) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function base64UrlToBuffer(value: string): ArrayBuffer {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export interface PasskeyRegistrationResult {
  id: string;
  rawId: string;
  type: string;
  clientDataJSON: string;
  attestationObject: string;
}

export interface PasskeyAssertionResult {
  id: string;
  rawId: string;
  type: string;
  clientDataJSON: string;
  authenticatorData: string;
  signature: string;
}

export async function registerPasskey(options: {
  challenge: string;
  rpId: string;
  rpName: string;
  userId: string;
  userName: string;
  userDisplayName?: string;
}): Promise<PasskeyRegistrationResult | null> {
  if (!isPasskeySupported()) return null;
  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: base64UrlToBuffer(options.challenge),
      rp: { id: options.rpId, name: options.rpName },
      user: {
        id: new TextEncoder().encode(options.userId),
        name: options.userName,
        displayName: options.userDisplayName ?? options.userName,
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },
        { alg: -257, type: "public-key" },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "preferred",
      },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;
  if (!credential) return null;
  const resp = credential.response as AuthenticatorAttestationResponse;
  return {
    id: credential.id,
    rawId: bufferToBase64Url(credential.rawId),
    type: credential.type,
    clientDataJSON: bufferToBase64Url(resp.clientDataJSON),
    attestationObject: bufferToBase64Url(resp.attestationObject),
  };
}

export async function authenticatePasskey(options: {
  challenge: string;
  rpId?: string;
  allowCredentialIds?: string[];
}): Promise<PasskeyAssertionResult | null> {
  if (!isPasskeySupported()) return null;
  const credential = (await navigator.credentials.get({
    publicKey: {
      challenge: base64UrlToBuffer(options.challenge),
      ...(options.rpId ? { rpId: options.rpId } : {}),
      ...(options.allowCredentialIds?.length
        ? {
            allowCredentials: options.allowCredentialIds.map((id) => ({
              id: base64UrlToBuffer(id),
              type: "public-key" as const,
            })),
          }
        : {}),
      userVerification: "preferred",
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;
  if (!credential) return null;
  const resp = credential.response as AuthenticatorAssertionResponse;
  return {
    id: credential.id,
    rawId: bufferToBase64Url(credential.rawId),
    type: credential.type,
    clientDataJSON: bufferToBase64Url(resp.clientDataJSON),
    authenticatorData: bufferToBase64Url(resp.authenticatorData),
    signature: bufferToBase64Url(resp.signature),
  };
}
