import { createClient } from '@supabase/supabase-js';
export type AdminRole = 'master' | 'operational';
export function adminClient() {
 const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if (!url || !key) throw new Error('Configuração indisponível.');
 return createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
export async function verifyAdmin(token: string) {
 const client = adminClient();
 const {data:{user},error} = await client.auth.getUser(token);
 if(error || !user) return null;
 const scoped = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{global:{headers:{Authorization:'Bearer '+token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {data,error:roleError} = await scoped.from('admin_roles').select('role').eq('user_id',user.id).maybeSingle();
 if(roleError || !data || (data.role !== 'master' && data.role !== 'operational')) return null;
 return {user,role:data.role as AdminRole,client:scoped};
}
