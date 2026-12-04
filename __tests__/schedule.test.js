import {
  formatTime, isTakenToday, isValidPhone, nextOccurrence, parseDate, parseTime, sortByTime, toDateKey, upcomingEvents,
} from '../lib/schedule';

describe('parseTime', () => {
  test.each([
    ['8:00', { hour: 8, minute: 0 }],
    ['08:30', { hour: 8, minute: 30 }],
    ['8:00 AM', { hour: 8, minute: 0 }],
    ['8:30 am', { hour: 8, minute: 30 }],
    ['12:00 AM', { hour: 0, minute: 0 }],
    ['12:15 PM', { hour: 12, minute: 15 }],
    ['9 pm', { hour: 21, minute: 0 }],
    ['21:15', { hour: 21, minute: 15 }],
    ['0:05', { hour: 0, minute: 5 }],
    [' 7.45 p.m. ', { hour: 19, minute: 45 }],
  ])('%s -> %o', (input, expected) => {
    expect(parseTime(input)).toEqual(expected);
  });

  test.each(['', '25:00', '8:60', '13:00 PM', '0:30 am', 'noon', '8:5', null, undefined])('rejects %p', (input) => {
    expect(parseTime(input)).toBeNull();
  });
});

test('formatTime renders 12-hour clock', () => {
  expect(formatTime(0, 0)).toBe('12:00 AM');
  expect(formatTime(8, 5)).toBe('8:05 AM');
  expect(formatTime(12, 0)).toBe('12:00 PM');
  expect(formatTime(23, 59)).toBe('11:59 PM');
});

describe('nextOccurrence', () => {
  const now = new Date(2026, 11, 4, 10, 0, 0); // 4 Dec 2026, 10:00 local

  test('later today when the time has not passed', () => {
    expect(nextOccurrence(20, 30, now)).toEqual(new Date(2026, 11, 4, 20, 30, 0));
  });

  test('tomorrow when the time has passed', () => {
    expect(nextOccurrence(8, 0, now)).toEqual(new Date(2026, 11, 5, 8, 0, 0));
  });

  test('exactly now counts as passed (no double fire)', () => {
    expect(nextOccurrence(10, 0, now)).toEqual(new Date(2026, 11, 5, 10, 0, 0));
  });

  test('rolls over month and year end', () => {
    expect(nextOccurrence(6, 0, new Date(2026, 11, 31, 23, 0))).toEqual(new Date(2027, 0, 1, 6, 0, 0));
  });
});

test('isTakenToday compares local dates', () => {
  const now = new Date(2026, 11, 4, 9);
  expect(toDateKey(now)).toBe('2026-12-04');
  expect(isTakenToday({ last_taken_on: '2026-12-04' }, now)).toBe(true);
  expect(isTakenToday({ last_taken_on: '2026-12-03' }, now)).toBe(false);
  expect(isTakenToday({ last_taken_on: null }, now)).toBe(false);
  expect(isTakenToday(undefined, now)).toBe(false);
});

test('sortByTime orders by time of day without mutating input', () => {
  const meds = [{ id: 'b', hour: 21, minute: 0 }, { id: 'a', hour: 8, minute: 30 }, { id: 'c', hour: 8, minute: 0 }];
  expect(sortByTime(meds).map((m) => m.id)).toEqual(['c', 'a', 'b']);
  expect(meds[0].id).toBe('b');
});

test('parseDate accepts only real YYYY-MM-DD dates', () => {
  expect(parseDate('2026-12-20')).toBe('2026-12-20');
  expect(parseDate(' 2028-02-29 ')).toBe('2028-02-29');
  expect(parseDate('2026-02-29')).toBeNull();
  expect(parseDate('2026-13-01')).toBeNull();
  expect(parseDate('20/12/2026')).toBeNull();
  expect(parseDate('')).toBeNull();
});

test('upcomingEvents drops past events and sorts by date then time', () => {
  const now = new Date(2026, 11, 4, 12);
  const events = [
    { id: 'past', event_date: '2026-12-03' },
    { id: 'later', event_date: '2026-12-10', event_time: '16:00' },
    { id: 'today', event_date: '2026-12-04', event_time: null },
    { id: 'earlier', event_date: '2026-12-10', event_time: '09:00' },
  ];
  expect(upcomingEvents(events, now).map((e) => e.id)).toEqual(['today', 'earlier', 'later']);
});

test('isValidPhone matches the database check', () => {
  expect(isValidPhone('+91 98765 43210')).toBe(true);
  expect(isValidPhone('(022) 1234-5678')).toBe(true);
  expect(isValidPhone('12345')).toBe(false);
  expect(isValidPhone('call me')).toBe(false);
  expect(isValidPhone('')).toBe(false);
});
