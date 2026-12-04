import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { showAlert } from '../lib/alert';
import { FormInput, ModalView } from '../components';
import { BigButton, Empty, ErrorText, ListRow, Screen, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import { isValidPhone } from '../lib/schedule';
import { openDialer } from '../lib/call';

export function validateContact(form) {
  if (!form.name.trim()) return 'Please enter a name.';
  if (!isValidPhone(form.phone)) return 'Please enter a valid phone number.';
  return null;
}

export default function ContactsScreen() {
  const { contacts, addContact, removeContact } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', relation: '' });
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const call = async (c) => {
    const res = await openDialer(c.phone);
    if (!res.opened) showAlert('Call', `Please call ${c.name} on ${c.phone}.`);
  };

  const save = async () => {
    const problem = validateContact(form);
    if (problem) return setError(problem);
    try {
      await addContact(form);
      setForm({ name: '', phone: '', relation: '' });
      setError(null);
      setOpen(false);
    } catch (e) {
      setError(e.message || 'Could not save the contact.');
    }
  };

  const sorted = [...contacts].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
  return (
    <Screen title="Emergency contacts">
      {sorted.length === 0 ? <Empty text="No contacts yet." /> : null}
      {sorted.map((c, i) => (
        <ListRow key={c.id} icon="person" title={c.name}
          subtitle={`${c.phone}${c.relation ? ` · ${c.relation}` : ''}${i === 0 ? ' · called on escalation' : ''}`}
          right={
            <TouchableOpacity onPress={() => call(c)} accessibilityRole="button" accessibilityLabel={`Call ${c.name}`}
              style={{ backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 }}>
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 16 }}>Call</Text>
            </TouchableOpacity>
          }
          onDelete={() => removeContact(c.id)} deleteLabel={`Delete ${c.name}`} />
      ))}
      <BigButton title="Add contact" icon="add" onPress={() => setOpen(true)} testID="add-contact" />
      <ModalView visible={open} onClose={() => setOpen(false)} title="Add emergency contact">
        <FormInput label="Name" placeholder="Enter name" value={form.name} onChangeText={set('name')} />
        <FormInput label="Phone" placeholder="+91 98765 43210" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <FormInput label="Relation" placeholder="e.g. Son, Neighbour" value={form.relation} onChangeText={set('relation')} optional />
        <ErrorText text={error} />
        <BigButton title="Save" onPress={save} />
      </ModalView>
    </Screen>
  );
}
