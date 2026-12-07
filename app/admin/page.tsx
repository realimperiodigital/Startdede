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
 return <main style={{minHeight:'100vh',background:'#eef4f8',color:'#153454',padding:24}}>
 <header style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',background:'white',padding:24,borderRadius:16}}>
 <div><h1>Star<span style={{color:'#16864b'}}>Dede</span> | Painel {admin.role==='master'?'Master':'Operacional'}</h1><p>Acesso administrativo autorizado</p></div><AdminLogout/>
 </header><section style={{background:'white',marginTop:24,padding:24,borderRadius:16}}><h2>Central administrativa</h2><p>Indicadores e módulos serão integrados nas próximas etapas.</p></section>
 </main>;
}
