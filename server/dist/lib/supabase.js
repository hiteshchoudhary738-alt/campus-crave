import { createClient } from '@supabase/supabase-js';
let cachedAdmin = null;
export function getSupabaseAdmin() {
    if (cachedAdmin)
        return cachedAdmin;
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
        throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment.');
    }
    cachedAdmin = createClient(url, serviceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
    return cachedAdmin;
}
