import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = {title:'StarDede | Ambiente de desenvolvimento',description:'Marketplace de controle de pragas para empresas'};
export default function Layout({children}:{children:ReactNode}) {return <html lang="pt-BR"><body>{children}</body></html>}
