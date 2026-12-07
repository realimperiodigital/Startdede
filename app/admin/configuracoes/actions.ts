'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {verifyAdmin} from '../../../lib/admin-auth';
function hundredths(value:FormDataEntryValue|null,max:number){if(typeof value!=='string'||!/^\d{1,8}([.,]\d{1,2})?$/.test(value.trim()))return null;const n=Math.round(Number(value.replace(',','.'))*100);return Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;}
export async function saveSettings(form:FormData){
 const token=(await cookies()).get('stardede_admin_access')?.value;
 const admin=token?await verifyAdmin(token).catch(()=>null):null;
 if(!admin)redirect('/admin/login');
 if(admin.role!=='master')redirect('/admin');
 const base='/admin/configuracoes';
 const partner=hundredths(form.get('partner'),2147483647),customer=hundredths(form.get('customer'),2147483647),quarterly=hundredths(form.get('quarterly'),2147483647),commission=hundredths(form.get('commission'),10000);
 const enabled=form.get('enabled')==='on';
 if(partner===null||customer===null||quarterly===null||commission===null||(enabled&&quarterly===0))redirect(base+'?result=invalid');
 if((enabled||partner>0||customer>0||commission>0)&&form.get('confirm')!=='on')redirect(base+'?result=confirm');
 const {data,error}=await admin.client.from('platform_settings').update({partner_registration_fee_cents:partner,customer_registration_fee_cents:customer,quarterly_billing_enabled:enabled,quarterly_fee_cents:quarterly,commission_bps:commission===0?null:commission}).eq('id',true).select('id').maybeSingle();
 if(error||!data)redirect(base+'?result=failed');
 revalidatePath(base);revalidatePath('/admin');redirect(base+'?result=ok');
}
