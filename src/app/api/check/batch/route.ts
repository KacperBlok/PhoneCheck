import { NextResponse } from 'next/server';
import { validateIdentifier } from '@/lib/domain/imeiValidator';
import { buildCheckReport } from '@/lib/domain/reportBuilder';
import { getTierConfig } from '@/lib/domain/subscriptionTier';
import type { CheckReport, SubscriptionTier } from '@/lib/domain/types';
import { getActiveProvider } from '@/lib/providers/providerRegistry';

interface BatchRequestBody {
  identifiers?: string[];
  tier?: SubscriptionTier;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BatchRequestBody;
    const tier: SubscriptionTier =
      body.tier === 'plus' || body.tier === 'premium' ? body.tier : 'free';
    const tierCfg = getTierConfig(tier);

    if (tierCfg.features.batchCheckMax <= 1) {
      return NextResponse.json(
        {
          error: 'Sprawdzanie grupowe (Batch Check) jest dostępne wyłącznie w planie Premium.',
          code: 'TIER_REQUIRED',
        },
        { status: 403 }
      );
    }

    const rawList = Array.isArray(body.identifiers) ? body.identifiers : [];
    const cleaned = rawList.map((s) => s.trim()).filter(Boolean);

    if (cleaned.length === 0) {
      return NextResponse.json(
        { error: 'Podaj co najmniej jeden numer IMEI lub numer seryjny.', code: 'EMPTY_BATCH' },
        { status: 400 }
      );
    }

    if (cleaned.length > tierCfg.features.batchCheckMax) {
      return NextResponse.json(
        {
          error: `Maksymalnie ${tierCfg.features.batchCheckMax} identyfikatorów w jednym zapytaniu Batch.`,
          code: 'BATCH_LIMIT_EXCEEDED',
        },
        { status: 400 }
      );
    }

    const provider = getActiveProvider();
    const results: Array<{
      input: string;
      ok: boolean;
      report?: CheckReport;
      error?: string;
    }> = [];

    for (const item of cleaned) {
      const validation = validateIdentifier(item);
      if (!validation.isValid) {
        results.push({ input: item, ok: false, error: validation.hint });
        continue;
      }
      const providerResult = await provider.lookup(validation);
      const report = buildCheckReport({
        identifier: validation,
        providerResult,
        providerLabel: provider.label,
        tier,
      });
      results.push({ input: item, ok: true, report });
    }

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: 'Błąd przetwarzania zapytania Batch.', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
