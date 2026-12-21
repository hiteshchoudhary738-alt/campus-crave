import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
export const paymentsRouter = Router();
const submitPaymentSchema = z.object({
    payment_id: z.string().uuid(),
    utr_number: z.string().min(6).max(64),
    transaction_reference: z.string().max(100).optional(),
});
const verifyPaymentSchema = z.object({
    payment_id: z.string().uuid(),
    approved: z.boolean(),
    remarks: z.string().max(250).optional(),
});
const refundPaymentSchema = z.object({
    payment_id: z.string().uuid(),
    remarks: z.string().max(250).optional(),
});
// Student submits UTR after paying directly to restaurant UPI
paymentsRouter.post('/submit', requireAuth, async (req, res, next) => {
    try {
        const parsed = submitPaymentSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid UTR submission', details: parsed.error.flatten() });
            return;
        }
        const { payment_id, utr_number, transaction_reference } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data: payment, error: payError } = await supabase
            .from('payments')
            .select('*, orders(id, order_status)')
            .eq('id', payment_id)
            .single();
        if (payError || !payment) {
            res.status(404).json({ error: 'Payment record not found' });
            return;
        }
        if (payment.payer_id !== req.user.id) {
            res.status(403).json({ error: 'Not your payment record' });
            return;
        }
        if (payment.payment_status === 'verified') {
            res.status(400).json({ error: 'Payment is already verified' });
            return;
        }
        const { data: updatedPayment, error: updateError } = await supabase
            .from('payments')
            .update({
            utr_number: utr_number.trim(),
            transaction_reference: transaction_reference?.trim() ?? utr_number.trim(),
            payment_status: 'submitted',
        })
            .eq('id', payment_id)
            .select()
            .single();
        if (updateError) {
            res.status(500).json({ error: updateError.message });
            return;
        }
        // Move individual order to payment_submitted (still NOT confirmed until verified)
        if (payment.order_id && !payment.group_member_id) {
            await supabase
                .from('orders')
                .update({ payment_status: 'submitted', order_status: 'payment_submitted' })
                .eq('id', payment.order_id);
            await supabase.from('order_status_history').insert({
                order_id: payment.order_id,
                old_status: payment.orders?.order_status ?? 'awaiting_payment',
                new_status: 'payment_submitted',
                changed_by: req.user.id,
                remarks: `UTR submitted: ${utr_number.trim()}`,
            });
        }
        if (payment.group_member_id) {
            await supabase
                .from('group_members')
                .update({ payment_status: 'submitted' })
                .eq('id', payment.group_member_id);
        }
        res.json({ payment: updatedPayment });
    }
    catch (err) {
        next(err);
    }
});
// Partner or Admin verifies (or rejects) submitted UPI payment
paymentsRouter.post('/verify', requireAuth, requireRole('partner', 'admin'), async (req, res, next) => {
    try {
        const parsed = verifyPaymentSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid verification payload', details: parsed.error.flatten() });
            return;
        }
        const { payment_id, approved, remarks } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data: payment, error: payError } = await supabase
            .from('payments')
            .select('*, restaurants(owner_id)')
            .eq('id', payment_id)
            .single();
        if (payError || !payment) {
            res.status(404).json({ error: 'Payment not found' });
            return;
        }
        if (req.user.role === 'partner' && payment.restaurants?.owner_id !== req.user.id) {
            res.status(403).json({ error: 'Not your restaurant payment' });
            return;
        }
        const newPaymentStatus = approved ? 'verified' : 'failed';
        const { data: updatedPayment, error: updateError } = await supabase
            .from('payments')
            .update({
            payment_status: newPaymentStatus,
            verified_by: req.user.id,
            verified_at: new Date().toISOString(),
        })
            .eq('id', payment_id)
            .select()
            .single();
        if (updateError) {
            res.status(500).json({ error: updateError.message });
            return;
        }
        if (payment.group_member_id) {
            await supabase
                .from('group_members')
                .update({ payment_status: newPaymentStatus })
                .eq('id', payment.group_member_id);
        }
        // Check if all payments for this order are verified
        const { data: allOrderPayments } = await supabase
            .from('payments')
            .select('payment_status')
            .eq('order_id', payment.order_id);
        const allVerified = (allOrderPayments ?? []).length > 0 &&
            (allOrderPayments ?? []).every((p) => p.payment_status === 'verified');
        if (approved && allVerified) {
            await supabase
                .from('orders')
                .update({ payment_status: 'verified', order_status: 'confirmed' })
                .eq('id', payment.order_id);
            await supabase.from('order_status_history').insert({
                order_id: payment.order_id,
                old_status: 'payment_submitted',
                new_status: 'confirmed',
                changed_by: req.user.id,
                remarks: remarks ?? 'Payment verified; order confirmed',
            });
        }
        else if (!approved) {
            await supabase
                .from('orders')
                .update({ payment_status: 'failed' })
                .eq('id', payment.order_id);
            await supabase.from('order_status_history').insert({
                order_id: payment.order_id,
                old_status: 'payment_submitted',
                new_status: 'awaiting_payment',
                changed_by: req.user.id,
                remarks: remarks ?? 'Payment verification failed; please retry UTR',
            });
        }
        res.json({ payment: updatedPayment });
    }
    catch (err) {
        next(err);
    }
});
// Admin-managed refund workflow
paymentsRouter.post('/refund', requireAuth, requireRole('admin'), async (req, res, next) => {
    try {
        const parsed = refundPaymentSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid refund payload' });
            return;
        }
        const { payment_id, remarks } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data: payment, error: payError } = await supabase
            .from('payments')
            .update({
            payment_status: 'refunded',
            verified_by: req.user.id,
            verified_at: new Date().toISOString(),
        })
            .eq('id', payment_id)
            .select()
            .single();
        if (payError || !payment) {
            res.status(404).json({ error: 'Payment not found' });
            return;
        }
        await supabase
            .from('orders')
            .update({ payment_status: 'refunded', order_status: 'cancelled' })
            .eq('id', payment.order_id);
        await supabase.from('order_status_history').insert({
            order_id: payment.order_id,
            old_status: null,
            new_status: 'cancelled',
            changed_by: req.user.id,
            remarks: remarks ?? 'Refund processed by admin',
        });
        res.json({ payment });
    }
    catch (err) {
        next(err);
    }
});
