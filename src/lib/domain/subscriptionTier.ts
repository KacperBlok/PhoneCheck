import type { SubscriptionTier, TierConfig } from './types';

export const TIER_CONFIGS: Record<SubscriptionTier, TierConfig> = {
  free: {
    id: 'free',
    name: 'Free',
    tagline: 'Podstawowa weryfikacja z reklamami',
    priceMonthlyPln: 0,
    dailyLimit: 2,
    monthlyLimit: 10,
    showAds: true,
    canUnlockBonusWithAd: true,
    features: {
      fullLockDetails: false,
      carrierRiskBreakdown: false,
      batchCheckMax: 1,
      exportJsonPdf: false,
      historyLimit: 5,
      priorityQueue: false,
    },
    highlights: [
      '2 sprawdzenia dziennie (10 / mies.)',
      'Walidacja Luhn + TAC + podstawowy status Blacklist',
      '+1 bonusowe sprawdzenie po obejrzeniu reklamy',
      'Dyskretne sloty reklamowe w interfejsie',
    ],
  },
  plus: {
    id: 'plus',
    name: 'Plus',
    tagline: 'Dla kupujących z drugiej ręki',
    priceMonthlyPln: 29,
    dailyLimit: 20,
    monthlyLimit: 150,
    showAds: false,
    canUnlockBonusWithAd: false,
    features: {
      fullLockDetails: true,
      carrierRiskBreakdown: true,
      batchCheckMax: 1,
      exportJsonPdf: false,
      historyLimit: 50,
      priorityQueue: false,
    },
    highlights: [
      '20 sprawdzeń dziennie (150 / mies.)',
      'Pełne statusy: SIM-lock, iCloud/FMI, MDM, FRP, GSMA',
      'Rozszerzona analiza operatora i ryzyka ratalnego',
      'Brak reklam + historia do 50 raportów',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    tagline: 'Dla komisów, skupów i power-userów',
    priceMonthlyPln: 79,
    dailyLimit: 120,
    monthlyLimit: 2000,
    showAds: false,
    canUnlockBonusWithAd: false,
    features: {
      fullLockDetails: true,
      carrierRiskBreakdown: true,
      batchCheckMax: 10,
      exportJsonPdf: true,
      historyLimit: 500,
      priorityQueue: true,
    },
    highlights: [
      '120 sprawdzeń dziennie (2000 / mies.)',
      'Batch Check: do 10 numerów IMEI jednocześnie',
      'Eksport raportów do JSON i wydruku PDF',
      'Priorytetowa kolejka zapytań i pełna historia',
    ],
  },
};

export function getTierConfig(tier: SubscriptionTier): TierConfig {
  return TIER_CONFIGS[tier];
}

export function canPerformCheck(
  tier: SubscriptionTier,
  usedToday: number,
  bonusUnlocked: number
): { allowed: boolean; remaining: number; effectiveDailyLimit: number } {
  const config = getTierConfig(tier);
  const effectiveDailyLimit = config.dailyLimit + (config.canUnlockBonusWithAd ? bonusUnlocked : 0);
  const remaining = Math.max(0, effectiveDailyLimit - usedToday);
  return {
    allowed: usedToday < effectiveDailyLimit,
    remaining,
    effectiveDailyLimit,
  };
}
