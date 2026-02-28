import { supabase } from '../lib/supabase';

export const createUserProfile = async (authId, name, age, language) => {
  return await supabase.from('users').insert([
    { auth_id: authId, name, age, language }
  ]);
};

export const getUserProfile = async () => {
  return await supabase.from('users').select('*').single();
};