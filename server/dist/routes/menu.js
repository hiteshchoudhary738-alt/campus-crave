import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const menuRouter = Router();
const categorySchema = z.object({
    category_name: z.string().min(1).max(80),
    display_order: z.number().int().min(0).default(0),
});
const createMenuItemSchema = z.object({
    category_id: z.string().uuid().optional().nullable(),
    item_name: z.string().min(1).max(120),
    description: z.string().max(400).optional(),
    price: z.number().min(0),
    image_url: z.string().url().optional().nullable(),
    is_vegetarian: z.boolean().default(true),
    is_available: z.boolean().default(true),
    preparation_time: z.number().int().min(1).max(180).default(20),
});
const updateMenuItemSchema = createMenuItemSchema.partial();
const createOfferSchema = z.object({
    offer_title: z.string().min(2).max(120),
    promo_code: z.string().min(2).max(32).optional(),
    discount_type: z.enum(['percentage', 'fixed']),
    discount_value: z.number().positive(),
    minimum_order: z.number().min(0).default(0),
    maximum_discount: z.number().min(0).optional().nullable(),
    applies_to_group_only: z.boolean().default(false),
    start_date: z.string().datetime(),
    end_date: z.string().datetime(),
});
async function getOwnedRestaurantId(userId) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
        .from('restaurants')
        .select('id')
        .eq('owner_id', userId)
        .maybeSingle();
    return data?.id ?? null;
}
menuRouter.post('/categories', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const parsed = categorySchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const restaurantId = await getOwnedRestaurantId(req.user.id);
        if (!restaurantId) {
            res.status(404).json({ error: 'Register a restaurant first' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('menu_categories')
            .insert({ ...parsed.data, restaurant_id: restaurantId })
            .select()
            .single();
        if (error) {
            res.status(400).json({ error: error.message });
            return;
        }
        res.status(201).json({ category: data });
    }
    catch (err) {
        next(err);
    }
});
menuRouter.post('/', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const parsed = createMenuItemSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const restaurantId = await getOwnedRestaurantId(req.user.id);
        if (!restaurantId) {
            res.status(404).json({ error: 'Register a restaurant first' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('menu_items')
            .insert({ ...parsed.data, restaurant_id: restaurantId })
            .select()
            .single();
        if (error) {
            res.status(400).json({ error: error.message });
            return;
        }
        res.status(201).json({ item: data });
    }
    catch (err) {
        next(err);
    }
});
menuRouter.patch('/:id', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const parsed = updateMenuItemSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const restaurantId = await getOwnedRestaurantId(req.user.id);
        if (!restaurantId) {
            res.status(404).json({ error: 'Restaurant not found' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('menu_items')
            .update(parsed.data)
            .eq('id', req.params.id)
            .eq('restaurant_id', restaurantId)
            .select()
            .single();
        if (error || !data) {
            res.status(404).json({ error: 'Menu item not found or unauthorized' });
            return;
        }
        res.json({ item: data });
    }
    catch (err) {
        next(err);
    }
});
menuRouter.delete('/:id', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const restaurantId = await getOwnedRestaurantId(req.user.id);
        if (!restaurantId) {
            res.status(404).json({ error: 'Restaurant not found' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { error } = await supabase
            .from('menu_items')
            .delete()
            .eq('id', req.params.id)
            .eq('restaurant_id', restaurantId);
        if (error) {
            res.status(400).json({ error: error.message });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
menuRouter.post('/offers', requireAuth, requireRole('partner'), async (req, res, next) => {
    try {
        const parsed = createOfferSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const restaurantId = await getOwnedRestaurantId(req.user.id);
        if (!restaurantId) {
            res.status(404).json({ error: 'Register a restaurant first' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('offers')
            .insert({
            ...parsed.data,
            restaurant_id: restaurantId,
            funded_by: 'restaurant',
            is_active: true,
        })
            .select()
            .single();
        if (error) {
            res.status(400).json({ error: error.message });
            return;
        }
        res.status(201).json({ offer: data });
    }
    catch (err) {
        next(err);
    }
});
