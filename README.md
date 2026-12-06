# StarDede — infraestrutura inicial
Projeto Next.js em TypeScript. Não é o marketplace completo.

## Instalação
Node.js 22 ou superior. Execute `npm install`, revise as versões resolvidas e mantenha o package-lock.json no repositório. Copie `.env.example` para `.env.local` e preencha a chave publicável do projeto StarDede (Supabase > Settings > API Keys). Nunca use chaves secretas ou service_role no frontend. Execute `npm run typecheck`, `npm run build` e `npm run dev`. Abra http://localhost:3000 e /api/health.

O endpoint health verifica a resposta esperada de acesso anônimo negado na tabela profiles; não testa login nem permissões de usuários autenticados. A migração inicial já foi aplicada no Supabase remoto. Não executar novamente sem revisar.

## GitHub
Envie os arquivos e a pasta app para a raiz de realimperiodigital/Startdede. Inclua .gitignore e .env.example; nunca envie .env.local. O repositório é público por decisão do proprietário.

## Vercel
Importe o repositório somente em ambiente/plano autorizado para a finalidade comercial. Configure as duas variáveis do exemplo na Vercel, sem colocar segredos no GitHub. Não contratar planos pagos sem autorização.

## Limitações
Pacote inicial não compilado neste ambiente; dependências ainda precisam ser resolvidas e fixadas em lockfile. Cadastro, autenticação, painel, pagamentos e landing page comercial não implementados.
