import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../lib/supabase.js';
import { requireAuth } from '../middleware/auth.js';
export const authRouter = Router();
const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    full_name: z.string().min(2).max(100),
    phone: z.string().min(8).max(20).optional(),
    role: z.enum(['student', 'partner']).default('student'),
    college_id: z.string().uuid().optional(),
    hostel_name: z.string().max(100).optional(),
    roll_number: z.string().max(50).optional(),
    course: z.string().max(100).optional(),
});
const updateProfileSchema = z.object({
    full_name: z.string().min(2).max(100).optional(),
    phone: z.string().min(8).max(20).optional(),
    hostel_name: z.string().max(100).optional(),
    roll_number: z.string().max(50).optional(),
    course: z.string().max(100).optional(),
    college_id: z.string().uuid().optional(),
});
authRouter.post('/register', async (req, res, next) => {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const { email, password, full_name, phone, role, college_id, hostel_name, roll_number, course } = parsed.data;
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                full_name,
                phone,
                role,
            },
        });
        if (error || !data.user) {
            res.status(400).json({ error: error?.message ?? 'Failed to register user' });
            return;
        }
        // Ensure profile exists even if trigger is delayed
        await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            full_name,
            phone: phone ?? null,
            role,
        });
        if (role === 'student') {
            await supabase.from('student_profiles').upsert({
                user_id: data.user.id,
                college_id: college_id ?? '11111111-1111-1111-1111-111111111111',
                hostel_name: hostel_name ?? null,
                roll_number: roll_number ?? null,
                course: course ?? null,
            });
        }
        res.status(201).json({
            user: {
                id: data.user.id,
                email,
                full_name,
                role,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
authRouter.get('/me', requireAuth, async (req, res, next) => {
    try {
        const supabase = getSupabaseAdmin();
        const userId = req.user.id;
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        let studentProfile = null;
        if (req.user.role === 'student') {
            const { data } = await supabase
                .from('student_profiles')
                .select('*, colleges(*)')
                .eq('user_id', userId)
                .maybeSingle();
            studentProfile = data;
        }
        let restaurant = null;
        if (req.user.role === 'partner') {
            const { data } = await supabase
                .from('restaurants')
                .select('*')
                .eq('owner_id', userId)
                .maybeSingle();
            restaurant = data;
        }
        res.json({ profile, studentProfile, restaurant });
    }
    catch (err) {
        next(err);
    }
});
authRouter.patch('/profile', requireAuth, async (req, res, next) => {
    try {
        const parsed = updateProfileSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
            return;
        }
        const supabase = getSupabaseAdmin();
        const userId = req.user.id;
        const { full_name, phone, hostel_name, roll_number, course, college_id } = parsed.data;
        if (full_name !== undefined || phone !== undefined) {
            await supabase
                .from('profiles')
                .update({
                ...(full_name !== undefined ? { full_name } : {}),
                ...(phone !== undefined ? { phone } : {}),
            })
                .eq('id', userId);
        }
        if (req.user.role === 'student' &&
            (hostel_name !== undefined || roll_number !== undefined || course !== undefined || college_id !== undefined)) {
            await supabase.from('student_profiles').upsert({
                user_id: userId,
                ...(college_id !== undefined ? { college_id } : {}),
                ...(hostel_name !== undefined ? { hostel_name } : {}),
                ...(roll_number !== undefined ? { roll_number } : {}),
                ...(course !== undefined ? { course } : {}),
            });
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
