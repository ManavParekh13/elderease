import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qgyskxcaqhazmkazkohi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXNreGNhcWhhem1rYXprb2hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMTE3OTQsImV4cCI6MjA4Nzg4Nzc5NH0.TzsEjZcKeW-garl2KDW92KPvFI8CyC015k3VdiLBfU4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);