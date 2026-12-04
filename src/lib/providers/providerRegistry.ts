import type { ImeiProviderAdapter } from './providerAdapter';
import { MockImeiProvider } from './mockProvider';

/**
 * Returns the active IMEI provider adapter.
 * In production, an external GSMA/Carrier API adapter can be registered here
 * when `PHONECHECK_LIVE_PROVIDER_KEY` is configured.
 */
export function getActiveProvider(): ImeiProviderAdapter {
  // Currently defaults cleanly to MockImeiProvider so the app works out-of-the-box
  // without faking live carrier API keys.
  return new MockImeiProvider();
}
