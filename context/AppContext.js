import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { DEFAULT_ESCALATION_SECONDS } from '../lib/config';
import { clampEscalationDelay } from '../lib/escalationPolicy';
import { sortByTime, toDateKey } from '../lib/schedule';
import { cancelReminder, rescheduleAll, scheduleDailyReminder } from '../lib/notifications';
import i18n from '../lib/i18n';
import { createCollection, createProfileStore } from '../services/store';

const MODE_KEY = 'elderease:mode'; // 'local' once the user chose "this device only"

export const AppContext = createContext(null);
export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};

export function AppProvider({ children, client = supabase }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState(null);
  const [localMode, setLocalMode] = useState(false);
  const [draftLanguage, setDraftLanguage] = useState('en');
  const [profile, setProfile] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [events, setEvents] = useState([]);
  const [offline, setOffline] = useState(false);

  // stores read the session through a ref so they always see the current user
  const sessionRef = useRef(null);
  sessionRef.current = session;
  const getRemote = useCallback(
    () => (client && sessionRef.current ? { client, userId: sessionRef.current.user.id } : null),
    [client],
  );

  const stores = useMemo(
    () => ({
      profile: createProfileStore({ getRemote }),
      contacts: createCollection({ table: 'emergency_contacts', cacheKey: 'elderease:contacts', getRemote, orderBy: 'priority' }),
      medicines: createCollection({ table: 'medicines', cacheKey: 'elderease:medicines', getRemote }),
      events: createCollection({ table: 'events', cacheKey: 'elderease:events', getRemote, orderBy: 'event_date' }),
    }),
    [getRemote],
  );

  const loadAll = useCallback(async () => {
    const [p, c, m, e] = await Promise.all([
      stores.profile.load(),
      stores.contacts.list(),
      stores.medicines.list(),
      stores.events.list(),
    ]);
    setProfile(p.profile);
    setContacts(c.items);
    setEvents(e.items);
    setOffline(Boolean(p.offline || c.offline || m.offline || e.offline));
    if (p.profile?.language) i18n.locale = p.profile.language;
    // make the device's scheduled reminders match the medicine list (native only)
    const ids = await rescheduleAll(m.items);
    setMedicines(m.items.map((med) => (ids[med.id] ? { ...med, notification_id: ids[med.id] } : med)));
  }, [stores]);

  // boot: restore session or local mode, then load data
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if ((await AsyncStorage.getItem(MODE_KEY)) === 'local') setLocalMode(true);
        if (client) {
          const { data } = await client.auth.getSession();
          sessionRef.current = data?.session ?? null;
          if (!cancelled) setSession(sessionRef.current);
        }
        await loadAll();
      } catch (e) {
        console.warn('Startup load failed', e);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearLocalData = useCallback(async () => {
    await Promise.all([
      stores.profile.clearCache(),
      stores.contacts.clearCache(),
      stores.medicines.clearCache(),
      stores.events.clearCache(),
    ]);
    await rescheduleAll([]);
    setProfile(null);
    setContacts([]);
    setMedicines([]);
    setEvents([]);
  }, [stores]);

  const afterSignIn = useCallback(
    async (newSession) => {
      // a different account must never see the previous account's cached rows
      await clearLocalData();
      sessionRef.current = newSession;
      setSession(newSession);
      setLocalMode(false);
      await AsyncStorage.removeItem(MODE_KEY);
      await loadAll();
    },
    [clearLocalData, loadAll],
  );

  const signIn = useCallback(
    async (email, password) => {
      if (!client) throw new Error('Accounts are not configured in this build.');
      const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      await afterSignIn(data.session);
    },
    [client, afterSignIn],
  );

  const signUp = useCallback(
    async (email, password) => {
      if (!client) throw new Error('Accounts are not configured in this build.');
      const { data, error } = await client.auth.signUp({ email: email.trim(), password });
      if (error) throw error;
      if (!data.session) return { needsConfirmation: true };
      await afterSignIn(data.session);
      return { needsConfirmation: false };
    },
    [client, afterSignIn],
  );

  const chooseLocalMode = useCallback(async () => {
    await AsyncStorage.setItem(MODE_KEY, 'local');
    setLocalMode(true);
  }, []);

  const signOut = useCallback(async () => {
    if (client && sessionRef.current) await client.auth.signOut();
    sessionRef.current = null;
    setSession(null);
    setLocalMode(false);
    await AsyncStorage.removeItem(MODE_KEY);
    await clearLocalData();
  }, [client, clearLocalData]);

  const saveProfile = useCallback(
    async ({ name, age, medicalCondition, language, contacts: newContacts = [] }) => {
      const saved = await stores.profile.save({
        name: name.trim(),
        age: age ? Number(age) : null,
        medical_condition: medicalCondition?.trim() || null,
        language: language || draftLanguage,
        escalation_delay_seconds: profile?.escalation_delay_seconds ?? DEFAULT_ESCALATION_SECONDS,
      });
      const added = [];
      for (const [i, c] of newContacts.entries()) {
        added.push(
          await stores.contacts.add({
            name: c.name.trim(),
            phone: c.phone.trim(),
            relation: c.relation?.trim() || null,
            priority: contacts.length + i + 1,
          }),
        );
      }
      if (saved.language) i18n.locale = saved.language;
      setContacts((prev) => [...prev, ...added]);
      setProfile(saved);
      return saved;
    },
    [stores, draftLanguage, profile, contacts.length],
  );

  const setEscalationDelay = useCallback(
    async (seconds) => {
      setProfile(await stores.profile.save({ escalation_delay_seconds: clampEscalationDelay(seconds) }));
    },
    [stores],
  );

  const setLanguage = useCallback(
    async (language) => {
      i18n.locale = language;
      setDraftLanguage(language);
      if (profile) setProfile(await stores.profile.save({ language }));
    },
    [stores, profile],
  );

  const addContact = useCallback(
    async (c) => {
      const saved = await stores.contacts.add({
        name: c.name.trim(),
        phone: c.phone.trim(),
        relation: c.relation?.trim() || null,
        priority: contacts.length + 1,
      });
      setContacts((prev) => [...prev, saved]);
      return saved;
    },
    [stores, contacts.length],
  );

  const removeContact = useCallback(
    async (id) => {
      await stores.contacts.remove(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    },
    [stores],
  );

  const addMedicine = useCallback(
    async ({ name, dosage, hour, minute }) => {
      let saved = await stores.medicines.add({ name: name.trim(), dosage: dosage?.trim() || null, hour, minute });
      const notificationId = await scheduleDailyReminder(saved);
      if (notificationId) saved = await stores.medicines.update(saved.id, { notification_id: notificationId });
      setMedicines((prev) => [...prev, saved]);
      return saved;
    },
    [stores],
  );

  const removeMedicine = useCallback(
    async (id) => {
      const med = medicines.find((m) => m.id === id);
      await stores.medicines.remove(id);
      await cancelReminder(med?.notification_id);
      setMedicines((prev) => prev.filter((m) => m.id !== id));
    },
    [stores, medicines],
  );

  const markTaken = useCallback(
    async (id) => {
      if (!id) return;
      const updated = await stores.medicines.update(id, { last_taken_on: toDateKey() });
      setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...updated } : m)));
    },
    [stores],
  );

  const addEvent = useCallback(
    async ({ title, eventDate, eventTime }) => {
      const saved = await stores.events.add({ title: title.trim(), event_date: eventDate, event_time: eventTime || null });
      setEvents((prev) => [...prev, saved]);
      return saved;
    },
    [stores],
  );

  const removeEvent = useCallback(
    async (id) => {
      await stores.events.remove(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    },
    [stores],
  );

  const primaryContact = useMemo(
    () => [...contacts].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))[0] ?? null,
    [contacts],
  );
  const sortedMedicines = useMemo(() => sortByTime(medicines), [medicines]);

  const value = {
    ready,
    session,
    localMode,
    cloudAvailable: Boolean(client),
    accountChosen: Boolean(session) || localMode,
    offline,
    draftLanguage,
    profile,
    contacts,
    primaryContact,
    medicines: sortedMedicines,
    events,
    escalationDelaySeconds: clampEscalationDelay(profile?.escalation_delay_seconds ?? DEFAULT_ESCALATION_SECONDS),
    refresh: loadAll,
    signIn,
    signUp,
    signOut,
    chooseLocalMode,
    saveProfile,
    setEscalationDelay,
    setLanguage,
    addContact,
    removeContact,
    addMedicine,
    removeMedicine,
    markTaken,
    addEvent,
    removeEvent,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
