/**
 * Sistema de XP por tentativa
 * 1ª: +10 | 2ª: +7 | 3ª: +4 | 4ª: 0 (sempre avança)
 */
export const XP_BY_ATTEMPT = [10, 7, 4, 0];

export function xpForAttempt(attemptNumber) {
  const index = Math.min(Math.max(attemptNumber, 1), 4) - 1;
  return XP_BY_ATTEMPT[index];
}

export function levelFromPhase(phase) {
  if (phase <= 0) return 1;
  return Math.min(Math.ceil(phase / 5), 7);
}

export function phaseFromIndex(questionIndex) {
  return questionIndex + 1;
}
