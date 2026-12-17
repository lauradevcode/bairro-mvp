const scenarios = [
  [
    "calendar-check",
    "Agenda",
    "Dois pedidos para o mesmo horário?",
    "Antes de confirmar, confira o tempo de cada serviço e as reservas do dia. Se os horários se cruzarem, o Bairro.IA avisa e pede outra opção.",
    "agenda",
    "Agenda com horários, clientes, duração e situação de cada reserva",
    "Abrir agenda",
    "inside(1)",
  ],
  [
    "messages-square",
    "Mensagens",
    "Quem ainda espera uma resposta?",
    "No intervalo entre atendimentos, abra as conversas pendentes. Veja a última pergunta e responda pessoalmente quando o cliente precisar de você.",
    "mensagens",
    "Caixa de entrada com três mensagens pendentes",
    "Responder no simulador",
    "inside(2)",
  ],
  [
    "flower-2",
    "Vitrine",
    "Chega de mandar a tabela de preços toda vez.",
    "Reúna serviços, valores e duração em uma única página. O cliente escolhe o que quer e já começa a conversa com o serviço definido.",
    "vitrine",
    "Vitrine do Studio Flor com preços e botão de agendamento",
    "Testar como cliente",
    "inside(4)",
  ],
  [
    "message-circle",
    "Assistente",
    "Precisa sair mais cedo amanhã?",
    "Experimente pedir à assistente que bloqueie horários pelo celular. Ela pede sua confirmação e mantém as reservas já marcadas.",
    "assistente",
    "Demonstração da conversa do dono com a assistente e resumo do dia",
    "Testar como dono",
    "inside(3)",
  ],
];
function panelDemo() {
  show("Conheça o painel da loja", `<p>Escolha um exemplo e explore como se fosse o responsável. O guia automático mostra cada aba. Pause ou pule quando quiser. Use apenas dados fictícios.</p>
  <div class=audience><button onclick="inside(0,0)">Barbearia ${I("arrow-right")}</button>
  <button onclick="inside(0,1)">Salão e estética ${I("arrow-right")}</button></div>`);
}
function inside(n, store = 1) {
  if (n === 0) return tryShop(store);
  if (openStore(store)) {
    finishGuide();
    if (n === 4) switchTo(1);
    else if (n === 3) switchTo(3);
    else go(n);
  }
}
function audience(plan = 0) {
  show(
    "Qual é o seu negócio?",
    `<p>O Bairro.IA está disponível para teste em dois grupos. A escolha do plano não gera cobrança.</p><div class=audience>
 <button onclick="chooseType(0,${plan})">Barbearias ${I("arrow-right")}</button>
 <button onclick="chooseType(1,${plan})">Salões de beleza e clínicas de estética ${I("arrow-right")}</button></div>`,
  );
}
function chooseType(i, plan) {
  signup(plan);
  document.querySelector("#accountForm [name=type]").selectedIndex = i;
}
function tryShop(i) {
  if (openStore(i) && tip.hidden) startTour();
}
function scenario(i) {
  const [icon, name, title, body, pic, alt, label, action] = scenarios[i];
  document
    .querySelectorAll(".choose button")
    .forEach((el, j) => el.setAttribute("aria-pressed", i === j));
  document.querySelector(".stage").innerHTML =
    `<div class=copy><b class=kicker>${name.toUpperCase()}</b><h2>${title}</h2><p>${body}</p><button class=cta onclick="${action}">${label} ${I("arrow-right")}</button></div><figure><img src="/tela-${pic}.png" alt="${alt}"><figcaption>Tela do Bairro.IA · Dados de demonstração</figcaption></figure>`;
}
function estimate() {
  const price = Number(ticket.value),
    count = Number(extra.value);
  priceLabel.textContent = money(price);
  qtyLabel.textContent = count;
  gross.textContent = money(price * count);
  const plan = Number(document.getElementById("comparePlan").value);
  const needed = Math.ceil(plans[plan] / price);
  threshold.textContent = (needed === 1 ? "1 atendimento extra gera " : needed + " atendimentos extras geram ") +
    money(needed * price) + " em vendas. A mensalidade do " + tier[plan] + " é " + money(plans[plan]) + ".";
  document.getElementById("balance").textContent = "Após a mensalidade, antes dos custos e impostos • " + money(price * count - plans[plan]);
}
const examples = [
  ["Corte degradê", 55, 20], ["Escova", 70, 7], ["Limpeza de pele", 150, 30]
];
function journey(stage = 0) {
  const [service, value, days] = examples[document.getElementById("sampleService").value];
  const scenes = [
    ["Reserva", "Tem horário amanhã às 18h?", "Sim! " + service + " por " + money(value) + ". Posso reservar?", "18h · Horário livre", "A assistente consulta a agenda enquanto você atende.", "Confirmar horário"],
    ["Reserva feita", "Sim, pode reservar.", "Combinado, Ana! Seu horário ficou para amanhã às 18h.", "18h · Ana • " + money(value), "A reserva já aparece na agenda. A previsão do dia aumenta em " + money(value) + ".", "Simular lembrete"],
    ["24 horas antes", "Lembrete da loja", "Oi, Ana! Está tudo certo para amanhã às 18h? Você pode confirmar ou remarcar.", "Aguardando confirmação", "Se Ana precisar mudar o horário, você pode oferecer a vaga a outra pessoa.", "Confirmar presença"],
    ["Presença confirmada", "Estarei aí!", "Até amanhã, Ana!", "18h · Presença confirmada", "Você confere quem confirmou sem procurar nas conversas.", "Simular retorno"],
    ["Após o serviço", "Convite autorizado • " + days + " dias depois", "Oi, Ana! Quer conferir os próximos horários para " + service.toLowerCase() + "?", "Profissional · Convite de retorno", "O prazo é ilustrativo. A loja define quando convidar quem autorizou o contato.", "Ver horários"],
    ["Novo interesse", "Quero ver horários.", "Tenho uma vaga amanhã às 18h. Quer reservar?", "Ana quer voltar", "A próxima reserva só entra na agenda quando Ana confirmar.", "Recomeçar"],
    ["Atendimento humano", "Tem desconto?", "Vou chamar a pessoa responsável para conversar com você.", "Mensagem pendente · Ana", "A assistente pausa essa conversa. Você decide como negociar o preço.", "Recomeçar"]
  ];
  const [label,client,reply,status,detail,next] = scenes[stage];
  document.getElementById("storyLabel").textContent = label;
  document.getElementById("storyViews").innerHTML = `
    <article><b>${I("message-circle")} Cliente · Ana</b><div class="bubble out">${client}</div><div class=bubble>${reply}</div></article>
    <article><b>${I("calendar-check")} Painel da loja</b><strong>${status}</strong><p>${detail}</p></article>`;
  const advance = document.getElementById("storyNext");
  advance.textContent = next;
  advance.onclick = () => journey(stage >= 5 ? 0 : stage + 1);
  document.getElementById("discount").hidden = stage !== 0;
}
function jumpStory(stage) {
  journey(stage);
  document.querySelector(".storyBox").scrollIntoView({block:"center"});
  document.getElementById("storyNext").focus({preventScroll:true});
}
function replay() {
  const el = document.querySelector(".sequence");
  el.innerHTML = `<div class=bubble>Tem horário hoje depois das 17h?</div><div class="bubble out">Tenho às 18h. Quer que eu reserve?</div><div class=bubble>Sim, por favor!</div><div class=confirmed>${I("calendar-check")} Horário confirmado · 18h</div>`;
}
let reveals;
function landing(h) {
  const contact = "https://wa.me/5561998213684?text=" + encodeURIComponent("Olá! Vim pelo site do Bairro.IA e gostaria de tirar uma dúvida.");
  root.innerHTML = `<div class=landing>
 <div class=mast><div class="wrap top spread">${logo}<nav><a href="#beneficios">Por dentro</a><a href="#disponibilidade">Para quem</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a></nav><div class=flex><button onclick="login()">Entrar</button><button class=cta onclick="audience()">Começar agora ${I("arrow-right")}</button>
 <button id="menuToggle" aria-label="Abrir menu" aria-expanded="false" aria-controls="sideMenu" aria-haspopup="dialog"><span></span></button></div></div></div>
 <dialog id="sideMenu" aria-label="Menu principal">
 <div class=spread><b>Bairro.IA</b><button autofocus aria-label="Fechar menu">×</button></div>
 <nav aria-label="Navegação do site"></nav>
 <button class=cta onclick="panelDemo()">Ver demo do painel ${I("arrow-right")}</button>
 <button class=link onclick="audience()">Começar agora</button>
 <a class=help href="${contact}" target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
 </dialog>
 <a class=waContact href="${contact}" target="_blank" rel="noopener noreferrer" aria-label="Falar com o Bairro.IA pelo WhatsApp" title="Dúvidas e suporte pelo WhatsApp">
 <svg aria-hidden="true" width="31" height="31" viewBox="0 0 32 32" fill="white">
 <path fill="none" stroke="white" stroke-width="2.3" d="M5 22.5a13 13 0 1 1 4.6 4.7L3 29z"/>
 <path d="M11 8.8q-3 2-1.2 6.1 3.3 6.2 9.6 8 3.3.8 4.3-2.6c.2-.8-.2-1-1-1.4l-3-1.4q-.6-.2-1 .4l-1.1 1.4q-.4.5-1.3 0a12 12 0 0 1-4.1-4q-.4-.6.1-1.1l1-1.3q.3-.5 0-1.1l-1.1-2.6q-.3-.7-1.2-.4"/>
 </svg></a>
 <div class=cover><div class="wrap pitch"><div><b class=kicker><i></i> ATENDIMENTO PARA NEGÓCIOS DE BAIRRO</b>
 <h1>Você cuida do cliente.<br><em>A gente cuida da agenda.</em></h1>
 <p>Seu cliente chama enquanto você atende. Veja como a IA pode responder pelo WhatsApp, marcar horários e convidá-lo a voltar.</p>
 <div class=flex><button class="primary startDemo" onclick="panelDemo()">Ver demo do painel ${I("arrow-right")}</button><a href="#reserva">Testar uma reserva ↓</a></div><small>Demonstração simulada de IA e WhatsApp · Sem cadastro ou cartão.</small></div>
 <div class=thread><div class=flex><img src=192.png?v=loja width=34 alt=""><div class=grow><b>Bairro.IA • Assistente</b><small>Conversa simulada</small></div><button onclick="replay()">Rever ↻</button></div><div class=sequence></div></div></div></div>
 <div class=strip>${["Mensagens", "Agenda integrada", "Vitrine digital", "Controle pelo celular"].map((s, i) => "<span class=flex>" + I(["message-circle", "calendar-check", "flower-2", "sparkles"][i]) + s + "</span>").join("")}</div>
 <div class="wrap block journey" id=reserva>
 <b class=kicker>ATENDER · AGENDAR · FAZER VOLTAR</b>
 <h2>O cliente confirma. Você vê na agenda.</h2>
 <p>Faça o papel da Ana e acompanhe o que muda na loja. A simulação usa dados fictícios e não envia mensagens.</p>
 <div class=storyBox>
 <div class="spread storyHead"><label>Serviço <select id=sampleService onchange="journey()">${examples.map(([name],i)=>`<option value="${i}">${name}</option>`).join("")}</select></label><b id=storyLabel></b></div>
 <div id=storyViews aria-live=polite aria-atomic=true></div>
 <div class=storyActions><button class=cta id=storyNext></button><button id=discount onclick="journey(6)">Pedir desconto</button><button class=link onclick="journey()">Reiniciar</button></div>
 </div></div>
 <div class="wrap block" id=beneficios><b class=kicker>POR DENTRO DO BAIRRO.IA</b><h2>O dia da sua loja em uma só tela.</h2><p>Escolha uma função para ver a tela real e experimentar com dados de exemplo.</p><div class=choose>${scenarios.map(([icon, label], i) => `<button aria-controls="showcase" onclick="scenario(${i})">${I(icon)}${label}</button>`).join("")}</div><div class=stage id=showcase aria-live=polite></div></div>
 <div class="wrap block shift"><b class=kicker>NA ROTINA DA LOJA</b><h2>Seu próximo cliente pode estar esperando uma resposta.</h2>
 <div class=dayline>
 <article><b>09h · Antes de abrir</b><h3>“Quanto custa e quanto tempo leva?”</h3><p>Coloque o preço e a duração de cada serviço na vitrine. Quem chega pela primeira vez já sabe o que escolher, e você evita digitar a mesma resposta todo dia.</p></article>
 <article><b>14h · Em atendimento</b><h3>“Ainda dá para ir hoje?”</h3><p>Na simulação, o cliente escolhe um serviço e vê os horários que cabem na agenda. Ao confirmar, a reserva aparece no painel da loja. Você pode conferir no intervalo.</p></article>
 <article><b>18h · Fechando a loja</b><h3>“Quem ficou sem resposta?”</h3><p>Abra as mensagens pendentes e retome a conversa de onde parou. Se o pedido exigir atenção especial, assuma o atendimento pessoalmente.</p></article>
 </div><button class=cta onclick="panelDemo()">Explorar o painel da loja ${I("arrow-right")}</button></div>
 <div class="wrap block" id=disponibilidade><b class=kicker>DISPONIBILIDADE ATUAL</b><h2>Já funciona para o meu negócio?</h2><p>Nesta fase, o teste está disponível apenas para barbearias, salões de beleza e clínicas de estética. Escolha seu segmento para conhecer o painel em cinco passos. No final, teste uma reserva como cliente.</p>
 <div class=segments><section><img src="cover.jpg" loading=lazy alt="Cliente em uma barbearia"><div><h3>Barbearias</h3><p>Um cliente quer cabelo e barba antes de sair do trabalho. Veja como reservar o tempo do combo sem interromper o corte.</p><button class=cta onclick="tryShop(0)">Testar barbearia ${I("arrow-right")}</button></div></section>
 <section><img src="pele.jpg" loading=lazy alt="Atendimento de estética facial"><div><h3>Salões de beleza e clínicas de estética</h3><p>Uma escova, um design de sobrancelhas e uma limpeza de pele têm durações diferentes. Teste como cada serviço ocupa a agenda.</p><button class=cta onclick="tryShop(1)">Testar beleza e estética ${I("arrow-right")}</button></div></section></div></div>
 <div class="wrap block repeat"><b class=kicker>LEMBRETES E RETORNO</b>
 <h2>Um horário esquecido custa uma venda.</h2>
 <div class=dayline>
 <article><b>Antes da visita</b><h3>Confirme com antecedência</h3><p>Um lembrete 24 horas antes dá ao cliente tempo para avisar se precisar remarcar. Você ganha a chance de preencher a vaga.</p><button class=link onclick="jumpStory(2)">Testar lembrete →</button></article>
 <article><b>Depois da visita</b><h3>Convide o cliente a voltar</h3><p>Um corte pode pedir retorno em 20 dias. Uma escova tem outro ritmo. No Profissional, a proposta é personalizar o intervalo e respeitar a autorização do cliente.</p><button class=link onclick="jumpStory(4)">Simular convite →</button></article>
 <article><b>Antes da próxima venda</b><h3>Divulgue onde já te procuram</h3><p>Conheça a vitrine pensada para o link da bio, o Google e o QR Code no balcão. O cliente vê preço e duração antes de escolher o horário.</p><button class=link onclick="inside(4)">Testar agendamento →</button></article>
 </div></div>
 <div class=calc id=retorno><div class="wrap block"><div><b class=kicker>SIMULADOR DE VENDAS</b><h2>Quanto vale uma mensagem respondida a tempo?</h2><p>Ajuste os valores para estimar a receita de reservas extras em um mês.</p>
 <label>Comparar com <select id=comparePlan onchange="estimate()"><option value="0">Essencial</option><option value="1">Profissional</option></select></label>
 <label>Preço médio do serviço <b id=priceLabel></b><input id=ticket type=range min=20 max=350 step=5 value=65 oninput="estimate()"></label>
 <label>Atendimentos extras no mês <b id=qtyLabel></b><input id=extra type=range min=0 max=30 value=4 oninput="estimate()"></label></div>
 <div class=result><b>Receita bruta adicional estimada</b><strong id=gross></strong><p id=threshold></p><p id=balance aria-live=polite></p><small>Exemplo hipotético, antes de custos e impostos. Não há garantia de novas reservas.</small><a href="#planos">Comparar planos ↓</a></div></div></div>
 <div class="wrap block practice"><div><b class=kicker>EXPERIMENTE NO CELULAR</b><h2>Chegou um imprevisto. Como proteger seu horário?</h2><p>Imagine que amanhã você precisa sair às 16h. No painel de demonstração, abra a aba WhatsApp, toque em “Bloquear amanhã às 16h” e confirme. Depois, confira a agenda para ver o que mudou.</p><button class=cta onclick="panelDemo()">Testar no painel ${I("arrow-right")}</button></div>
 <figure><img loading=lazy src="/tela-assistente.png" alt="Exemplo de conversa do responsável com o assistente do Bairro.IA"><figcaption>WhatsApp simulado com dados de exemplo</figcaption></figure></div>
 <div class="wrap block price" id=planos><b class=kicker>PLANOS MENSAIS</b><h2>Você quer organizar a agenda ou também incentivar retornos?</h2><p>Planos propostos para barbearias, salões e clínicas de estética. IA, WhatsApp e envios automáticos são simulados nesta fase. Cadastro sem cobrança.</p><div class=shops>${plans.map((v, i) => `<section><h3>${tier[i]}</h3><p>${i ? "Para incentivar o retorno, mesmo trabalhando sozinho." : "Para organizar o atendimento e reduzir faltas."}</p><h2>${money(v)} <small>/ mês</small></h2>${[i ? "Até 3 usuários" : "1 usuário", "IA 24h para dúvidas, preços e horários", "Agendamento pelo WhatsApp", "Lembrete 24h antes da visita", "Agenda, histórico e vitrine", "Gestão pelo WhatsApp e opção de assumir conversas", ...(i ? ["Convites automáticos de retorno", "Retomada de reservas não concluídas", "Relatório de clientes recuperados"] : [])].map((x) => "<div class=flex>" + I("check") + x + "</div>").join("")}<button class=cta onclick="audience(${i})">Escolher ${tier[i]} ${I("arrow-right")}</button></section>`).join("")}</div></div>
 <div class="wrap block faq" id=duvidas><h2>Antes de começar</h2>${[
   [
     "Preciso cadastrar minha empresa para ver o painel?",
     "Não. Toque em Ver demo do painel e escolha uma loja de exemplo. O botão Ver guia apresenta as principais funções em cinco passos.",
   ],
   [
     "O teste envia mensagens para clientes reais?",
     "Não. A conversa acontece só na demonstração. Você pode testar uma reserva sem conectar o WhatsApp da sua empresa.",
   ],
   [
     "Preciso trocar meu número?",
     "A conexão com o número atual depende das regras e da elegibilidade da conta na Meta. O protótipo não conecta um número real.",
   ],
   [
     "Meu cliente precisa baixar um app?",
     "O atendimento foi pensado para o WhatsApp. Na demonstração você testa o fluxo direto no navegador.",
   ],
   [
     "E se eu quiser responder pessoalmente?",
     "Abra Mensagens para responder. Em Mais você pode pausar a assistente para a loja toda.",
   ],
   [
     "Como funciona o teste?",
     "Escolha uma das vitrines, um serviço e um horário. Confirme e confira a reserva no painel da loja. Na demonstração, os dados ficam neste navegador. Use apenas informações fictícias.",
   ],
 ]
   .map(
     ([q, a]) =>
       "<details><summary>" + q + "</summary><p>" + a + "</p></details>",
   )
   .join("")}</div>
 <div class="wrap finish"><h2>Veja o caminho do cliente até a reserva.</h2><div class=flex><a class="primary startDemo" href="#disponibilidade">Escolher meu segmento ${I("arrow-right")}</a><button onclick="panelDemo()">Ver demo do painel</button></div></div>
 <footer class="wrap spread">${logo}<a href="/apresentacao.pdf" download="Bairro.IA.pdf">Baixar apresentação (PDF)</a></footer></div>`;
  const drawer = document.getElementById("sideMenu");
  const trigger = document.getElementById("menuToggle");
  drawer.querySelector("nav").innerHTML = document.querySelector(".top nav").innerHTML;
  trigger.onclick = () => {
    drawer.showModal();
    trigger.setAttribute("aria-expanded", "true");
  };
  drawer.onclose = () => trigger.setAttribute("aria-expanded", "false");
  drawer.addEventListener("click", (event) => {
    if (event.target.closest("button,a") || event.clientX < drawer.getBoundingClientRect().left)
      drawer.close();
  }, true);
  const observer = new ResizeObserver(() => {
    if (!drawer.isConnected) observer.disconnect();
    else if (!trigger.offsetWidth && drawer.open) drawer.close();
  });
  observer.observe(trigger);
  replay();
  journey();
  scenario(0);
  estimate();
  for (const slider of [ticket, extra])
    slider.addEventListener("change", () => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        gross.animate(
          [{ transform: "scale(.96)" }, { transform: "scale(1)" }],
          { duration: 240, easing: "ease-out" },
        );
    });
  document.querySelectorAll('.landing a[href^="#"]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        let id = a.hash.slice(1);
        history.replaceState(null, "", a.hash);
        document.getElementById(id)?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
            ? "instant"
            : "smooth",
        });
        if (id === "inicio") scrollTo(0, 0);
      }),
  );
  reveals?.disconnect();
  if (
    "IntersectionObserver" in window &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    reveals = new IntersectionObserver(
      (entries, observer) => {
        let order = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (!target.isConnected || target.contains(document.activeElement))
            continue;
          target.animate(
            [
              { opacity: .88, transform: "translateY(6px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 220,
              delay: Math.min(order++, 2) * 25,
              easing: "cubic-bezier(.2,.75,.25,1)",
              fill: "backwards",
            },
          );
        }
      },
      { rootMargin: "0px 0px 180px 0px" },
    );
    document
      .querySelectorAll(
        ".dayline article, .practice figure, .strip span, .block > h2, .block > p, .choose button, .stage, .calc .block > div, .segments section, .price section, .faq details, .finish h2, .finish button",
      )
      .forEach((el) => reveals.observe(el));
  }
  document.getElementById(h)?.scrollIntoView();
}
