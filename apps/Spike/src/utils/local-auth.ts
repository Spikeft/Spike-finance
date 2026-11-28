import type * as LocalAuthenticationType from 'expo-local-authentication';

let cachedModule: typeof LocalAuthenticationType | null | undefined;

/**
 * Safely loads `expo-local-authentication` without crashing on binaries
 * built before this native module was added (e.g. older TestFlight builds receiving OTA updates).
 */
export function getLocalAuthentication(): typeof LocalAuthenticationType | null {
  if (cachedModule !== undefined) {
    return cachedModule;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-local-authentication') as typeof LocalAuthenticationType;
    if (mod && typeof mod.hasHardwareAsync === 'function') {
      cachedModule = mod;
      return mod;
    }
  } catch {
    // Native module not available in this binary
  }

  cachedModule = null;
  return null;
}
