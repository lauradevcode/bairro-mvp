# Bairro.IA

Protótipo navegável de atendimento e agenda para barbearias, salões e estética. Uma aplicação estática reúne página de vendas, experiência do consumidor, painel do estabelecimento e administração do SaaS.

## Abrir no VS Code

Com Git e Node.js 22.9+ ou 24 instalados, execute no terminal:

```sh
git clone https://github.com/lauradevcode/bairro-mvp.git
cd bairro-mvp
npm ci
npm run dev
```

Abra a pasta bairro-mvp no VS Code e visite http://localhost:3000. Se baixou o ZIP, extraia e abra a pasta que contém package.json. Execute apenas os dois comandos npm. Use HTTP local ou HTTPS para o service worker. O comando npm test verifica a sintaxe dos scripts.

## Testar a jornada

1. Em #reserva, escolha o serviço e avance pelas duas visões sincronizadas. A cena é ilustrativa. Para testar a agenda local, abra o painel demo e selecione Mais → Minha vitrine. Escolha um serviço, um horário e confirme. Volte ao Início e confira a reserva.
2. Em Entrar, use a conta da loja criada no Supabase. O código antigo de demonstração foi removido. A agenda autenticada utiliza operacao_loja no Supabase.
3. Em Planos, cadastre uma conta com um e-mail que você controla e confirme o cadastro. O plano não gera cobrança. O painel financeiro continua demonstrativo e separado.
4. Em /admin, entre com a sua conta Supabase autorizada, abra Financeiro, procure a empresa e registre o pagamento. Confira a receita e o histórico. Para testar novamente do zero, use outro perfil de navegador ou limpe os dados locais desta origem.

## Vercel

Importe lauradevcode/bairro-mvp, branch main. Selecione Other, mantenha a raiz do repositório e deixe o comando de build vazio. A pasta de saída public está definida em vercel.json. O site público funciona sem as variáveis abaixo. O painel interno permanece bloqueado até a configuração.

## Acesso dos três sócios

1. Use apenas o projeto bairro-mvp (wgkeclkhmvgfdoyvyole) da integração Vercel Marketplace. No Supabase Auth, habilite e-mail/senha, confirmação por e-mail e criação de contas de comerciantes. Em URL Configuration, configure Site URL com o domínio HTTPS da implantação. Em Email Templates → Reset Password, inclua o código {{ .Token }} no corpo do e-mail. Digite esse código na tela de recuperação. Crie os três usuários dos sócios em Authentication → Users com e-mails confirmados, sem compartilhar senhas.
2. Copie de um a três UUIDs distintos de Users na ordem dos sócios. O primeiro corresponde a Sócio 1 e assim por diante. Mantenha essa ordem para preservar a atribuição dos registros locais.
3. Em Vercel → Settings → Environment Variables, configure os três valores no ambiente Production. Para desenvolvimento local use .env.local na raiz, fora do Git.

```dotenv
SUPABASE_URL=https://wgkeclkhmvgfdoyvyole.supabase.co
SUPABASE_PUBLISHABLE_KEY=CHAVE_PUBLICAVEL_DO_PROJETO
BAIRRO_PARTNER_IDS=UUID_1,UUID_2,UUID_3
```

A integração pode fornecer SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY automaticamente. As variantes NEXT_PUBLIC_ também são aceitas. Se SUPABASE_SECRET_KEY estiver presente, o servidor consulta adicionalmente o estado da conta no Auth Admin após validar a identidade e o ID. Nunca use prefixo público na chave secreta. Rotacione chaves expostas e atualize a integração antes de usar contas reais.

