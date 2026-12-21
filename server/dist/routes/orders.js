import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const ordersRouter = Router();
const checkoutSchema = z.object({
    restaurant_id: z.string().uuid(),
    items: z
        .array(z.object({
        menu_item_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
        special_instructions: z.string().max(250).optional(),
    }))
        .min(1),
    payment_method: z.enum(['UPI', 'COD']),
    offer_id: z.string().uuid().optional(),
    delivery_address: z
        .object({
        hostel: z.string().min(1).max(120),
        room: z.string().max(40).optional(),
        notes: z.string().max(200).optional(),
    })
        .default({ hostel: 'RGIPT Campus' }),
});
const statusUpdateSchema = z.object({
    new_status: z.enum([
        'accepted',
        'rejected',
        'preparing',
        'ready_for_pickup',
        'out_for_delivery',
        'delivered',
        'cancelled',
    ]),
    remarks: z.string().max(300).optional(),
});
const ALLOWED_PARTNER_TRANSITIONS = {
    confirmed: ['accepted', 'rejected'],
    accepted: ['preparing', 'cancelled'],
    preparing: ['ready_for_pickup', 'out_for_delivery', 'cancelled'],
    ready_for_pickup: ['delivered', 'out_for_delivery'],
    out_for_delivery: ['delivered'],
};
function generateOrderNumber() {
    const rand = Math.floor(10000 + Math.random() * 89999);
    return `CC${rand}`;
}
ordersRouter.post('/checkout', requireAuth, async (req, res, next) => {
    try {
        const parsed = checkoutSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid checkout payload', details: parsed.error.flatten() });
            return;
        }
        const { restaurant_id, items, payment_method, offer_id, delivery_address } = parsed.data;
        const supabase = getSupabaseAdmin();
        // 1. Validate restaurant is approved and open
        const { data: restaurant, error: restError } = await supabase
            .from('restaurants')
            .select('id, restaurant_name, approval_status, is_open, upi_id, upi_qr_url, commission_rate')
            .eq('id', restaurant_id)
            .single();
        if (restError || !restaurant) {
            res.status(404).json({ error: 'Restaurant not found' });
            return;
        }
        if (restaurant.approval_status !== 'approved') {
            res.status(400).json({ error: 'Restaurant is not approved for ordering' });
            return;
        }
        if (!restaurant.is_open) {
            res.status(400).json({ error: 'Restaurant is currently closed' });
            return;
        }
        if (payment_method === 'UPI' && !restaurant.upi_id && !restaurant.upi_qr_url) {
            res.status(400).json({ error: 'Restaurant has not configured UPI yet; please use COD' });
            return;
        }
        // 2. Fetch authoritative menu prices & availability from DB
        const itemIds = items.map((i) => i.menu_item_id);
        const { data: menuRows, error: menuError } = await supabase
            .from('menu_items')
            .select('id, item_name, price, is_available, restaurant_id')
            .in('id', itemIds)
            .eq('restaurant_id', restaurant_id);
        if (menuError || !menuRows || menuRows.length === 0) {
            res.status(400).json({ error: 'Menu items not found for this restaurant' });
            return;
        }
        const menuMap = new Map(menuRows.map((m) => [m.id, m]));
        let subtotal = 0;
        const orderItemsPayload = [];
        for (const reqItem of items) {
            const dbItem = menuMap.get(reqItem.menu_item_id);
            if (!dbItem) {
                res.status(400).json({ error: `Item ${reqItem.menu_item_id} does not belong to this restaurant` });
                return;
            }
            if (!dbItem.is_available) {
                res.status(400).json({ error: `${dbItem.item_name} is currently unavailable` });
                return;
            }
            const unitPrice = Number(dbItem.price);
            const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
            subtotal += lineTotal;
            orderItemsPayload.push({
                menu_item_id: dbItem.id,
                item_name_snapshot: dbItem.item_name,
                unit_price_snapshot: unitPrice,
                quantity: reqItem.quantity,
                item_total: lineTotal,
                special_instructions: reqItem.special_instructions,
            });
        }
        subtotal = Number(subtotal.toFixed(2));
        // 3. Validate offer if provided
        let discountAmount = 0;
        if (offer_id) {
            const now = new Date();
            const { data: offer } = await supabase
                .from('offers')
                .select('*')
                .eq('id', offer_id)
                .eq('restaurant_id', restaurant_id)
                .eq('is_active', true)
                .maybeSingle();
            if (offer &&
                !offer.applies_to_group_only &&
                new Date(offer.start_date) <= now &&
                new Date(offer.end_date) >= now &&
                subtotal >= Number(offer.minimum_order)) {
                if (offer.discount_type === 'percentage') {
                    discountAmount = (subtotal * Number(offer.discount_value)) / 100;
                    if (offer.maximum_discount !== null) {
                        discountAmount = Math.min(discountAmount, Number(offer.maximum_discount));
                    }
                }
                else {
                    discountAmount = Number(offer.discount_value);
                }
                discountAmount = Number(Math.min(discountAmount, subtotal).toFixed(2));
            }
        }
        const deliveryFee = 0;
        const taxAmount = 0;
        const grandTotal = Number((subtotal - discountAmount + deliveryFee + taxAmount).toFixed(2));
        const initialOrderStatus = payment_method === 'COD' ? 'confirmed' : 'awaiting_payment';
        const initialPaymentStatus = 'pending';
        // 4. Insert order
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
            order_number: generateOrderNumber(),
            student_id: req.user.id,
            restaurant_id,
            order_type: 'individual',
            subtotal,
            discount_amount: discountAmount,
            delivery_fee: deliveryFee,
            tax_amount: taxAmount,
            grand_total: grandTotal,
            payment_method,
            payment_status: initialPaymentStatus,
            order_status: initialOrderStatus,
            delivery_address,
        })
            .select()
            .single();
        if (orderError || !order) {
            res.status(500).json({ error: orderError?.message ?? 'Failed to create order' });
            return;
        }
        // 5. Insert order_items, payment record, and initial status history
        await supabase.from('order_items').insert(orderItemsPayload.map((item) => ({ ...item, order_id: order.id })));
        const { data: payment } = await supabase
            .from('payments')
            .insert({
            order_id: order.id,
            payer_id: req.user.id,
            restaurant_id,
            amount: grandTotal,
            payment_method,
            payment_status: initialPaymentStatus,
        })
            .select()
            .single();
        await supabase.from('order_status_history').insert({
            order_id: order.id,
            old_status: null,
            new_status: initialOrderStatus,
            changed_by: req.user.id,
            remarks: payment_method === 'COD' ? 'COD order confirmed' : 'Awaiting UPI payment',
        });
        res.status(201).json({
            order,
            payment,
            upi: payment_method === 'UPI'
                ? {
                    upi_id: restaurant.upi_id,
                    upi_qr_url: restaurant.upi_qr_url,
                    amount: grandTotal,
                    restaurant_name: restaurant.restaurant_name,
                }
                : null,
        });
    }
    catch (err) {
        next(err);
    }
});
ordersRouter.get('/my', requireAuth, async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from('orders')
            .select('*, restaurants(restaurant_name, upi_id, upi_qr_url), order_items(*), payments(*), order_status_history(*)')
            .eq('student_id', req.user.id)
            .order('created_at', { ascending: false });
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
ordersRouter.get('/partner', requireAuth, requireRole('partner', 'admin'), async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const { data: restaurant } = await supabase
            .from('restaurants')
            .select('id')
            .eq('owner_id', req.user.id)
            .maybeSingle();
        if (!restaurant) {
            res.json({ orders: [] });
            return;
        }
        const { data, error } = await supabase
            .from('orders')
            .select('*, profiles!orders_student_id_fkey(full_name, phone, email), order_items(*), payments(*), order_status_history(*)')
            .eq('restaurant_id', restaurant.id)
            .order('created_at', { ascending: false });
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
ordersRouter.patch('/:id/status', requireAuth, async (req, res, next) => {
    try {
        const parsed = statusUpdateSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid status update', details: parsed.error.flatten() });
            return;
        }
        const { new_status, remarks } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .select('*, restaurants(owner_id, commission_rate)')
            .eq('id', req.params.id)
            .single();
        if (orderError || !order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }
        const role = req.user.role;
        const isOwner = order.restaurants?.owner_id === req.user.id;
        const isStudentOwner = order.student_id === req.user.id;
        // Student cancellation rule: free before restaurant accepts
        if (role === 'student') {
            if (!isStudentOwner || new_status !== 'cancelled') {
                res.status(403).json({ error: 'Students can only cancel their own orders' });
                return;
            }
            if (!['awaiting_payment', 'payment_submitted', 'confirmed'].includes(order.order_status)) {
                res.status(400).json({ error: 'Order can no longer be cancelled after restaurant acceptance; contact admin' });
                return;
            }
        }
        else if (role === 'partner') {
            if (!isOwner) {
                res.status(403).json({ error: 'Not your restaurant order' });
                return;
            }
            const allowed = ALLOWED_PARTNER_TRANSITIONS[order.order_status] ?? [];
            if (!allowed.includes(new_status)) {
                res.status(400).json({
                    error: `Cannot transition order from ${order.order_status} to ${new_status}`,
                });
                return;
            }
        }
        // Admin can perform any valid status transition
        const { data: updated, error: updateError } = await supabase
            .from('orders')
            .update({
            order_status: new_status,
            ...(new_status === 'delivered' && order.payment_method === 'COD'
                ? { payment_status: 'verified' }
                : {}),
        })
            .eq('id', order.id)
            .select()
            .single();
        if (updateError) {
            res.status(500).json({ error: updateError.message });
            return;
        }
        await supabase.from('order_status_history').insert({
            order_id: order.id,
            old_status: order.order_status,
            new_status,
            changed_by: req.user.id,
            remarks: remarks ?? `Status updated to ${new_status}`,
        });
        // Mark COD payment verified on delivery and record 10% commission in commission_ledger
        if (new_status === 'delivered') {
            if (order.payment_method === 'COD') {
                await supabase
                    .from('payments')
                    .update({
                    payment_status: 'verified',
                    verified_by: req.user.id,
                    verified_at: new Date().toISOString(),
                })
                    .eq('order_id', order.id);
            }
            const rate = Number(order.restaurants?.commission_rate ?? 10);
            const base = Math.max(0, Number(order.subtotal) - Number(order.discount_amount));
            const commissionAmount = Number(((base * rate) / 100).toFixed(2));
            await supabase.from('commission_ledger').upsert({
                order_id: order.id,
                restaurant_id: order.restaurant_id,
                commission_rate: rate,
                commission_base: base,
                commission_amount: commissionAmount,
                status: 'pending',
            }, { onConflict: 'order_id' });
        }
        res.json({ order: updated });
    }
    catch (err) {
        next(err);
    }
});
