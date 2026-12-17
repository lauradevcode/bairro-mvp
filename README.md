# Bairro

Protótipo navegável de atendimento e agenda para barbearias, salões e estética. Uma aplicação estática reúne página de vendas, experiência do consumidor, painel do estabelecimento e administração do SaaS.

## Abrir no VS Code

Com Git e Node.js 22 ou 24 instalados, execute no terminal:

```sh
git clone https://github.com/lauradevcode/bairro-mvp.git
cd bairro-mvp
npm ci
npm run dev
```

Abra a pasta bairro-mvp no VS Code e visite http://localhost:3000. Se baixou o ZIP, extraia e abra a pasta que contém package.json. Execute apenas os dois comandos npm. Use HTTP local ou HTTPS para o service worker. O comando npm test verifica a sintaxe dos scripts.

## Testar a jornada

1. Na página inicial, escolha Testar uma reserva. Selecione serviço e horário e confirme. Abra Início e confira a agenda. O menu Mais permite rever a vitrine.
2. Em Entrar, use loja1@example.com e o código fictício 1234. O caminho /#loja abre o último negócio selecionado.
3. Em Planos, simule uma contratação com dados inventados. O cadastro abre uma mensalidade pendente.
4. Em /#admin, selecione um sócio, abra Financeiro, procure a empresa e registre o pagamento. Confira a receita e o histórico. Para testar novamente do zero, use outro perfil de navegador ou limpe os dados locais desta origem.

## Vercel

Importe lauradevcode/bairro-mvp, branch main. Selecione Other, mantenha a raiz do repositório e deixe o comando de build vazio. A pasta de saída public está definida em vercel.json. A aplicação não precisa de variáveis de ambiente. Após publicar, teste /, /#admin e /#loja em uma janela privada.

## Organização

- public/index.html e estilos — estrutura responsiva
- public/landing.js — página de vendas, demonstrações e calculadora
- public/site.js — navegação, empresas, contratos e painel dos sócios
- public/app.js — agenda, onboarding, vitrine e simulações de conversa
- public/sw.js e manifest.webmanifest — PWA. Ao adicionar arquivos, atualize a lista de cache e a versão no service worker.

## Limites da demonstração

Todo visitante pode acessar a administração de exemplo. O código de login é público e não protege dados. Não informe dados pessoais reais, senhas ou chaves. O estado fica somente no localStorage de cada navegador. Não há sincronização, backend, autenticação segura, cobrança, IA generativa nem mensagens reais de WhatsApp. Os planos e indicadores são exemplos. A calculadora estima receita bruta hipotética. Antes de atender clientes reais, implemente autenticação, permissões por empresa, banco de dados, validação no servidor e integrações oficiais.

## Recursos visuais

Manrope e Lucide têm licenças em public/manrope.txt e public/lucide.txt. Fotos de demonstração do Unsplash (photo-1503951914875-452162b0f3f1, photo-1585747860715-2ba37e788b70, photo-1560066984-138dadb4c035) e avatares de randomuser.me. Substitua por materiais autorizados das lojas antes de uso comercial.
