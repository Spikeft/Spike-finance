import { p256 } from '@noble/curves/nist.js';
import * as Crypto from 'expo-crypto';

// ASN.1 DER SubjectPublicKeyInfo (SPKI) prefix for EC P-256 (prime256v1)
const P256_SPKI_PREFIX = new Uint8Array([
  0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01,
  0x06, 0x08, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07, 0x03, 0x42, 0x00,
]);

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function formatPem(base64: string): string {
  const lines = base64.match(/.{1,64}/g) ?? [base64];
  return `-----BEGIN PUBLIC KEY-----\n${lines.join('\n')}\n-----END PUBLIC KEY-----`;
}

export interface GeneratedBiometricKeyPair {
  privateKeyBase64: string;
  publicKeyPem: string;
  keyAlgorithm: 'ES256';
}

export function generateBiometricKeyPair(): GeneratedBiometricKeyPair {
  let privateKey = Crypto.getRandomBytes(32);
  while (!p256.utils.isValidSecretKey(privateKey)) {
    privateKey = Crypto.getRandomBytes(32);
  }

  // Uncompressed 65-byte EC point (0x04 || X || Y)
  const publicKeyPoint = p256.getPublicKey(privateKey, false);

  const spkiBytes = new Uint8Array(
    P256_SPKI_PREFIX.length + publicKeyPoint.length,
  );
  spkiBytes.set(P256_SPKI_PREFIX, 0);
  spkiBytes.set(publicKeyPoint, P256_SPKI_PREFIX.length);

  return {
    privateKeyBase64: bytesToBase64(privateKey),
    publicKeyPem: formatPem(bytesToBase64(spkiBytes)),
    keyAlgorithm: 'ES256',
  };
}

/**
 * Signs a server-issued biometric challenge nonce using the device's stored P-256 private key.
 * Returns a base64-encoded ECDSA-SHA256 signature (IEEE P1363 format).
 */
export function signBiometricChallenge(
  challenge: string,
  privateKeyBase64: string,
): string {
  const privateKeyBytes = base64ToBytes(privateKeyBase64);
  const messageBytes = new TextEncoder().encode(challenge);
  const signatureBytes = p256.sign(messageBytes, privateKeyBytes);
  return bytesToBase64(signatureBytes);
}
