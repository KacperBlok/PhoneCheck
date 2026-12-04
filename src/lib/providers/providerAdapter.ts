import type { IdentifierValidationResult, ProviderCheckResult } from '../domain/types';

export interface ImeiProviderAdapter {
  readonly id: string;
  readonly label: string;
  readonly mode: 'mock' | 'live';
  isConfigured(): boolean;
  lookup(identifier: IdentifierValidationResult): Promise<ProviderCheckResult>;
}
