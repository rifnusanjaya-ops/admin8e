import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const auth = req.headers.get('Authorization');
  if (!auth) return new Response('Unauthorized', { status: 401 });
  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const caller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await caller.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });
  const admin = createClient(url, service);
  const { data: profile } = await admin.from('profiles').select('*').eq('id', user.id).single();
  if (profile?.role !== 'admin') return new Response('Forbidden', { status: 403 });
  const body = await req.json();
  const username = String(body.username || '').trim().toLowerCase();
  const full_name = String(body.full_name || '').trim();
  const password = String(body.password || '');
  const role = String(body.role || '');
  const class_name = role === 'teacher' ? String(body.class_name || '') : null;
  if (!/^[a-z0-9._-]{3,32}$/.test(username) || full_name.length < 2 || password.length < 8 || !['admin','teacher','treasurer'].includes(role)) {
    return Response.json({ error: 'Periksa username, nama, password minimal 8 karakter, dan peran.' }, { status: 400 });
  }
  if (role === 'admin' && !profile.is_super_admin) return Response.json({ error: 'Hanya Super Admin yang dapat membuat akun Admin.' }, { status: 403 });
  if (role === 'teacher' && !['7A','7B','7C','8A','8B','8C','8D','8E','9A','9B','9C','9D'].includes(class_name || '')) return Response.json({ error: 'Kelas tidak valid.' }, { status: 400 });
  const email = `${username}@akun.smp2mijen.sch.id`;
  const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  const { error: profileError } = await admin.from('profiles').insert({ id: created.user.id, school_id: profile.school_id, full_name, role, class_name, username, is_super_admin: false });
  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return Response.json({ error: profileError.message }, { status: 400 });
  }
  return Response.json({ id: created.user.id, username, role, class_name });
});
