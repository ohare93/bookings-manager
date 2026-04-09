/**
 * "Nice number" rounding for converted prices.
 *
 * Rounds to human-friendly values based on magnitude:
 * - Under 100   → nearest 5
 * - 100–500     → nearest 25
 * - 500+        → nearest 50
 */

export function roundNice(value: number): number {
  if (value < 100) return Math.round(value / 5) * 5;
  if (value < 500) return Math.round(value / 25) * 25;
  return Math.round(value / 50) * 50;
}
