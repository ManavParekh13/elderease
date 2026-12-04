// Live RLS check against your real Supabase project with two test accounts.
// Usage (values come from your local .env, never from the command line):
//   node --env-file=.env scripts/verify-rls-live.mjs
// Needs in .env: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY,
//   RLS_TEST_A_EMAIL, RLS_TEST_A_PASSWORD, RLS_TEST_B_EMAIL, RLS_TEST_B_PASSWORD
// (two confirmed test users: create them in Supabase -> Authentication -> Users -> Add user).
// Prints only counts and pass/fail, never keys, emails or row contents.
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const need = ['RLS_TEST_A_EMAIL', 'RLS_TEST_A_PASSWORD', 'RLS_TEST_B_EMAIL', 'RLS_TEST_B_PASSWORD'];
if (!url || !key || need.some((k) => !process.env[k])) {
  console.error(`Missing env. Set EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY and ${need.join(', ')} in .env`);
  process.exit(2);
}

const client = () => createClient(url, key, { auth: { persistSession: false } });
async function signIn(prefix) {
  const c = client();
  const { data, error } = await c.auth.signInWithPassword({
    email: process.env[`${prefix}_EMAIL`], password: process.env[`${prefix}_PASSWORD`],
  });
  if (error) throw new Error(`${prefix} sign-in failed: ${error.message}`);
  return { c, id: data.user.id };
}

let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); if (!ok) failed++; };

const a = await signIn('RLS_TEST_A');
const b = await signIn('RLS_TEST_B');

// B creates a contact; A must not see it.
const ins = await b.c.from('emergency_contacts').insert({ name: 'RLS probe', phone: '+910000000000' }).select('id').single();
check('B can insert own contact', !ins.error);
const probeId = ins.data?.id;

const aView = await a.c.from('emergency_contacts').select('id, user_id');
check(`A reads only own contacts (${aView.data?.length ?? 0} rows, none of B's)`,
  !aView.error && aView.data.every((r) => r.user_id === a.id));
const aDirect = await a.c.from('emergency_contacts').select('id').eq('id', probeId);
check("A gets 0 rows when asking for B's contact by id", !aDirect.error && aDirect.data.length === 0);

const aUpd = await a.c.from('emergency_contacts').update({ name: 'hacked' }).eq('id', probeId).select('id');
check("A's update of B's contact affects 0 rows", !aUpd.error && aUpd.data.length === 0);

const aIns = await a.c.from('emergency_contacts').insert({ user_id: b.id, name: 'x', phone: '+910000000001' });
check("A cannot insert a contact owned by B", Boolean(aIns.error));

const aUsers = await a.c.from('users').select('id');
check('A reads only own profile row', !aUsers.error && aUsers.data.every((r) => r.id === a.id));

const anon = client();
const anonView = await anon.from('emergency_contacts').select('id');
check('Signed-out (anon) cannot read contacts', Boolean(anonView.error) || anonView.data.length === 0);
const health = await anon.from('health').select('status');
check('Signed-out (anon) can read health', !health.error && health.data?.[0]?.status === 'ok');

if (probeId) await b.c.from('emergency_contacts').delete().eq('id', probeId);
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll RLS checks passed');
process.exit(failed ? 1 : 0);
