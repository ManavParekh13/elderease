import AsyncStorage from '@react-native-async-storage/async-storage';
import { createCollection, createProfileStore } from '../services/store';

// Minimal chainable stand-in for the supabase-js query builder.
function fakeClient(responses) {
  const calls = [];
  const builder = (table) => {
    const q = { table, ops: [] };
    const chain = new Proxy(q, {
      get(target, prop) {
        if (prop === 'then') {
          const res = responses(target);
          return (resolve) => resolve(res);
        }
        return (...args) => {
          target.ops.push([prop, ...args]);
          return chain;
        };
      },
    });
    calls.push(q);
    return chain;
  };
  return { from: builder, calls };
}

beforeEach(() => AsyncStorage.clear());

describe('local mode (no account)', () => {
  const store = () => createCollection({ table: 'medicines', cacheKey: 'k', getRemote: () => null });

  test('add, list, update and remove persist in AsyncStorage', async () => {
    const s = store();
    const added = await s.add({ name: 'Metformin', hour: 8, minute: 0 });
    expect(added.id).toMatch(/^[0-9a-f-]{36}$/);
    expect((await s.list()).items).toHaveLength(1);

    await s.update(added.id, { last_taken_on: '2026-12-04' });
    expect((await store().list()).items[0].last_taken_on).toBe('2026-12-04');

    await s.remove(added.id);
    expect((await s.list()).items).toEqual([]);
  });

  test('a corrupt cache reads as empty instead of crashing', async () => {
    await AsyncStorage.setItem('k', '{not json');
    expect((await store().list()).items).toEqual([]);
  });
});

describe('signed in (Supabase)', () => {
  test('list reads from Supabase and refreshes the cache', async () => {
    const client = fakeClient(() => ({ data: [{ id: '1', name: 'Remote' }], error: null }));
    const s = createCollection({ table: 'events', cacheKey: 'k', getRemote: () => ({ client, userId: 'u1' }) });
    expect(await s.list()).toEqual({ items: [{ id: '1', name: 'Remote' }], offline: false });
    expect(JSON.parse(await AsyncStorage.getItem('k'))).toEqual([{ id: '1', name: 'Remote' }]);
  });

  test('list falls back to the cache when Supabase fails (offline)', async () => {
    await AsyncStorage.setItem('k', JSON.stringify([{ id: 'cached' }]));
    const client = fakeClient(() => ({ data: null, error: { message: 'Network request failed' } }));
    const s = createCollection({ table: 'events', cacheKey: 'k', getRemote: () => ({ client, userId: 'u1' }) });
    const res = await s.list();
    expect(res.offline).toBe(true);
    expect(res.items).toEqual([{ id: 'cached' }]);
  });

  test('add sends user_id, strips device-only fields, and keeps them locally', async () => {
    const client = fakeClient((q) => {
      const insert = q.ops.find(([op]) => op === 'insert')[1];
      return { data: { ...insert, server: true }, error: null };
    });
    const s = createCollection({ table: 'medicines', cacheKey: 'k', getRemote: () => ({ client, userId: 'u1' }) });
    const saved = await s.add({ name: 'Metformin', hour: 8, minute: 0, notification_id: 'n1' });
    const sent = client.calls[0].ops.find(([op]) => op === 'insert')[1];
    expect(sent.user_id).toBe('u1');
    expect(sent).not.toHaveProperty('notification_id');
    expect(saved).toMatchObject({ server: true, notification_id: 'n1' });
  });

  test('a rejected write throws and leaves the cache unchanged', async () => {
    const client = fakeClient(() => ({ data: null, error: { message: 'new row violates row-level security policy' } }));
    const s = createCollection({ table: 'medicines', cacheKey: 'k', getRemote: () => ({ client, userId: 'u1' }) });
    await expect(s.add({ name: 'X', hour: 1, minute: 0 })).rejects.toMatchObject({ message: expect.stringMatching(/row-level/) });
    expect(await AsyncStorage.getItem('k')).toBeNull();
  });

  test('refresh keeps device-only notification ids', async () => {
    await AsyncStorage.setItem('k', JSON.stringify([{ id: '1', name: 'Old', notification_id: 'n1' }]));
    const client = fakeClient(() => ({ data: [{ id: '1', name: 'New' }], error: null }));
    const s = createCollection({ table: 'medicines', cacheKey: 'k', getRemote: () => ({ client, userId: 'u1' }) });
    expect((await s.list()).items).toEqual([{ id: '1', name: 'New', notification_id: 'n1' }]);
  });
});

describe('profile store', () => {
  test('local save merges fields', async () => {
    const p = createProfileStore({ getRemote: () => null });
    await p.save({ name: 'Asha', language: 'hi' });
    await p.save({ escalation_delay_seconds: 600 });
    expect((await p.load()).profile).toEqual({ name: 'Asha', language: 'hi', escalation_delay_seconds: 600 });
  });

  test('remote save inserts the profile with the auth user id when none exists', async () => {
    const client = fakeClient((q) => {
      const insert = q.ops.find(([op]) => op === 'insert');
      return insert ? { data: insert[1], error: null } : { data: null, error: null }; // update matched no row
    });
    const p = createProfileStore({ getRemote: () => ({ client, userId: 'u1' }) });
    const saved = await p.save({ name: 'Asha' });
    expect(saved).toEqual({ name: 'Asha', id: 'u1' });
    expect(client.calls.map((c) => c.ops[0][0])).toEqual(['update', 'insert']);
  });

  test('remote save of one field updates the existing row only (no insert)', async () => {
    const client = fakeClient((q) => ({ data: { id: 'u1', name: 'Asha', ...q.ops.find(([op]) => op === 'update')[1] }, error: null }));
    const p = createProfileStore({ getRemote: () => ({ client, userId: 'u1' }) });
    const saved = await p.save({ escalation_delay_seconds: 600 });
    expect(saved).toEqual({ id: 'u1', name: 'Asha', escalation_delay_seconds: 600 });
    expect(client.calls).toHaveLength(1);
    expect(client.calls[0].ops).toContainEqual(['eq', 'id', 'u1']);
  });
});
