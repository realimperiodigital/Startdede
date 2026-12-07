import { NextRequest, NextResponse } from 'next/server';
import { adminClient, verifyAdmin } from '../../../../lib/admin-auth';
export const dynamic = 'force-dynamic';
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
const cookie='stardede_admin_access';
function clear(res:NextResponse){res.cookies.set(cookie,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return res;}
function sameOrigin(req:NextRequest){const origin=req.headers.get('origin');return origin===req.nextUrl.origin;}
export async function POST(req:NextRequest){
 if(!sameOrigin(req))return reply({error:'Origem inválida.'},403);
 try{
 const body=await req.json();
 if(typeof body.identifier!=='string'||typeof body.password!=='string'||body.identifier.length>254||body.password.length>1024)return reply({error:'Credenciais inválidas.'},400);
 const client=adminClient();
 const id=body.identifier.trim();
 const digits=id.replace(/\D/g,'');
 let credentials: {email:string,password:string}|{phone:string,password:string};
 if(id.includes('@')) credentials={email:id.toLowerCase(),password:body.password};
 else if(/^\+?[\d\s().-]+$/.test(id)&&digits.length>=10&&digits.length<=15) credentials={phone:id.startsWith('+')?'+'+digits:digits.length<=11?'+55'+digits:'+'+digits,password:body.password};
 else if(/^SD-[A-Z0-9]{4,24}$/i.test(id)) credentials={email:id.toLowerCase()+'@admin.stardede.invalid',password:body.password};
 else return reply({error:'Acesso não autorizado.'},401);
 const {data,error}=await client.auth.signInWithPassword(credentials);
 if(error||!data.session)return reply({error:'Acesso não autorizado.'},401);
 const verified=await verifyAdmin(data.session.access_token);
 if(!verified){await client.auth.signOut({scope:'local'});return clear(reply({error:'Acesso não autorizado.'},403));}
 const res=reply({role:verified.role});
 res.cookies.set(cookie,data.session.access_token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:Math.min(data.session.expires_in,3600)});
 return res;
 }catch{return reply({error:'Serviço indisponível.'},503);}
}
export async function GET(req:NextRequest){
 try{const token=req.cookies.get(cookie)?.value;if(!token)return reply({error:'Não autenticado.'},401);
 const verified=await verifyAdmin(token);
 if(!verified)return clear(reply({error:'Acesso não autorizado.'},403));
 return reply({role:verified.role,email:verified.user.email});
 }catch{return reply({error:'Serviço indisponível.'},503);}
}
export async function DELETE(req:NextRequest){
 if(!sameOrigin(req))return reply({error:'Origem inválida.'},403);
 return clear(reply({ok:true}));
}
