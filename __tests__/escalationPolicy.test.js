import { ESCALATION_LIMITS, clampEscalationDelay, createEscalation, formatDelay } from '../lib/escalationPolicy';

describe('clampEscalationDelay', () => {
  test('keeps values in range and rounds', () => {
    expect(clampEscalationDelay(900)).toBe(900);
    expect(clampEscalationDelay(120.4)).toBe(120);
  });
  test('clamps to min and max', () => {
    expect(clampEscalationDelay(5)).toBe(ESCALATION_LIMITS.MIN);
    expect(clampEscalationDelay(-1)).toBe(ESCALATION_LIMITS.MIN);
    expect(clampEscalationDelay(99999)).toBe(ESCALATION_LIMITS.MAX);
  });
  test.each([undefined, null, '', 'abc', NaN, Infinity])('falls back to the default for %p', (v) => {
    expect(clampEscalationDelay(v)).toBe(ESCALATION_LIMITS.DEFAULT);
  });
  test('accepts numeric strings (env vars)', () => {
    expect(clampEscalationDelay('300')).toBe(300);
  });
});

test('formatDelay', () => {
  expect(formatDelay(900)).toBe('15 min');
  expect(formatDelay(90)).toBe('1 min 30 s');
  expect(formatDelay(3600)).toBe('1 h');
  expect(formatDelay(1)).toBe('1 min');
});

describe('createEscalation (fake timers)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const setup = () => {
    const onEscalate = jest.fn();
    const esc = createEscalation({ onEscalate, timers: globalThis });
    return { onEscalate, esc };
  };

  test('calls the contact only after the full delay', () => {
    const { onEscalate, esc } = setup();
    expect(esc.start({ phone: '+911234567', delaySeconds: 300, context: { name: 'Metformin' } }))
      .toEqual({ started: true, delayMs: 300000 });
    expect(esc.isPending()).toBe(true);
    jest.advanceTimersByTime(299999);
    expect(onEscalate).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(onEscalate).toHaveBeenCalledTimes(1);
    expect(onEscalate).toHaveBeenCalledWith('+911234567', { name: 'Metformin' });
    expect(esc.isPending()).toBe(false);
  });

  test('confirming (cancel) before the delay prevents the call', () => {
    const { onEscalate, esc } = setup();
    esc.start({ phone: '+911234567', delaySeconds: 60 });
    jest.advanceTimersByTime(59000);
    expect(esc.cancel()).toBe(true);
    jest.advanceTimersByTime(10 * 60 * 1000);
    expect(onEscalate).not.toHaveBeenCalled();
    expect(esc.cancel()).toBe(false);
  });

  test('a new reminder restarts the timer instead of stacking calls', () => {
    const { onEscalate, esc } = setup();
    esc.start({ phone: '+911111111', delaySeconds: 60 });
    jest.advanceTimersByTime(30000);
    esc.start({ phone: '+912222222', delaySeconds: 60 });
    jest.advanceTimersByTime(59000);
    expect(onEscalate).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(onEscalate).toHaveBeenCalledTimes(1);
    expect(onEscalate).toHaveBeenCalledWith('+912222222', undefined);
  });

  test('delays below the minimum are clamped (no 5-second escalation)', () => {
    const { onEscalate, esc } = setup();
    esc.start({ phone: '+911234567', delaySeconds: 5 });
    jest.advanceTimersByTime(59000);
    expect(onEscalate).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(onEscalate).toHaveBeenCalledTimes(1);
  });

  test('does not start without a phone number', () => {
    const { onEscalate, esc } = setup();
    expect(esc.start({ phone: '  ', delaySeconds: 60 })).toEqual({ started: false, reason: 'no-contact' });
    jest.runAllTimers();
    expect(onEscalate).not.toHaveBeenCalled();
    expect(esc.dueAt()).toBeNull();
  });
});