4. Faça um novo deploy. Abra /admin diretamente pelo domínio. Confira a identidade de cada sócio, o botão Sair e a recusa de uma conta fora da lista. Não use service_role, senha do banco ou senhas pessoais nas variáveis. A API verifica o usuário via Supabase Auth, limita a sessão a até uma hora e entrega o código do painel apenas para IDs autorizados. A tela revalida a sessão periodicamente. A remoção de um ID exige atualizar as variáveis e refazer o deploy. Revogue também o acesso no Supabase.
5. npm test executa testes locais com respostas simuladas. Não substitui um teste com o projeto real.

## Migração da loja
Na integração Supabase da Vercel, abra o SQL Editor de wgkeclkhmvgfdoyvyole e execute o conteúdo completo de [001_bairro.sql](supabase/migrations/001_bairro.sql). Publicar no GitHub não executa o SQL. A migração inclui contas anteriores, não define permissões administrativas e não apaga dados. O resultado exibe as contagens de perfis, empresas e operações. Só há empresa para usuários com os metadados business e owner. A agenda, serviços, clientes e conversas da loja ficam em dados (JSONB) com controle de versão. O JWT da loja e as políticas RLS restringem cada registro ao titular. Se duas abas gravarem versões incompatíveis, a mais antiga não sobrescreve a nova. Teste com dados fictícios e recarregue para conferir.

## Organização

- public/index.html e estilos — estrutura responsiva
- public/landing.js — página de vendas, demonstrações e calculadora
- public/site.js — navegação, empresas, contratos e painel dos sócios
- public/app.js — agenda, onboarding, vitrine e simulações de conversa
- public/sw.js e manifest.webmanifest — PWA. Ao adicionar arquivos, atualize a lista de cache e a versão no service worker.

## Limites da demonstração

A autenticação Supabase protege a entrada dos sócios. O login de comerciante usa Supabase Auth. Os dados fictícios do painel permanecem acessíveis e editáveis no armazenamento local. Não informe dados pessoais reais, senhas ou chaves. A demonstração e o financeiro fictício continuam locais. Não há cobrança, IA generativa nem mensagens reais de WhatsApp. Os planos e indicadores são exemplos. A calculadora estima receita bruta hipotética. Antes de atender clientes reais, implemente autenticação, permissões por empresa, banco de dados, validação no servidor e integrações oficiais.

## Recursos visuais

Manrope e Lucide têm licenças em public/manrope.txt e public/lucide.txt. Fotos de demonstração do Unsplash (photo-1503951914875-452162b0f3f1, photo-1585747860715-2ba37e788b70, photo-1560066984-138dadb4c035) e avatares de randomuser.me. Substitua por materiais autorizados das lojas antes de uso comercial.

Fotos da página de vendas no Unsplash — [atendimento](https://images.unsplash.com/photo-1556742049-0cfed4f6a45d) e [estética](https://images.unsplash.com/photo-1570172619644-dfd03ed5d881).

## Preparar a operação comercial

- A apresentação comercial está em public/apresentacao.pdf. Atualize os links ao migrar o domínio. Nunca publique o planejamento financeiro dos sócios nesta pasta ou no repositório público.
- Adicione um domínio registrado pela empresa em Vercel → Domains, aplique os registros DNS indicados e confirme o HTTPS. Antes do redirecionamento, ajuste os endereços de autenticação do Supabase e teste login, recuperação e instalação do PWA na nova origem. Dados locais de demonstração ficam na origem anterior.
- O piloto mostra fluxos fictícios. Para ativar atendimento real, vincule a conta oficial da Meta de cada loja e valide assinatura e duplicidade de cada evento recebido. Mantenha tokens apenas no servidor. Use o modelo de IA para interpretar a conversa e deixe o servidor validar estabelecimento, agenda, duração, disponibilidade e identidade do dono antes de qualquer alteração.
- Para lembretes e retornos reais, registre autorização e saída por finalidade. Use modelos aprovados quando exigidos e respeite o fuso da loja. Revalide cancelamentos, mudanças de horário, contatos recusados e novas reservas imediatamente antes de cada envio. Convites de retorno devem partir de serviços concluídos. A demonstração não agenda disparos.
