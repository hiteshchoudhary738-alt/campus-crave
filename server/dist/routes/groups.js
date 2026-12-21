import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth } from '../middleware/auth.js';
export const groupsRouter = Router();
const createGroupSchema = z.object({
    restaurant_id: z.string().uuid(),
    target_amount: z.number().min(0).default(1000),
    payment_mode: z.enum(['individual', 'host']).default('host'),
    deadline_minutes: z.number().int().min(10).max(360).default(45),
});
const joinGroupSchema = z.object({
    group_code: z.string().min(4).max(16),
});
const addGroupItemSchema = z.object({
    menu_item_id: z.string().uuid(),
    quantity: z.number().int().min(1).max(20).default(1),
});
const groupCheckoutSchema = z.object({
    payment_method: z.enum(['UPI', 'COD']).default('UPI'),
    delivery_address: z
        .object({
        hostel: z.string().min(1).max(120),
        room: z.string().max(40).optional(),
    })
        .default({ hostel: 'RGIPT Hostel' }),
});
function makeGroupCode() {
    return `CRV${Math.floor(100 + Math.random() * 899)}`;
}
groupsRouter.get('/', requireAuth, async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('group_orders')
            .select('*, restaurants(id, restaurant_name, upi_id, upi_qr_url), profiles!group_orders_host_id_fkey(full_name), group_members(*, profiles(full_name)), group_cart_items(*, menu_items(item_name, price, is_vegetarian))')
            .in('group_status', ['open', 'locked', 'placed'])
            .order('created_at', { ascending: false })
            .limit(30);
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        res.json({ groups: data ?? [] });
    }
    catch (err) {
        next(err);
    }
});
groupsRouter.post('/', requireAuth, async (req, res, next) => {
    try {
        const parsed = createGroupSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid group payload', details: parsed.error.flatten() });
            return;
        }
        const { restaurant_id, target_amount, payment_mode, deadline_minutes } = parsed.data;
        const supabase = getSupabaseAdmin();
        const deadline = new Date(Date.now() + deadline_minutes * 60_000).toISOString();
        const group_code = makeGroupCode();
        const { data: group, error } = await supabase
            .from('group_orders')
            .insert({
            group_code,
            restaurant_id,
            host_id: req.user.id,
            target_amount,
            payment_mode,
            deadline,
            group_status: 'open',
        })
            .select()
            .single();
        if (error || !group) {
            res.status(400).json({ error: error?.message ?? 'Failed to create group' });
            return;
        }
        await supabase.from('group_members').insert({
            group_order_id: group.id,
            student_id: req.user.id,
            contribution_amount: 0,
            payment_status: 'pending',
        });
        res.status(201).json({ group });
    }
    catch (err) {
        next(err);
    }
});
groupsRouter.post('/join', requireAuth, async (req, res, next) => {
    try {
        const parsed = joinGroupSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid group code' });
            return;
        }
        const code = parsed.data.group_code.trim().toUpperCase();
        const supabase = getSupabaseAdmin();
        const { data: group, error } = await supabase
            .from('group_orders')
            .select('*')
            .eq('group_code', code)
            .eq('group_status', 'open')
            .maybeSingle();
        if (error || !group) {
            res.status(404).json({ error: 'No open group found with that code' });
            return;
        }
        await supabase.from('group_members').upsert({
            group_order_id: group.id,
            student_id: req.user.id,
        }, { onConflict: 'group_order_id,student_id' });
        res.json({ group });
    }
    catch (err) {
        next(err);
    }
});
groupsRouter.post('/:id/items', requireAuth, async (req, res, next) => {
    try {
        const parsed = addGroupItemSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid item payload' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data: group } = await supabase
            .from('group_orders')
            .select('id, restaurant_id, group_status')
            .eq('id', req.params.id)
            .single();
        if (!group || group.group_status !== 'open') {
            res.status(400).json({ error: 'Group is not open for adding items' });
            return;
        }
        const { data: menuItem } = await supabase
            .from('menu_items')
            .select('id, price, is_available, restaurant_id')
            .eq('id', parsed.data.menu_item_id)
            .eq('restaurant_id', group.restaurant_id)
            .single();
        if (!menuItem || !menuItem.is_available) {
            res.status(400).json({ error: 'Menu item unavailable for this group restaurant' });
            return;
        }
        // Ensure student is a member
        await supabase.from('group_members').upsert({
            group_order_id: group.id,
            student_id: req.user.id,
        }, { onConflict: 'group_order_id,student_id' });
        const { data: added, error } = await supabase
            .from('group_cart_items')
            .insert({
            group_order_id: group.id,
            student_id: req.user.id,
            menu_item_id: menuItem.id,
            quantity: parsed.data.quantity,
            price_snapshot: Number(menuItem.price),
        })
            .select()
            .single();
        if (error) {
            res.status(500).json({ error: error.message });
            return;
        }
        // Recompute member contribution
        const { data: memberItems } = await supabase
            .from('group_cart_items')
            .select('quantity, price_snapshot')
            .eq('group_order_id', group.id)
            .eq('student_id', req.user.id);
        const contribution = (memberItems ?? []).reduce((sum, row) => sum + Number(row.price_snapshot) * row.quantity, 0);
        await supabase
            .from('group_members')
            .update({ contribution_amount: Number(contribution.toFixed(2)) })
            .eq('group_order_id', group.id)
            .eq('student_id', req.user.id);
        res.status(201).json({ item: added });
    }
    catch (err) {
        next(err);
    }
});
groupsRouter.delete('/:id/members/:studentId', requireAuth, async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data: group } = await supabase
            .from('group_orders')
            .select('id, host_id')
            .eq('id', req.params.id)
            .single();
        if (!group) {
            res.status(404).json({ error: 'Group not found' });
            return;
        }
        if (group.host_id !== req.user.id && req.params.studentId !== req.user.id) {
            res.status(403).json({ error: 'Only host can remove other members' });
            return;
        }
        await supabase
            .from('group_cart_items')
            .delete()
            .eq('group_order_id', group.id)
            .eq('student_id', req.params.studentId);
        await supabase
            .from('group_members')
            .delete()
            .eq('group_order_id', group.id)
            .eq('student_id', req.params.studentId);
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
groupsRouter.post('/:id/checkout', requireAuth, async (req, res, next) => {
    try {
        const parsed = groupCheckoutSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid checkout payload' });
            return;
        }
        const supabase = getSupabaseAdmin();
        const { data: group } = await supabase
            .from('group_orders')
            .select('*, restaurants(id, restaurant_name, approval_status, is_open, upi_id, upi_qr_url)')
            .eq('id', req.params.id)
            .single();
        if (!group) {
            res.status(404).json({ error: 'Group not found' });
            return;
        }
        if (group.host_id !== req.user.id) {
            res.status(403).json({ error: 'Only the group host can finalize group checkout' });
            return;
        }
        if (group.group_status !== 'open') {
            res.status(400).json({ error: 'Group order is already placed or closed' });
            return;
        }
        const { data: cartItems } = await supabase
            .from('group_cart_items')
            .select('*, menu_items(item_name, price, is_available)')
            .eq('group_order_id', group.id);
        if (!cartItems || cartItems.length === 0) {
            res.status(400).json({ error: 'Group cart is empty' });
            return;
        }
        let subtotal = 0;
        for (const item of cartItems) {
            const authoritativePrice = Number(item.menu_items?.price ?? item.price_snapshot);
            subtotal += authoritativePrice * item.quantity;
        }
        subtotal = Number(subtotal.toFixed(2));
        // Tiered group discount matching Campus Crave tiers
        const discountPct = subtotal >= 2000 ? 20 : subtotal >= 1000 ? 15 : subtotal >= 500 ? 10 : 0;
        const discountAmount = Number(((subtotal * discountPct) / 100).toFixed(2));
        const grandTotal = Number((subtotal - discountAmount).toFixed(2));
        const { payment_method, delivery_address } = parsed.data;
        const initialOrderStatus = payment_method === 'COD' ? 'confirmed' : 'awaiting_payment';
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
            order_number: `CC${Math.floor(10000 + Math.random() * 89999)}`,
            student_id: group.host_id,
            restaurant_id: group.restaurant_id,
            group_order_id: group.id,
            order_type: 'group',
            subtotal,
            discount_amount: discountAmount,
            delivery_fee: 0,
            tax_amount: 0,
            grand_total: grandTotal,
            payment_method,
            payment_status: 'pending',
            order_status: initialOrderStatus,
            delivery_address,
        })
            .select()
            .single();
        if (orderError || !order) {
            res.status(500).json({ error: orderError?.message ?? 'Failed to create group order' });
            return;
        }
        await supabase.from('order_items').insert(cartItems.map((item) => {
            const unitPrice = Number(item.menu_items?.price ?? item.price_snapshot);
            return {
                order_id: order.id,
                menu_item_id: item.menu_item_id,
                item_name_snapshot: item.menu_items?.item_name ?? 'Menu item',
                unit_price_snapshot: unitPrice,
                quantity: item.quantity,
                item_total: Number((unitPrice * item.quantity).toFixed(2)),
            };
        }));
        if (group.payment_mode === 'individual') {
            const { data: members } = await supabase
                .from('group_members')
                .select('*')
                .eq('group_order_id', group.id);
            const totalContrib = (members ?? []).reduce((s, m) => s + Number(m.contribution_amount), 0);
            const paymentRows = (members ?? [])
                .filter((m) => Number(m.contribution_amount) > 0)
                .map((m) => {
                const shareRatio = totalContrib > 0 ? Number(m.contribution_amount) / totalContrib : 0;
                return {
                    order_id: order.id,
                    group_member_id: m.id,
                    payer_id: m.student_id,
                    restaurant_id: group.restaurant_id,
                    amount: Number((grandTotal * shareRatio).toFixed(2)),
                    payment_method,
                    payment_status: 'pending',
                };
            });
            if (paymentRows.length > 0) {
                await supabase.from('payments').insert(paymentRows);
            }
        }
        else {
            await supabase.from('payments').insert({
                order_id: order.id,
                payer_id: group.host_id,
                restaurant_id: group.restaurant_id,
                amount: grandTotal,
                payment_method,
                payment_status: 'pending',
            });
        }
        await supabase
            .from('group_orders')
            .update({ group_status: 'placed' })
            .eq('id', group.id);
        await supabase.from('order_status_history').insert({
            order_id: order.id,
            old_status: null,
            new_status: initialOrderStatus,
            changed_by: req.user.id,
            remarks: `Group order (${group.group_code}) checked out (${group.payment_mode} pay)`,
        });
        res.status(201).json({ order, discountPct });
    }
    catch (err) {
        next(err);
    }
});
