'use client';
import {useState, type FormEvent} from 'react';
export default function AdminLogin(){
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [role,setRole]=useState('');
 async function login(e:FormEvent<HTMLFormElement>){
 e.preventDefault();setBusy(true);setError('');
 try{const res=await fetch('/api/admin/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
 const data=await res.json();setPassword('');
 if(!res.ok){setError(data.error||'Acesso não autorizado.');return;}
 setRole(data.role);
 }catch{setError('Não foi possível conectar.');}finally{setBusy(false);}
 }
 return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#eef4f8',padding:24}}>
 <section style={{width:'100%',maxWidth:420,background:'white',padding:36,borderRadius:20,boxShadow:'0 12px 40px #12345618',color:'#153454'}}>
 <h1 style={{fontSize:32,margin:0}}>Star<span style={{color:'#16864b'}}>Dede</span></h1><p>Central administrativa • Acesso restrito</p>
 {role?<><p role="status">Autenticação autorizada: {role==='master'?'Master':'Operacional'}.</p><button onClick={async()=>{try{const r=await fetch('/api/admin/session',{method:'DELETE'});if(r.ok)setRole('');else setError('Não foi possível sair.');}catch{setError('Não foi possível sair.');}}}>Sair</button></>:<form onSubmit={login} style={{display:'grid',gap:14}}>
 <label>E-mail<input style={{display:'block',width:'100%',padding:12,border:'1px solid #becbd7',borderRadius:8}} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
 <label>Senha<input style={{display:'block',width:'100%',padding:12,border:'1px solid #becbd7',borderRadius:8}} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
 <button disabled={busy} style={{padding:14,background:'#17539b',color:'white',border:0,borderRadius:8,fontWeight:700}}>{busy?'Validando...':'Entrar'}</button>
 </form>}{error&&<p role="alert" style={{color:'#b42318'}}>{error}</p>}
 </section></main>;
}
