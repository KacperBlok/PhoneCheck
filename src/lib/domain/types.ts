export type IdentifierType = 'imei' | 'serial' | 'invalid';

export type DataProvenance =
  | 'verified_local'
  | 'external_mock'
  | 'external_api'
  | 'estimated';

export type LockStatusValue =
  | 'clean'
  | 'unlocked'
  | 'off'
  | 'locked'
  | 'on'
  | 'blacklisted'
  | 'lost_stolen'
  | 'unknown';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type SubscriptionTier = 'free' | 'plus' | 'premium';

export interface IdentifierValidationResult {
  raw: string;
  normalized: string;
  type: IdentifierType;
  isValid: boolean;
  luhnValid: boolean | null;
  tac: string | null;
  expectedCheckDigit: number | null;
  hint: string;
}

export interface DeviceMetadata {
  brand: string;
  model: string;
  modelCode: string;
  storage: string;
  color: string;
  releaseYear: number;
  warrantyStatus: 'active' | 'expired' | 'unknown';
  activationDateEstimate: string | null;
  provenance: DataProvenance;
}

export interface LockCheckItem {
  id: 'sim_lock' | 'icloud_fmi' | 'mdm' | 'google_frp' | 'blacklist_gsma';
  label: string;
  status: LockStatusValue;
  summary: string;
  detail: string;
  provenance: DataProvenance;
  requiresPlus?: boolean;
}

export interface CarrierInstallmentAnalysis {
  originalCarrier: string;
  countryMarket: string;
  financingStatus:
    | 'paid_off_likely'
    | 'active_installment_suspected'
    | 'non_payment_blocked'
    | 'corporate_fleet'
    | 'unknown';
  riskLevel: RiskLevel;
  riskScore: number; // 0 (safest) to 100 (critical risk)
  headline: string;
  explanation: string;
  mechanismNotes: string[];
  dataLimitations: string;
  provenance: DataProvenance;
}

export interface BuyerChecklistItem {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'recommended' | 'optional';
}

export interface ProviderCheckResult {
  providerId: string;
  providerMode: 'mock' | 'live';
  device: DeviceMetadata;
  locks: LockCheckItem[];
  carrierRaw: {
    originalCarrier: string;
    countryMarket: string;
    simLock: LockStatusValue;
    blacklistStatus: 'clean' | 'blacklisted' | 'lost_stolen' | 'unknown';
    installmentFlag:
      | 'none'
      | 'active_contract_signal'
      | 'arrears_blocked'
      | 'corporate_mdm'
      | 'unknown';
    marketNotes: string;
  };
}

export interface CheckReport {
  reportId: string;
  checkedAt: string;
  identifier: IdentifierValidationResult;
  tierApplied: SubscriptionTier;
  providerMode: 'mock' | 'live';
  providerLabel: string;
  device: DeviceMetadata;
  locks: LockCheckItem[];
  carrierRisk: CarrierInstallmentAnalysis;
  buyerChecklist: BuyerChecklistItem[];
  overallVerdict: {
    level: RiskLevel;
    title: string;
    summary: string;
  };
  limitationsNotice: string;
}

export interface TierConfig {
  id: SubscriptionTier;
  name: string;
  tagline: string;
  priceMonthlyPln: number;
  dailyLimit: number;
  monthlyLimit: number;
  showAds: boolean;
  canUnlockBonusWithAd: boolean;
  features: {
    fullLockDetails: boolean;
    carrierRiskBreakdown: boolean;
    batchCheckMax: number;
    exportJsonPdf: boolean;
    historyLimit: number;
    priorityQueue: boolean;
  };
  highlights: string[];
}
