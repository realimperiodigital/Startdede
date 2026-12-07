'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {verifyAdmin} from '../../../lib/admin-auth';
export async function updateCompanyStatus(form:FormData){
 const token=(await cookies()).get('stardede_admin_access')?.value;
 const admin=token?await verifyAdmin(token).catch(()=>null):null;
 if(!admin)redirect('/admin/login');
 const id=String(form.get('id')||''), previous=String(form.get('previous')||''), status=String(form.get('status')||'');
 const valid=['pending','approved','rejected','suspended'];
 const base='/admin/dedetizadoras';
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!valid.includes(previous)||!valid.includes(status)||previous===status)redirect(base+'?result=invalid');
 if(admin.role!=='master'&&(previous==='suspended'||!['approved','rejected'].includes(status)))redirect(base+'?result=denied');
 const {data,error}=await admin.client.from('companies').update({status}).eq('id',id).eq('status',previous).select('id').maybeSingle();
 if(error||!data)redirect(base+'?result=failed');
 revalidatePath('/admin');revalidatePath(base);
 redirect(base+'?result=ok');
}
