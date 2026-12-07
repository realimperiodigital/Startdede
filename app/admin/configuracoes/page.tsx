import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import Link from 'next/link';
import {verifyAdmin} from '../../../lib/admin-auth';
import {saveSettings} from './actions';
export const dynamic='force-dynamic';
export default async function CommercialSettings({searchParams}:{searchParams:Promise<{result?:string}>}){
 const token=(await cookies()).get('stardede_admin_access')?.value;
 const admin=token?await verifyAdmin(token).catch(()=>null):null;
 if(!admin)redirect('/admin/login');
 if(admin.role!=='master')redirect('/admin');
 const {data:s,error}=await admin.client.from('platform_settings').select('partner_registration_fee_cents,customer_registration_fee_cents,quarterly_billing_enabled,quarterly_fee_cents,commission_bps').eq('id',true).maybeSingle();
 const params=await searchParams;
 const messages:Record<string,string>={ok:'Configurações salvas.',invalid:'Confira os valores informados.',confirm:'Confirme expressamente a configuração comercial paga.',failed:'Não foi possível salvar.'};
 return <main style={{minHeight:'100vh',background:'#eef4f8',color:'#153454',padding:24}}><section style={{maxWidth:850,margin:'auto',background:'white',padding:24,borderRadius:16}}>
 <Link href="/admin">← Painel Master</Link><h1>Configurações comerciais</h1><p>Valores em reais. Estas preferências não emitem cobranças nem processam pagamentos.</p>
 {params.result&&messages[params.result]&&<p role="status">{messages[params.result]}</p>}
 {error||!s?<p role="alert">Configurações indisponíveis.</p>:<form action={saveSettings} style={{display:'grid',gap:20}}>
 <label>Taxa de cadastro da dedetizadora (R$)<input style={{display:'block'}} name="partner" type="number" step="0.01" min="0" max="21474836.47" required defaultValue={(s.partner_registration_fee_cents/100).toFixed(2)}/></label>
 <label>Taxa de cadastro do cliente (R$)<input style={{display:'block'}} name="customer" type="number" step="0.01" min="0" max="21474836.47" required defaultValue={(s.customer_registration_fee_cents/100).toFixed(2)}/></label>
 <label><input type="checkbox" name="enabled" defaultChecked={s.quarterly_billing_enabled}/> Habilitar política de cobrança trimestral das dedetizadoras</label>
 <label>Valor trimestral (R$)<input style={{display:'block'}} name="quarterly" type="number" step="0.01" min="0" max="21474836.47" required defaultValue={(s.quarterly_fee_cents/100).toFixed(2)}/></label>
 <label>Comissão sobre serviços (%)<input style={{display:'block'}} name="commission" type="number" step="0.01" min="0" max="100" required defaultValue={((s.commission_bps??0)/100).toFixed(2)}/></label>
 <label><input type="checkbox" name="confirm"/> Confirmo a configuração de valores pagos, caso habilitados.</label>
 <button style={{background:'#17539b',color:'white',padding:14,border:0,borderRadius:8}}>Salvar configurações</button>
 </form>}</section></main>;
}
