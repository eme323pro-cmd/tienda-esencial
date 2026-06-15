import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://owgupmvdeeoftmpnpkbx.supabase.co'
const supabaseAnonKey = 'sb_publishable_gRgb2sRgpIrwQYlogJDPwg_HpbtHW82'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)