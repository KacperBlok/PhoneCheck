import { NextResponse } from 'next/server';
import { validateIdentifier } from '@/lib/domain/imeiValidator';
import { buildCheckReport } from '@/lib/domain/reportBuilder';
import { canPerformCheck } from '@/lib/domain/subscriptionTier';
import type { SubscriptionTier } from '@/lib/domain/types';
import { getActiveProvider } from '@/lib/providers/providerRegistry';

interface CheckRequestBody {
  identifier?: string;
  tier?: SubscriptionTier;
  usedToday?: number;
  bonusUnlocked?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckRequestBody;
    const rawIdentifier = body.identifier ?? '';
    const tier: SubscriptionTier =
      body.tier === 'plus' || body.tier === 'premium' ? body.tier : 'free';
    const usedToday = typeof body.usedToday === 'number' ? body.usedToday : 0;
    const bonusUnlocked = typeof body.bonusUnlocked === 'number' ? body.bonusUnlocked : 0;

    const quota = canPerformCheck(tier, usedToday, bonusUnlocked);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: 'Osiągnięto dzienny limit sprawdzeń dla wybranego planu.',
          code: 'QUOTA_EXCEEDED',
          quota,
        },
        { status: 429 }
      );
    }

    const validation = validateIdentifier(rawIdentifier);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: validation.hint,
          code: 'INVALID_IDENTIFIER',
          validation,
        },
        { status: 400 }
      );
    }

    const provider = getActiveProvider();
    const providerResult = await provider.lookup(validation);
    const report = buildCheckReport({
      identifier: validation,
      providerResult,
      providerLabel: provider.label,
      tier,
    });

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json(
      { error: 'Nie udało się przetworzyć żądania weryfikacji.', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
