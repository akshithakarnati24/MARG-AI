import type { SkillNode, SkillStatus } from "../types/marg";

/** Maturity anchors used by the transparent readiness calculation. */
export const MATURITY: Readonly<Record<SkillStatus, number>> = Object.freeze({
  interested: 0,
  learning: 0.15,
  completed_learning: 0.35,
  verified_assignment: 0.75,
  verified_project: 1,
});

export interface ReadinessRow {
  skillId: string;
  name: string;
  status: SkillStatus;
  weight: number;
  maturity: number;
  weightedMaturity: number;
  readinessPoints: number;
  weightShare: number;
}

/**
 * Returns the weighted maturity percentage, rounded to the nearest integer.
 * An empty or invalid-weight skill set has no evidence to support a score, so
 * it returns 0 rather than NaN.
 */
export function calculateReadiness(skills: readonly SkillNode[]): number {
  const totalWeight = skills.reduce(
    (sum, skill) => sum + validWeight(skill.weight),
    0,
  );
  if (totalWeight <= 0) return 0;
  const weightedMaturity = skills.reduce(
    (sum, skill) => sum + validWeight(skill.weight) * MATURITY[skill.status],
    0,
  );
  return Math.round((weightedMaturity / totalWeight) * 100);
}

/** Per-skill values that let a UI disclose the readiness arithmetic. */
export function readinessBreakdown(
  skills: readonly SkillNode[],
): ReadinessRow[] {
  const totalWeight = skills.reduce(
    (sum, skill) => sum + validWeight(skill.weight),
    0,
  );
  return skills.map((skill) => {
    const weight = validWeight(skill.weight);
    const maturity = MATURITY[skill.status];
    const weightedMaturity = weight * maturity;
    return {
      skillId: skill.id,
      name: skill.name,
      status: skill.status,
      weight,
      maturity,
      weightedMaturity,
      readinessPoints:
        totalWeight > 0 ? (weightedMaturity / totalWeight) * 100 : 0,
      weightShare: totalWeight > 0 ? weight / totalWeight : 0,
    };
  });
}

function validWeight(weight: number): number {
  return Number.isFinite(weight) && weight >= 1 && weight <= 5 ? weight : 0;
}
