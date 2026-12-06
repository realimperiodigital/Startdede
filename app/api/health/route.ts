import { createClient } from '@supabase/supabase-js';
export const dynamic='force-dynamic';
export async function GET(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return Response.json({app:'stardede',database:'not_configured'},{status:503});
 try{const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}); const {error}=await client.from('profiles').select('id').limit(0); // anon has no SELECT grant; verify expected access denial without exposing data
 if(error && error.code==='42501')return Response.json({app:'stardede',database:'reachable',anonymous_access:'denied'});
 if(error)return Response.json({app:'stardede',database:'check_failed'},{status:503});
 return Response.json({app:'stardede',database:'reachable',anonymous_access:'unexpected'},{status:503});
 }catch{return Response.json({app:'stardede',database:'unreachable'},{status:503})}
}
