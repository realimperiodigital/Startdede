import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = {title:'StarDede | Controle de pragas para empresas',description:'Conectamos estabelecimentos comerciais a empresas especializadas em controle de pragas. Solicite orçamentos ou manifeste interesse em ser parceiro.'};
export default function Layout({children}:{children:ReactNode}) {return <html lang="pt-BR"><body>{children}</body></html>}
