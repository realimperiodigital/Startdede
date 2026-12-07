'use client';
import {useState} from 'react';
export default function AdminLogout(){
 const [error,setError]=useState('');
 return <div><button onClick={async()=>{try{const res=await fetch('/api/admin/session',{method:'DELETE'});if(res.ok)window.location.replace('/admin/login');else setError('Não foi possível sair.');}catch{setError('Não foi possível sair.');}}}>Sair</button>{error&&<p role="alert">{error}</p>}</div>;
}
