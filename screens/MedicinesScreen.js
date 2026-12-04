import React, { useState } from 'react';
import { FormInput, ModalView } from '../components';
import { BigButton, Empty, ErrorText, ListRow, Screen } from '../components/ui';
import { useApp } from '../context/AppContext';
import { formatTime, isTakenToday, parseTime } from '../lib/schedule';

export function validateMedicine(form) {
  if (!form.name.trim()) return { error: 'Please enter the medicine name.' };
  const time = parseTime(form.time);
  if (!time) return { error: 'Enter a time like 8:00 AM or 20:30.' };
  return { value: { name: form.name, dosage: form.dosage, ...time } };
}

export default function MedicinesScreen() {
  const { medicines, addMedicine, removeMedicine } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', time: '', dosage: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    const { error: problem, value } = validateMedicine(form);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await addMedicine(value);
      setForm({ name: '', time: '', dosage: '' });
      setError(null);
      setOpen(false);
    } catch (e) {
      setError(e.message || 'Could not save the medicine.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Medicines">
      {medicines.length === 0 ? <Empty text="No medicines yet." /> : null}
      {medicines.map((m) => (
        <ListRow key={m.id} icon="medical" title={m.name}
          subtitle={`${formatTime(m.hour, m.minute)} daily${m.dosage ? ` · ${m.dosage}` : ''}${isTakenToday(m) ? ' · taken today' : ''}`}
          onDelete={() => removeMedicine(m.id)} deleteLabel={`Delete ${m.name}`} />
      ))}
      <BigButton title="Add medicine" icon="add" onPress={() => setOpen(true)} testID="add-medicine" />

      <ModalView visible={open} onClose={() => setOpen(false)} title="Add medicine">
        <FormInput label="Medicine name" placeholder="e.g. Metformin" value={form.name} onChangeText={set('name')} testID="medicine-name" />
        <FormInput label="Time (every day)" placeholder="e.g. 8:00 AM" value={form.time} onChangeText={set('time')} testID="medicine-time" />
        <FormInput label="Dosage" placeholder="e.g. 500mg" value={form.dosage} onChangeText={set('dosage')} optional />
        <ErrorText text={error} />
        <BigButton title="Save" onPress={save} disabled={busy} testID="save-medicine" />
      </ModalView>
    </Screen>
  );
}
