import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {verifyAdmin} from '../../lib/admin-auth';
import AdminLogout from './logout';
export const dynamic='force-dynamic';
export default async function AdminPage(){
 const token=(await cookies()).get('stardede_admin_access')?.value;
 if(!token)redirect('/admin/login');
 const admin=await verifyAdmin(token).catch(()=>null);
 if(!admin)redirect('/admin/login');
 const db=admin.client;
 const statuses=['approved','pending','rejected','suspended'] as const;
 const results=await Promise.all([db.from('companies').select('id',{count:'exact',head:true}),...statuses.map(status=>db.from('companies').select('id',{count:'exact',head:true}).eq('status',status))]);
 const labels=['Dedetizadoras cadastradas','Empresas aprovadas','Cadastros pendentes','Empresas reprovadas','Empresas suspensas'];
 const metrics=labels.map((label,i)=>({label,value:results[i].error?null:results[i].count}));
 const pending=['Clientes cadastrados','Orçamentos solicitados','Serviços concluídos','Cidades atendidas',...(admin.role==='master'?['Receita da plataforma']:[])];
 return <main style={{minHeight:'100vh',background:'#eef4f8',color:'#153454',padding:24}}>
 <header style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',background:'white',padding:24,borderRadius:16}}>
 <div><h1>Star<span style={{color:'#16864b'}}>Dede</span> | Painel {admin.role==='master'?'Master':'Operacional'}</h1><p>Acesso administrativo autorizado</p></div><AdminLogout/>
 </header><section style={{background:'white',marginTop:24,padding:24,borderRadius:16}}><h2>Central administrativa</h2>{admin.role==="master"&&<a href="/admin/configuracoes" style={{display:"inline-block",background:"#16864b",color:"white",padding:12,borderRadius:8,marginRight:12}}>Configurações comerciais</a>}<a href="/admin/dedetizadoras" style={{display:"inline-block",background:"#17539b",color:"white",padding:12,borderRadius:8}}>Gerenciar dedetizadoras</a><p>Indicadores consultados diretamente no Supabase a cada acesso.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:16}}>
 {metrics.map(m=><article key={m.label} style={{border:'1px solid #dce5ec',borderRadius:12,padding:20}}><p>{m.label}</p><strong style={{fontSize:32,color:'#17539b'}}>{m.value===null?'—':m.value.toLocaleString('pt-BR')}</strong><p>{m.value===null?'Consulta indisponível':'Dados do banco'}</p></article>)}
 {pending.map(label=><article key={label} style={{border:'1px solid #dce5ec',borderRadius:12,padding:20}}><p>{label}</p><strong style={{fontSize:32}}>—</strong><p>Módulo ainda não integrado</p></article>)}
 </div>
 <p>Atualizado em {new Date().toLocaleString('pt-BR',{timeZone:'America/Fortaleza'})} (horário de Fortaleza).</p></section>
 </main>;
}
