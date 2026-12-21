import { getSupabaseAdmin } from '../lib/supabase.js';
export async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ error: 'Missing or invalid Authorization header' });
            return;
        }
        const token = authHeader.slice('Bearer '.length).trim();
        if (!token) {
            res.status(401).json({ error: 'Empty bearer token' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data: userData, error: authError } = await supabase.auth.getUser(token);
        if (authError || !userData.user) {
            res.status(401).json({ error: 'Invalid or expired token' });
            return;
        }
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, email, role, full_name, is_active')
            .eq('id', userData.user.id)
            .single();
        if (profileError || !profile) {
            res.status(403).json({ error: 'User profile not found' });
            return;
        }
        if (!profile.is_active) {
            res.status(403).json({ error: 'Account is deactivated' });
            return;
        }
        req.user = profile;
        next();
    }
    catch (err) {
        next(err);
    }
}
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthenticated' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: `Forbidden: requires role ${roles.join(' or ')}` });
            return;
        }
        next();
    };
}
