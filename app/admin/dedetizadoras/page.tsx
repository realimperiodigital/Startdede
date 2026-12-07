import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import Link from 'next/link';
import {verifyAdmin} from '../../../lib/admin-auth';
import {updateCompanyStatus} from './actions';
export const dynamic='force-dynamic';
const labels:Record<string,string>={pending:'Pendente',approved:'Aprovada',rejected:'Reprovada',suspended:'Suspensa'};
export default async function Companies({searchParams}:{searchParams:Promise<{q?:string;status?:string;page?:string;result?:string}>}){
 const token=(await cookies()).get('stardede_admin_access')?.value;
 const admin=token?await verifyAdmin(token).catch(()=>null):null;
 if(!admin)redirect('/admin/login');
 const params=await searchParams;
 const q=typeof params.q==='string'?params.q.trim().slice(0,100):'';
 const status=typeof params.status==='string'&&Object.hasOwn(labels,params.status)?params.status:'';
 const page=Math.min(10000,Math.max(1,Math.floor(Number(params.page)||1)));
 let query=admin.client.from('companies').select('id,legal_name,tax_id,status,created_at',{count:'exact'});
 if(status)query=query.eq('status',status);
 if(q){const safe=q.replace(/[^\p{L}\p{N} .-]/gu,'').trim();if(safe)query=query.or('legal_name.ilike.%'+safe+'%,tax_id.ilike.%'+safe.replace(/[ .-]/g,'')+'%');}
 const {data,error,count}=await query.order('created_at',{ascending:false}).order('id').range((page-1)*25,page*25-1);
 const audit=admin.role==='master'?await admin.client.from('company_status_audit').select('company_id,actor_id,previous_status,new_status,changed_at').order('changed_at',{ascending:false}).limit(25):null;
 const messages:Record<string,string>={ok:'Status atualizado.',failed:'Não foi possível atualizar; o cadastro pode ter sido alterado por outro administrador.',denied:'Operação não permitida.',invalid:'Solicitação inválida.'};
 const href=(p:number)=>'/admin/dedetizadoras?'+new URLSearchParams({q,status,page:String(p)}).toString();
 return <main style={{minHeight:'100vh',background:'#eef4f8',color:'#153454',padding:24}}><section style={{background:'white',padding:24,borderRadius:16}}>
 <Link href="/admin">← Painel administrativo</Link><h1>Gestão das dedetizadoras</h1>
 <p>Aprovação cadastral não substitui a conferência documental ou as licenças obrigatórias.</p>
 <form method="get" style={{display:'flex',gap:12,flexWrap:'wrap'}}><input name="q" placeholder="Razão social ou CNPJ" defaultValue={q}/><select name="status" defaultValue={status}><option value="">Todos os status</option>{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button>Pesquisar</button></form>
 {params.result&&messages[params.result]&&<p role="status">{messages[params.result]}</p>}
 {error?<p role="alert">Consulta indisponível.</p>:<><p>{count??0} cadastro(s)</p><div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',textAlign:'left'}}><thead><tr><th>Empresa</th><th>CNPJ</th><th>Status</th><th>Cadastro</th><th>Ações</th></tr></thead><tbody>
 {(data??[]).map(c=><tr key={c.id} style={{borderTop:'1px solid #dce5ec'}}><td>{c.legal_name}</td><td>{c.tax_id}</td><td>{labels[c.status]??c.status}</td><td>{new Date(c.created_at).toLocaleDateString('pt-BR',{timeZone:'America/Fortaleza'})}</td><td>
 {(admin.role==='master'||c.status!=='suspended')&&<form action={updateCompanyStatus} style={{display:'flex',gap:6,flexWrap:'wrap'}}><input type="hidden" name="id" value={c.id}/><input type="hidden" name="previous" value={c.status}/><select name="status" required defaultValue=""><option value="" disabled>Alterar status</option>{Object.entries(labels).filter(([v])=>v!==c.status&&(admin.role==='master'||['approved','rejected'].includes(v))).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button type="submit">Salvar</button></form>}</td></tr>)}
 </tbody></table></div>{!data?.length&&<p>Nenhuma empresa encontrada.</p>}<nav style={{display:'flex',gap:16}}>{page>1&&<Link href={href(page-1)}>Anterior</Link>}{(count??0)>page*25&&<Link href={href(page+1)}>Próxima</Link>}</nav></>}
 </section>{audit&&<section style={{background:'white',padding:24,borderRadius:16,marginTop:20}}><h2>Histórico de alterações</h2>{audit.error?<p>Histórico indisponível.</p>:<><p>Últimas 25 alterações de status</p>{!audit.data?.length&&<p>Nenhuma alteração registrada.</p>}{audit.data?.map((a,i)=><p key={i}>{new Date(a.changed_at).toLocaleString('pt-BR',{timeZone:'America/Fortaleza'})} — Empresa {a.company_id} — {labels[a.previous_status]} → {labels[a.new_status]} — Autor {a.actor_id??'Sistema'}</p>)}</>}</section>}</main>;
}
