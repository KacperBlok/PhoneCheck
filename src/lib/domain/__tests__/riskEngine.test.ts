import { describe, expect, it } from 'vitest';
import { assessCarrierAndInstallmentRisk, buildBuyerChecklist } from '../riskEngine';
import { MockImeiProvider } from '../../providers/mockProvider';
import { validateIdentifier } from '../imeiValidator';
import { canPerformCheck } from '../subscriptionTier';

describe('riskEngine & subscriptionTier', () => {
  const provider = new MockImeiProvider();

  it('scores clean retail device as low risk', async () => {
    const id = validateIdentifier('356789012345672');
    const raw = await provider.lookup(id);
    const risk = assessCarrierAndInstallmentRisk(raw);
    expect(risk.riskLevel).toBe('low');
    expect(risk.riskScore).toBeLessThan(30);
    expect(risk.provenance).toBe('estimated');
  });

  it('scores active installment carrier device as high risk with actionable checklist', async () => {
    const id = validateIdentifier('353912098765430');
    const raw = await provider.lookup(id);
    const risk = assessCarrierAndInstallmentRisk(raw);
    const checklist = buildBuyerChecklist(risk, raw);
    expect(risk.riskLevel).toBe('high');
    expect(risk.financingStatus).toBe('active_installment_suspected');
    expect(checklist.some((item) => item.id === 'high_risk_stop')).toBe(true);
  });

  it('scores blacklisted device as critical risk', async () => {
    const id = validateIdentifier('358821044556675');
    const raw = await provider.lookup(id);
    const risk = assessCarrierAndInstallmentRisk(raw);
    expect(risk.riskLevel).toBe('critical');
    expect(risk.riskScore).toBeGreaterThanOrEqual(90);
  });

  it('enforces daily limits and bonus ad unlock only on free tier', () => {
    expect(canPerformCheck('free', 2, 0).allowed).toBe(false);
    expect(canPerformCheck('free', 2, 1).allowed).toBe(true);
    expect(canPerformCheck('plus', 20, 5).allowed).toBe(false);
    expect(canPerformCheck('premium', 10, 0).remaining).toBe(110);
  });
});
