import { supabase } from '../lib/supabase';

export const addEmergencyContact = async (userId, name, phone) => {
  return await supabase.from('emergency_contacts').insert([
    { user_id: userId, name, phone, priority: 1 }
  ]);
};

export const getPrimaryContact = async (userId) => {
  return await supabase
    .from('emergency_contacts')
    .select('*')
    .eq('user_id', userId)
    .eq('priority', 1)
    .single();
};