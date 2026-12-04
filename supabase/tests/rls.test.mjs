// Runs the real migrations in Postgres (PGlite) and checks that user A cannot see or change
// user B's rows. Run with: npm run test:db
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, '..', 'migrations');
const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
let db;

// Run fn inside a transaction as the given API role and JWT subject, then roll back.
async function as(role, sub, fn) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [sub ?? '']);
    await tx.exec(`set local role ${role}`);
    const result = await fn(tx);
    await tx.exec('reset role');
    return result;
  });
}

before(async () => {
  db = new PGlite();
  await db.exec(readFileSync(join(here, 'supabase-shim.sql'), 'utf8'));
  for (const file of readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(join(migrationsDir, file), 'utf8'));
  }
  await db.query(`insert into auth.users (id, email) values ($1, 'a@test'), ($2, 'b@test')`, [A, B]);
  // Seed data the normal way: each user writes their own rows through RLS.
  for (const [id, name] of [[A, 'Alice'], [B, 'Bob']]) {
    await db.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [id]);
      await tx.exec('set local role authenticated');
      await tx.query(`insert into public.users (name, age) values ($1, 70)`, [name]);
      await tx.query(`insert into public.emergency_contacts (name, phone) values ($1, '+91 98765 43210')`, [`${name}'s son`]);
      await tx.query(`insert into public.medicines (name, hour, minute) values ('Metformin', 8, 0)`);
      await tx.query(`insert into public.events (title, event_date) values ('Doctor', '2026-12-20')`);
    });
  }
});

test('RLS is enabled on every user table', async () => {
  const { rows } = await db.query(`
    select relname, relrowsecurity from pg_class
    where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`);
  assert.deepEqual(rows, [
    { relname: 'emergency_contacts', relrowsecurity: true },
    { relname: 'events', relrowsecurity: true },
    { relname: 'health', relrowsecurity: true },
    { relname: 'medicines', relrowsecurity: true },
    { relname: 'users', relrowsecurity: true },
  ]);
});

for (const table of ['users', 'emergency_contacts', 'medicines', 'events']) {
  test(`${table}: user A sees only their own rows`, async () => {
    const owner = table === 'users' ? 'id' : 'user_id';
    const rows = await as('authenticated', A, async (tx) =>
      (await tx.query(`select ${owner} as owner from public.${table}`)).rows);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].owner, A);
  });

  test(`${table}: user A cannot update or delete user B's rows`, async () => {
    const owner = table === 'users' ? 'id' : 'user_id';
    const col = table === 'events' ? 'title' : 'name';
    const [upd, del] = await as('authenticated', A, async (tx) => [
      (await tx.query(`update public.${table} set ${col} = 'hacked' where ${owner} = $1`, [B])).affectedRows,
      (await tx.query(`delete from public.${table} where ${owner} = $1`, [B])).affectedRows,
    ]);
    assert.equal(upd, 0);
    assert.equal(del, 0);
    const bRows = await as('authenticated', B, async (tx) =>
      (await tx.query(`select ${col} as v from public.${table}`)).rows);
    assert.equal(bRows.length, 1);
    assert.notEqual(bRows[0].v, 'hacked');
  });
}

test("user A cannot insert a contact owned by user B", async () => {
  await assert.rejects(
    as('authenticated', A, (tx) =>
      tx.query(`insert into public.emergency_contacts (user_id, name, phone) values ($1, 'x', '+911234567')`, [B])),
    /row-level security/,
  );
});

test('user A cannot create a profile row with user B\'s id', async () => {
  await assert.rejects(
    as('authenticated', A, (tx) => tx.query(`insert into public.users (id, name) values ($1, 'x')`, [B])),
    /row-level security|duplicate key/,
  );
});

test('anon (signed out) cannot read user data', async () => {
  for (const table of ['users', 'emergency_contacts', 'medicines', 'events']) {
    await assert.rejects(
      as('anon', null, (tx) => tx.query(`select * from public.${table}`)),
      /permission denied/,
      `${table} should be closed to anon`,
    );
  }
});

test('anon can read the health row and nothing else in it', async () => {
  const rows = await as('anon', null, async (tx) => (await tx.query('select status from public.health')).rows);
  assert.deepEqual(rows, [{ status: 'ok' }]);
  await assert.rejects(as('anon', null, (tx) => tx.query(`update public.health set status = 'x'`)), /permission denied/);
});

test('escalation delay outside 60..3600 seconds is rejected by the database', async () => {
  await assert.rejects(
    as('authenticated', A, (tx) => tx.query('update public.users set escalation_delay_seconds = 5')),
    /check constraint/,
  );
});
