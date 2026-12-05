// Local-first data layer.
// - Every collection is cached in AsyncStorage (localStorage on web), so the app works offline
//   and in "this device only" mode.
// - When Supabase is configured and the user is signed in, reads come from Supabase (and refresh
//   the cache) and writes go to Supabase first; the cache is updated only after the server accepts.
// - If Supabase cannot be reached on read, the cached copy is returned with `offline: true`.
//   There is no offline write queue: a failed write is reported to the user, not retried later.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { newId } from '../lib/id';

const LOCAL_ONLY_FIELDS = ['notification_id'];

const stripLocal = (row) => {
  const copy = { ...row };
  for (const f of LOCAL_ONLY_FIELDS) delete copy[f];
  return copy;
};

/**
 * @param {object} opts
 * @param {string} opts.table      Supabase table name
 * @param {string} opts.cacheKey   AsyncStorage key
 * @param {() => {client, userId} | null} opts.getRemote  returns a signed-in client, or null for local mode
 * @param {string} [opts.orderBy]  column to order remote reads by
 */
export function createCollection({ table, cacheKey, getRemote, orderBy = 'created_at', storage = AsyncStorage }) {
  async function readCache() {
    try {
      const raw = await storage.getItem(cacheKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  const writeCache = (items) => storage.setItem(cacheKey, JSON.stringify(items));

  // keep device-only fields (e.g. scheduled notification ids) across a remote refresh
  const mergeLocal = (remoteRows, cached) =>
    remoteRows.map((r) => {
      const old = cached.find((c) => c.id === r.id);
      const extra = {};
      if (old) for (const f of LOCAL_ONLY_FIELDS) if (old[f] !== undefined) extra[f] = old[f];
      return { ...r, ...extra };
    });

  async function list() {
    const cached = await readCache();
    const remote = getRemote();
    if (!remote) return { items: cached, offline: false };
    const { data, error } = await remote.client.from(table).select('*').order(orderBy, { ascending: true });
    if (error) return { items: cached, offline: true, error };
    const items = mergeLocal(data, cached);
    await writeCache(items);
    return { items, offline: false };
  }

  async function add(fields) {
    const remote = getRemote();
    const row = { id: newId(), created_at: new Date().toISOString(), ...fields };
    let saved = row;
    if (remote) {
      const { data, error } = await remote.client
        .from(table)
        .insert({ ...stripLocal(row), user_id: remote.userId })
        .select('*')
        .single();
      if (error) throw error;
      saved = { ...data, ...pickLocal(row) };
    }
    await writeCache([...(await readCache()), saved]);
    return saved;
  }

  async function update(id, patch) {
    const remote = getRemote();
    if (remote) {
      const remotePatch = stripLocal(patch);
      if (Object.keys(remotePatch).length) {
        const { error } = await remote.client.from(table).update(remotePatch).eq('id', id);
        if (error) throw error;
      }
    }
    const items = (await readCache()).map((it) => (it.id === id ? { ...it, ...patch } : it));
    await writeCache(items);
    return items.find((it) => it.id === id) ?? null;
  }

  async function remove(id) {
    const remote = getRemote();
    if (remote) {
      const { error } = await remote.client.from(table).delete().eq('id', id);
      if (error) throw error;
    }
    await writeCache((await readCache()).filter((it) => it.id !== id));
  }

  return { list, add, update, remove, readCache, clearCache: () => storage.removeItem(cacheKey) };
}

function pickLocal(row) {
  const out = {};
  for (const f of LOCAL_ONLY_FIELDS) if (row[f] !== undefined) out[f] = row[f];
  return out;
}

/** The single profile row (public.users, keyed by the auth user id). */
export function createProfileStore({ getRemote, storage = AsyncStorage, cacheKey = 'elderease:profile' }) {
  async function readCache() {
    try {
      const raw = await storage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function load() {
    const cached = await readCache();
    const remote = getRemote();
    if (!remote) return { profile: cached, offline: false };
    const { data, error } = await remote.client.from('users').select('*').eq('id', remote.userId).maybeSingle();
    if (error) return { profile: cached, offline: true, error };
    if (data) await storage.setItem(cacheKey, JSON.stringify(data));
    return { profile: data, offline: false };
  }

  async function save(fields) {
    const remote = getRemote();
    let saved = { ...(await readCache()), ...fields };
    if (remote) {
      // update first: an upsert of a partial row (e.g. only the escalation delay) would fail the
      // NOT NULL check on `name` before Postgres even looks for the existing row
      const upd = await remote.client.from('users').update(fields).eq('id', remote.userId).select('*').maybeSingle();
      if (upd.error) throw upd.error;
      if (upd.data) {
        saved = upd.data;
      } else {
        const ins = await remote.client.from('users').insert({ ...fields, id: remote.userId }).select('*').single();
        if (ins.error) throw ins.error;
        saved = ins.data;
      }
    }
    await storage.setItem(cacheKey, JSON.stringify(saved));
    return saved;
  }

  return { load, save, clearCache: () => storage.removeItem(cacheKey) };
}
