const scenarios = [
  [
    "message-circle",
    "Responda enquanto trabalha",
    "A assistente informa preços e oferece horários que cabem na agenda. Se alguém pedir ajuda, você assume a conversa.",
    "Quanto custa cabelo e barba?",
    "O combo sai por R$ 85 e leva uma hora. Tenho um horário às 18h. Quer reservar?",
    "Experimentar uma reserva",
    "demo()",
  ],
  [
    "calendar-check",
    "Controle o dia pelo celular",
    "Veja sua agenda e bloqueie horários pelo WhatsApp. Mudanças no expediente precisam da sua confirmação.",
    "Amanhã vou sair às 16h.",
    "Posso bloquear novas reservas a partir das 16h e manter os compromissos existentes?",
    "Testar como dono",
    "tryOwner()",
  ],
  [
    "flower-2",
    "Transforme visitas em pedidos",
    "Coloque sua vitrine na bio do Instagram. O cliente escolhe o serviço, confere o preço e já começa a conversar.",
    "Vi a escova na sua vitrine. Tem vaga amanhã?",
    "A escova custa R$ 70 e leva 45 minutos. Você prefere de manhã ou à tarde?",
    "Ver a vitrine do salão",
    "tryShop(1)",
  ],
];
function tryOwner() {
  if (openStore(0)) {
    finishGuide();
    switchTo(3);
  }
}
function tryShop(i) {
  if (openStore(i)) {
    finishGuide();
    switchTo(1);
  }
}
function scenario(i) {
  const [icon, title, body, q, a, label, action] = scenarios[i];
  document
    .querySelectorAll(".choose button")
    .forEach((el, j) => el.setAttribute("aria-pressed", i === j));
  document.querySelector(".stage").innerHTML =
    `<div class=copy><h2>${title}</h2><p>${body}</p><button class=cta onclick="${action}">${label} ${I("arrow-right")}</button></div><div class=scene style="background-image:url(${i === 2 ? "salon" : "barber"}.jpg)"><div class=bubble>${q}</div><div class="bubble out">${a}</div></div>`;
}
function estimate() {
  const price = Number(ticket.value),
    count = Number(extra.value);
  priceLabel.textContent = money(price);
  qtyLabel.textContent = count;
  gross.textContent = money(price * count);
  threshold.textContent =
    "Com esse preço, " +
    Math.ceil(149 / price) +
    " atendimento(s) somam pelo menos R$ 149 em vendas brutas.";
}
function replay() {
  const el = document.querySelector(".sequence");
  el.innerHTML = `<div class=bubble>Tem horário pra corte hoje?</div><div class="bubble out">Às 18h, por R$ 55. Posso reservar?</div><div class=bubble>Sim, por favor!</div><div class=confirmed>${I("calendar-check")} Corte confirmado · 18h</div>`;
}
let reveals;
function landing(h) {
  root.innerHTML = `<div class=landing>
 <div class=mast><div class="wrap top spread">${logo}<nav><a href="#beneficios">Como funciona</a><a href="#retorno">Simulador</a><a href="#planos">Planos</a><a href="#duvidas">Dúvidas</a></nav><div class=flex><button onclick="login()">Entrar</button><button class=cta onclick="signup(0)">Começar agora ${I("arrow-right")}</button></div></div></div>
 <div class=cover><div class="wrap pitch"><div><b class=kicker><i></i> BARBEARIAS • SALÕES • ESTÉTICA</b>
 <h1>Mãos ocupadas.<br><em>Agenda em dia.</em></h1>
 <p>Enquanto você atende na cadeira, o Bairro responde no WhatsApp, informa preços e confirma horários na sua agenda.</p>
 <div class=flex><button class=primary onclick="demo()">Testar uma reserva ${I("arrow-right")}</button><a href="#beneficios">Como funciona ↓</a></div><small>Demonstração gratuita, sem cadastro ou cartão.</small></div>
 <div class=thread><div class=flex><img src=192.png width=34 alt=""><div class=grow><b>Bairro Assistente</b><small>Conversa simulada</small></div><button onclick="replay()">Rever ↻</button></div><div class=sequence></div></div></div></div>
 <div class=strip>${["Atendimento 24h", "Agenda integrada", "Vitrine digital", "Controle pelo celular"].map((s, i) => "<span class=flex>" + I(["message-circle", "calendar-check", "flower-2", "sparkles"][i]) + s + "</span>").join("")}</div>
 <div class="wrap block" id=beneficios><b class=kicker>NA ROTINA DA SUA LOJA</b><h2>O que você quer resolver primeiro?</h2><div class=choose>${["Atender clientes", "Organizar horários", "Divulgar serviços"].map((n, i) => '<button onclick="scenario(' + i + ')">' + I(scenarios[i][0]) + n + "</button>").join("")}</div><div class=stage aria-live=polite></div></div>
 <div class=calc id=retorno><div class="wrap block"><div><b class=kicker>SIMULADOR DE VENDAS</b><h2>Quanto vale uma mensagem respondida a tempo?</h2><p>Ajuste os valores para estimar a receita de reservas extras em um mês.</p>
 <label>Preço médio do serviço <b id=priceLabel></b><input id=ticket type=range min=20 max=350 step=5 value=65 oninput="estimate()"></label>
 <label>Reservas extras no mês <b id=qtyLabel></b><input id=extra type=range min=0 max=30 value=4 oninput="estimate()"></label></div>
 <div class=result><b>Receita bruta adicional estimada</b><strong id=gross></strong><p id=threshold></p><small>Exemplo hipotético, antes de custos e impostos. Não há garantia de novas reservas.</small><a href="#planos">Comparar planos ↓</a></div></div></div>
 <div class="wrap block price" id=planos><b class=kicker>PLANOS MENSAIS</b><h2>Você trabalha sozinho ou em equipe?</h2><p>Preços de teste. A contratação é simulada e não gera cobrança.</p><div class=shops>${plans.map((v, i) => `<section><h3>${tier[i]}</h3><p>${i ? "Para dividir o atendimento com a equipe." : "Para quem cuida de tudo sozinho."}</p><h2>${money(v)} <small>/ mês</small></h2>${[i ? "Até 3 usuários" : "1 usuário", "Atendimento e agenda pelo WhatsApp", "Vitrine com serviços e preços", "Histórico de clientes"].map((x) => "<div class=flex>" + I("check") + x + "</div>").join("")}<button class=cta onclick="signup(${i})">Escolher ${tier[i]} ${I("arrow-right")}</button></section>`).join("")}</div></div>
 <div class="wrap block faq" id=duvidas><h2>Antes de começar</h2>${[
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
     "Escolha uma das vitrines, um serviço e um horário. Confirme e confira a reserva no painel da loja. Os dados ficam neste navegador. Use apenas informações fictícias.",
   ],
 ]
   .map(
     ([q, a]) =>
       "<details><summary>" + q + "</summary><p>" + a + "</p></details>",
   )
   .join("")}</div>
 <div class="wrap finish"><h2>Faça a primeira reserva de teste.</h2><div class=flex><button class=primary onclick="tryShop(0)">Testar barbearia →</button><button onclick="tryShop(1)">Testar salão →</button></div></div>
 <footer class="wrap spread">${logo}<small>Protótipo • Dados locais</small><a href="#admin">Área dos sócios</a></footer></div>`;
  replay();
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
  document
    .querySelectorAll('.landing a[href^="#"]:not([href="#admin"])')
    .forEach(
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
              { opacity: 0, transform: "translateY(22px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 540,
              delay: Math.min(order++, 3) * 85,
              easing: "cubic-bezier(.2,.75,.25,1)",
              fill: "backwards",
            },
          );
        }
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    document
      .querySelectorAll(
        ".strip span, .block > h2, .block > p, .choose button, .stage, .calc .block > div, .price section, .faq details, .finish h2, .finish button",
      )
      .forEach((el) => reveals.observe(el));
  }
  document.getElementById(h)?.scrollIntoView();
}
