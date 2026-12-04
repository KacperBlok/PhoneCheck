import { assessCarrierAndInstallmentRisk, buildBuyerChecklist } from './riskEngine';
import { getTierConfig } from './subscriptionTier';
import type {
  CheckReport,
  IdentifierValidationResult,
  ProviderCheckResult,
  SubscriptionTier,
} from './types';

function createReportId(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PC-${new Date().getFullYear()}-${random}`;
}

export function buildCheckReport(params: {
  identifier: IdentifierValidationResult;
  providerResult: ProviderCheckResult;
  providerLabel: string;
  tier: SubscriptionTier;
}): CheckReport {
  const { identifier, providerResult, providerLabel, tier } = params;
  const tierCfg = getTierConfig(tier);

  const carrierRisk = assessCarrierAndInstallmentRisk(providerResult);
  const buyerChecklist = buildBuyerChecklist(carrierRisk, providerResult);

  // Mask advanced lock details on Free tier while keeping critical blacklist/SIM visible
  const locks = providerResult.locks.map((lock) => {
    if (!tierCfg.features.fullLockDetails && lock.requiresPlus) {
      return {
        ...lock,
        status: 'unknown' as const,
        summary: 'Dostępne w planie Plus / Premium',
        detail:
          'Szczegółowy status iCloud/FMI, MDM oraz Google FRP wymaga planu Plus lub wyższego.',
      };
    }
    return lock;
  });

  const overallVerdict = {
    level: carrierRisk.riskLevel,
    title:
      carrierRisk.riskLevel === 'low'
        ? 'Urządzenie wygląda na bezpieczne do zakupu'
        : carrierRisk.riskLevel === 'medium'
          ? 'Wymagana dodatkowa ostrożność'
          : carrierRisk.riskLevel === 'high'
            ? 'Wysokie ryzyko blokady: nie kupuj bez weryfikacji'
            : 'Ostrzeżenie krytyczne: urządzenie zablokowane lub na czarnej liście',
    summary: carrierRisk.explanation,
  };

  return {
    reportId: createReportId(),
    checkedAt: new Date().toISOString(),
    identifier,
    tierApplied: tier,
    providerMode: providerResult.providerMode,
    providerLabel,
    device: providerResult.device,
    locks,
    carrierRisk,
    buyerChecklist,
    overallVerdict,
    limitationsNotice:
      providerResult.providerMode === 'mock'
        ? 'Tryb Demo / Mock Adapter: walidacja Luhn i analiza struktury TAC są wykonywane lokalnie na prawdziwym algorytmie, natomiast statusy blokad i operatora pochodzą z symulowanego adaptera danych.'
        : 'Dane pochodzą z zewnętrznego dostawcy API oraz silnika estymacji ryzyka PhoneCheck.',
  };
}
