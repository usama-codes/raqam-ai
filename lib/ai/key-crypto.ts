// lib/ai/key-crypto.ts — Encryption for the AI keys users store with us.
//
// AES-256-GCM through Web Crypto, used from Convex's Node actions. The secret lives only in the Convex environment: a copy of the database
// alone does not reveal any key.

export interface EncryptedKey {
  /** base64 */
  ciphertext: string;
  /** base64, unique per encryption */
  iv: string;
}

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) =>
  Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function importSecret(secret: string): Promise<CryptoKey> {
  const raw = fromBase64(secret);
  if (raw.byteLength !== 32) {
    throw new Error("AI_KEY_ENCRYPTION_SECRET must be 32 bytes, base64 encoded.");
  }
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * `context` ties the result to its owner and provider. Decryption fails if a
 * stored value is copied onto another user's row.
 */
export async function encryptKey(
  apiKey: string,
  secret: string,
  context: string,
): Promise<EncryptedKey> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(context) },
    await importSecret(secret),
    new TextEncoder().encode(apiKey),
  );
  return { ciphertext: toBase64(new Uint8Array(ciphertext)), iv: toBase64(iv) };
}

/** Throws when the secret, the context or the data does not match. */
export async function decryptKey(
  { ciphertext, iv }: EncryptedKey,
  secret: string,
  context: string,
): Promise<string> {
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: fromBase64(iv),
      additionalData: new TextEncoder().encode(context),
    },
    await importSecret(secret),
    fromBase64(ciphertext),
  );
  return new TextDecoder().decode(plain);
}

export function keyContext(clerkId: string, provider: string): string {
  return `${clerkId}|${provider}`;
}
