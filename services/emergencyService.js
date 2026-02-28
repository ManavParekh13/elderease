import { supabase } from '../lib/supabase';

/**
 * Add emergency contact
 */
export const addEmergencyContact = async (
  userId,
  name,
  phone
) => {
  const { error } = await supabase
    .from('emergency_contacts')
    .insert([
      {
        user_id: userId,
        name,
        phone,
      },
    ]);

  if (error) throw error;
};

/**
 * Get primary emergency contact (first one added)
 */
export const getPrimaryEmergencyContact = async (userId) => {
  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('phone')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(1)
    .single();

  if (error) throw error;

  return data.phone;
};