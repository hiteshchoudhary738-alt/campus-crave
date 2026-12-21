-- Campus Crave: Initial Seed Data (RGIPT Campus)

INSERT INTO colleges (id, college_name, short_code, address, city, is_active)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Rajiv Gandhi Institute of Petroleum Technology (RGIPT)',
  'RGIPT',
  'Mubarakpur Mukhetia More, Bahadurpur, Post Harbanshganj',
  'Jais, Amethi',
  true
)
ON CONFLICT (short_code) DO NOTHING;

-- Note: To promote a user to admin after they sign up via Supabase Auth, run:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@rgipt.ac.in';
