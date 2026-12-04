import React, { useState } from 'react';
import { FormInput, ModalView } from '../components';
import { BigButton, Empty, ErrorText, ListRow, Screen } from '../components/ui';
import { useApp } from '../context/AppContext';
import { formatTime, parseDate, parseTime, upcomingEvents } from '../lib/schedule';

export function validateEvent(form) {
  if (!form.title.trim()) return { error: 'Please enter a title.' };
  const eventDate = parseDate(form.date);
  if (!eventDate) return { error: 'Enter the date as YYYY-MM-DD, e.g. 2026-12-20.' };
  let eventTime = null;
  if (form.time.trim()) {
    const t = parseTime(form.time);
    if (!t) return { error: 'Enter a time like 4:00 PM, or leave it empty.' };
    eventTime = `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;
  }
  return { value: { title: form.title, eventDate, eventTime } };
}

const showTime = (t) => {
  if (!t) return '';
  const [h, m] = String(t).split(':').map(Number);
  return ` · ${formatTime(h, m)}`;
};

export default function EventsScreen() {
  const { events, addEvent, removeEvent } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', time: '' });
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const upcoming = upcomingEvents(events);

  const save = async () => {
    const { error: problem, value } = validateEvent(form);
    if (problem) return setError(problem);
    try {
      await addEvent(value);
      setForm({ title: '', date: '', time: '' });
      setError(null);
      setOpen(false);
    } catch (e) {
      setError(e.message || 'Could not save the event.');
    }
  };

  return (
    <Screen title="Events">
      {upcoming.length === 0 ? <Empty text="No upcoming events." /> : null}
      {upcoming.map((e) => (
        <ListRow key={e.id} icon="calendar" title={e.title} subtitle={`${e.event_date}${showTime(e.event_time)}`}
          onDelete={() => removeEvent(e.id)} deleteLabel={`Delete ${e.title}`} />
      ))}
      <BigButton title="Add event" icon="add" onPress={() => setOpen(true)} testID="add-event" />
      <ModalView visible={open} onClose={() => setOpen(false)} title="Add event">
        <FormInput label="Title" placeholder="e.g. Doctor appointment" value={form.title} onChangeText={set('title')} />
        <FormInput label="Date" placeholder="YYYY-MM-DD" value={form.date} onChangeText={set('date')} />
        <FormInput label="Time" placeholder="e.g. 4:00 PM" value={form.time} onChangeText={set('time')} optional />
        <ErrorText text={error} />
        <BigButton title="Save" onPress={save} />
      </ModalView>
    </Screen>
  );
}
