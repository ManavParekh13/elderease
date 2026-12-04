// Pure escalation logic: how long to wait for "I took it" before calling the emergency contact.
// Timers are injectable so the logic is unit-testable with fake timers.

export const ESCALATION_LIMITS = Object.freeze({
  MIN: 60, // 1 minute: shorter would call family before an older person can reach the phone
  MAX: 3600, // 1 hour: longer makes the safety net meaningless
  DEFAULT: 900, // 15 minutes
});

/** Clamp a delay in seconds to [MIN, MAX]; anything not a finite number becomes DEFAULT. */
export function clampEscalationDelay(seconds) {
  const n = Number(seconds);
  if (seconds === null || seconds === '' || !Number.isFinite(n)) return ESCALATION_LIMITS.DEFAULT;
  return Math.min(ESCALATION_LIMITS.MAX, Math.max(ESCALATION_LIMITS.MIN, Math.round(n)));
}

/** "15 min", "1 min 30 s", "1 h" */
export function formatDelay(seconds) {
  const s = clampEscalationDelay(seconds);
  if (s === 3600) return '1 h';
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest ? `${m} min ${rest} s` : `${m} min`;
}

/**
 * One pending escalation at a time. start() (re)arms the timer; cancel() disarms it.
 * onEscalate(phone, context) runs once if the timer is not cancelled within the delay.
 */
export function createEscalation({ onEscalate, timers = globalThis }) {
  let handle = null;
  let pending = null;

  function cancel() {
    if (handle !== null) timers.clearTimeout(handle);
    const was = pending;
    handle = null;
    pending = null;
    return was !== null;
  }

  function start({ phone, delaySeconds, context } = {}) {
    cancel();
    if (!phone || !String(phone).trim()) return { started: false, reason: 'no-contact' };
    const ms = clampEscalationDelay(delaySeconds) * 1000;
    pending = { phone, context, dueAt: Date.now() + ms };
    handle = timers.setTimeout(() => {
      const p = pending;
      handle = null;
      pending = null;
      if (p) onEscalate(p.phone, p.context);
    }, ms);
    return { started: true, delayMs: ms };
  }

  return {
    start,
    cancel,
    isPending: () => pending !== null,
    dueAt: () => (pending ? pending.dueAt : null),
  };
}
