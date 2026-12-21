import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const restaurantsRouter = Router();
const createRestaurantSchema = z.object({
    restaurant_name: z.string().min(2).max(120),
    description: z.string().max(500).optional(),
    category: z.string().min(2).max(80),
    address: z.string().min(4).max(250),
    phone: z.string().min(8).max(20),
    college_id: z.string().uuid().optional(),
    upi_id: z.string().max(100).optional(),
    upi_qr_url: z.string().url().optional(),
    logo_url: z.string().url().optional(),
    cover_url: z.string().url().optional(),
});
const updateRestaurantSchema = createRestaurantSchema.partial().extend({
    is_open: z.boolean().optional(),
});
restaurantsRouter.get('/', async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
        const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
        const collegeId = typeof req.query.collegeId === 'string' ? req.query.collegeId.trim() : '';
        let query = supabase
            .from('restaurants')
            .select('*, menu_items(*), offers(*)')
            .eq('approval_status', 'approved')
            .order('created_at', { ascending: false });
        if (collegeId) {
            query = query.eq('college_id', collegeId);
        }
        const { data, error } = await query;
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        const now = new Date();
        const filtered = (data ?? [])
            .filter((r) => {
            if (category && category !== 'All' && !r.category.toLowerCase().includes(category.toLowerCase())) {
                return false;
            }
            if (search) {
                const hay = `${r.restaurant_name} ${r.category} ${r.description ?? ''}`.toLowerCase();
                if (!hay.includes(search))
                    return false;
            }
            return true;
        })
            .map((r) => ({
            ...r,
            menu_items: (r.menu_items ?? []).filter((m) => m.is_available),
            offers: (r.offers ?? []).filter((o) => o.is_active && new Date(o.start_date) <= now && new Date(o.end_date) >= now),
        }));
        res.json({ restaurants: filtered });
    }
    catch (err) {
        next(err);
    }
});
restaurantsRouter.get('/mine', requireAuth, requireRole('partner', 'admin'), async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data: restaurant, error } = await supabase
            .from('restaurants')
            .select('*, menu_categories(*), menu_items(*), offers(*), restaurant_hours(*)')
            .eq('owner_id', req.user.id)
            .maybeSingle();
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.json({ restaurant });
    }
    catch (err) {
        next(err);
    }
});
restaurantsRouter.get('/:id', async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('restaurants')
            .select('*, menu_categories(*), menu_items(*), offers(*), restaurant_hours(*)')
            .eq('id', req.params.id)
            .eq('approval_status', 'approved')
            .single();
        if (error || !data) {
            res.status(404).json({ error: 'Restaurant not found' });
            return;
        }
        res.json({ restaurant: data });
    }
    catch (err) {
        next(err);
    }
});
restaurantsRouter.post('/', requireAuth, requireRole('partner', 'admin'), async (req, res, next) => {
    try {
        const parsed = createRestaurantSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data: existing } = await supabase
            .from('restaurants')
            .select('id')
            .eq('owner_id', req.user.id)
            .maybeSingle();
        if (existing) {
            res.status(409).json({ error: 'You already have a registered restaurant' });
            return;
        }
        const { data, error } = await supabase
            .from('restaurants')
            .insert({
            ...parsed.data,
            owner_id: req.user.id,
            college_id: parsed.data.college_id ?? '11111111-1111-1111-1111-111111111111',
            approval_status: 'pending',
            commission_rate: 10.0,
        })
            .select()
            .single();
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.status(201).json({ restaurant: data });
    }
    catch (err) {
        next(err);
    }
});
restaurantsRouter.patch('/mine', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const parsed = updateRestaurantSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('restaurants')
            .update(parsed.data)
            .eq('owner_id', req.user.id)
            .select()
            .single();
        if (error || !data) {
            res.status(404).json({ error: 'Restaurant not found' });
            return;
        }
        res.json({ restaurant: data });
    }
    catch (err) {
        next(err);
    }
});
