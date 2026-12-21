import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole('admin'));
const approveSchema = z.object({
    status: z.enum(['approved', 'rejected']),
});
const generateSettlementSchema = z.object({
    restaurant_id: z.string().uuid(),
    period_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    period_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
const markPaidSchema = z.object({
    amount_paid: z.number().min(0),
    payment_reference: z.string().min(2).max(120),
});
adminRouter.get('/restaurants', async (_req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('restaurants')
            .select('*, profiles!restaurants_owner_id_fkey(full_name, email, phone), colleges(college_name, short_code)')
            .order('created_at', { ascending: false });
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.json({ restaurants: data ?? [] });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.post('/restaurants/:id/approve', async (req, res, next) => {
    try {
        const parsed = approveSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid approval status' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('restaurants')
            .update({ approval_status: parsed.data.status })
            .eq('id', req.params.id)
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
adminRouter.get('/orders', async (_req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('orders')
            .select('*, restaurants(restaurant_name), profiles!orders_student_id_fkey(full_name, email), order_items(*), payments(*)')
            .order('created_at', { ascending: false })
            .limit(100);
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.json({ orders: data ?? [] });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.get('/payments', async (_req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('payments')
            .select('*, orders(order_number), restaurants(restaurant_name), profiles!payments_payer_id_fkey(full_name, email)')
            .order('created_at', { ascending: false })
            .limit(100);
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.json({ payments: data ?? [] });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.get('/commissions', async (_req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const [{ data: ledger }, { data: settlements }] = await Promise.all([
            supabase
                .from('commission_ledger')
                .select('*, restaurants(restaurant_name), orders(order_number)')
                .order('created_at', { ascending: false })
                .limit(100),
            supabase
                .from('commission_settlements')
                .select('*, restaurants(restaurant_name)')
                .order('created_at', { ascending: false }),
        ]);
        res.json({ ledger: ledger ?? [], settlements: settlements ?? [] });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.post('/settlements/generate', async (req, res, next) => {
    try {
        const parsed = generateSettlementSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid settlement period' });
            return;
        }
        const { restaurant_id, period_start, period_end } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data: ledgerRows, error: ledgerError } = await supabase
            .from('commission_ledger')
            .select('id, commission_amount')
            .eq('restaurant_id', restaurant_id)
            .eq('status', 'pending')
            .gte('created_at', `${period_start}T00:00:00Z`)
            .lte('created_at', `${period_end}T23:59:59Z`);
        if (ledgerError) {
            res.status(500).json({ error: ledgerError.message });
            return;
        }
        const amountDue = Number((ledgerRows ?? []).reduce((sum, r) => sum + Number(r.commission_amount), 0).toFixed(2));
        if (amountDue <= 0) {
            res.status(400).json({ error: 'No pending commission entries in this period' });
            return;
        }
        const { data: settlement, error } = await supabase
            .from('commission_settlements')
            .insert({
            restaurant_id,
            period_start,
            period_end,
            amount_due: amountDue,
            status: 'pending',
        })
            .select()
            .single();
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        const ledgerIds = (ledgerRows ?? []).map((r) => r.id);
        if (ledgerIds.length > 0) {
            await supabase
                .from('commission_ledger')
                .update({ status: 'invoiced' })
                .in('id', ledgerIds);
        }
        res.status(201).json({ settlement });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.patch('/settlements/:id/mark-paid', async (req, res, next) => {
    try {
        const parsed = markPaidSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid payment settlement payload' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('commission_settlements')
            .update({
            amount_paid: parsed.data.amount_paid,
            payment_reference: parsed.data.payment_reference,
            status: 'paid',
            paid_at: new Date().toISOString(),
        })
            .eq('id', req.params.id)
            .select()
            .single();
        if (error || !data) {
            res.status(404).json({ error: 'Settlement not found' });
            return;
        }
        res.json({ settlement: data });
    }
    catch (err) {
        next(err);
    }
});
adminRouter.get('/analytics', async (_req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const [{ data: orders }, { data: restaurants }, { data: commissions }, { data: groups }] = await Promise.all([
            supabase.from('orders').select('grand_total, order_type, order_status'),
            supabase.from('restaurants').select('approval_status'),
            supabase.from('commission_ledger').select('commission_amount, status'),
            supabase.from('group_orders').select('group_status'),
        ]);
        const totalOrders = (orders ?? []).length;
        const grossOrderValue = (orders ?? []).reduce((s, o) => s + Number(o.grand_total), 0);
        const groupOrdersCount = (orders ?? []).filter((o) => o.order_type === 'group').length;
        const approvedRestaurants = (restaurants ?? []).filter((r) => r.approval_status === 'approved').length;
        const pendingRestaurants = (restaurants ?? []).filter((r) => r.approval_status === 'pending').length;
        const totalCommission = (commissions ?? []).reduce((s, c) => s + Number(c.commission_amount), 0);
        const activeGroups = (groups ?? []).filter((g) => g.group_status === 'open').length;
        res.json({
            analytics: {
                totalOrders,
                grossOrderValue,
                groupOrdersCount,
                approvedRestaurants,
                pendingRestaurants,
                totalCommission,
                activeGroups,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
