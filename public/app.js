const I = (k) => icons[k],
  pages = [
    "Visão geral",
    "Agenda",
    "Conversas",
    "Clientes",
    "Serviços",
    "Assistente IA",
  ],
  businesses = ["Navalha Barbearia", "Studio Flor • Estética"],
  key = "bairro5",
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  date = (o = 0) => {
    let d = new Date();
    d.setDate(d.getDate() + o);
    return d;
  },
  iso = (d) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-"),
  fmt = (d) =>
    d.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
  money = (v) => "R$ " + v.toLocaleString("pt-BR");
let b = Number(localStorage.shop || 0),
  page = 0,
  day = 0,
  D,
  A,
  install;
let data =
  JSON.parse(localStorage.getItem(key) || "null") ||
  businesses.map((_, j) => {
    let names = j
      ? [
          "Maria Lopes",
          "Julia Rocha",
          "Beatriz Lima",
          "Lara Silva",
          "Ana Reis",
          "Alice Melo",
        ]
      : [
          "Lucas Almeida",
          "Rafael Costa",
          "Bruno Santos",
          "Felipe Lima",
          "André Rocha",
          "Pedro Souza",
        ];
    return {
      names,
      services: j
        ? [
            ["Escova", 70, 45],
            ["Design de sobrancelhas", 45, 30],
            ["Limpeza de pele", 150, 60],
            ["Corte feminino", 110, 60],
          ]
        : [
            ["Corte degradê", 55, 40],
            ["Cabelo e barba", 85, 60],
            ["Barba", 35, 30],
            ["Corte clássico", 50, 40],
          ],
      on: true,
      book: ["09:00", "10:00", "11:30", "13:30", "15:00", "16:30"].map(
        (t, i) => ({ t, n: names[i], s: i % 4, d: iso(date()), wait: i == 2 }),
      ),
      chat: names.slice(3).map((n, i) => ({
        n,
        msg: [
          [1, "Olá! Como posso ajudar?"],
          [
            0,
            [
              "Tem horário para amanhã?",
              "Consigo pagar por Pix?",
              "Qual o valor do corte?",
            ][i],
          ],
        ],
        pending: true,
      })),
    };
  });
function go(i) {
  scrollTo(0, 0);
  mode = 0;
  page = i;
  day = 0;
  render();
}
function avatar(n) {
  let i = D.names.indexOf(n);
  return i < 0
    ? "<span class=avatar>" + esc(n[0]) + "</span>"
    : '<img class=avatar alt="" src="' +
        (b ? "women" : "men") +
        (i + 1) +
        '.jpg">';
}
function agenda() {
  return `<section><div class="spread bar"><h2>${page ? fmt(date(day)) : "Agenda de hoje"}</h2>${page ? '<div class=flex><button onclick="day--;render()">' + I("chevron-left") + '</button><button onclick="day++;render()">' + I("chevron-right") + "</button></div>" : '<button class=link onclick="go(1)">Ver agenda ' + I("arrow-right") + "</button>"}</div>${(
    D.blocks || []
  )
    .filter((x) => x.d === iso(date(day)))
    .map(
      (x) =>
        "<p>Bloqueado para novas reservas a partir de " +
        Math.floor(x.from / 60) +
        ":" +
        String(x.from % 60).padStart(2, "0") +
        "</p>",
    )
    .join(
      "",
    )}${A.map((a) => `<button class=row onclick="edit(${D.book.indexOf(a)})"><time>${a.t}</time>${avatar(a.n)}<span class=grow>${esc(a.n)}<small>${D.services[a.s][0]} · ${D.services[a.s][2]} min</small></span><span class="tag ${a.wait ? "wait" : ""}">${a.wait ? "Pendente" : "Confirmado"}</span>${I("chevron-right")}</button>`).join("") || "Dia livre para novas reservas."}</section>`;
}
function chats() {
  return (
    '<section><div class="spread bar"><h2>' +
    (page ? "WhatsApp simulado" : "Conversas recentes") +
    "</h2>" +
    (page
      ? ""
      : '<button class=link onclick="go(2)">Ver todas ' +
        I("arrow-right") +
        "</button>") +
    "</div>" +
    D.chat
      .map(
        (c, i) =>
          '<button class=row onclick="chat(' +
          i +
          ')">' +
          avatar(c.n) +
          "<span class=grow>" +
          c.n +
          "<small>" +
          esc(c.msg.at(-1)[1].slice(0, 44)) +
          "</small></span>" +
          (c.pending ? "<span class=dot></span>" : "") +
          "</button>",
      )
      .join("") +
    "</section>"
  );
}
function ai() {
  return `<section class=ai><svg class=wave viewBox="0 0 140 140">${Array.from({ length: 32 }, (_, i) => '<path fill="none" stroke="#16ac78" opacity=".45" stroke-width=".85" d="M0 104 Q45 ' + (130 - i * 3) + " 70 70 T150 " + (5 + i * 4) + '"/>').join("")}</svg><h2 class=flex>${I("sparkles")} Assistente IA <span class=tag>${D.on ? "● Ativa" : "Pausada"}</span></h2><p>${D.on ? "Sua assistente respondeu a <b>24 conversas</b> e fez <b>4 reservas</b> hoje." : "Atendimento automático pausado."}</p><button onclick="${page === 5 ? "D.on=!D.on;render()" : "go(5)"}">${page === 5 ? (D.on ? "Pausar" : "Ativar") + " assistente" : "Gerenciar IA"} ${I("arrow-right")}</button></section>`;
}
function baseRender() {
  if (!merchant) localStorage.shop = b;
  D = data[b];
  if (!merchant) localStorage.setItem(key, JSON.stringify(data));
  else saveStore(data[b]);
  A = D.book
    .filter((a) => a.d === iso(date(day)))
    .sort((a, z) => a.t.localeCompare(z.t));
  let names = [...new Set([...D.names, ...D.book.map((a) => a.n)])];
  root.innerHTML = `<article>
<div class=spread><div><h1>${page ? pages[page] : "Olá, " + (b ? "Camila" : "João") + "!"}</h1><p style="text-transform:capitalize">${fmt(date())}</p></div><button class=cta onclick="edit()">${I("plus")} Novo<span class=desktop>agendamento</span></button></div>
${!page ? "" : "<br>" + [null, agenda(), chats(), "<section>" + names.map((n, i) => '<button class=row onclick="client(' + i + ')">' + avatar(n) + esc(n) + I("chevron-right") + "</button>").join("") + "</section>", "<section>" + D.services.map(([s, v, t], i) => '<button class=row onclick="edit(-1,' + i + ')">' + I(b ? "flower-2" : "scissors") + "<span class=grow>" + s + "<small>" + t + " min</small></span>" + money(v) + I("plus") + "</button>").join("") + "</section>", ai() + '<section><h2>Teste a assistente</h2><p>Simulação com respostas prontas. Pergunte sobre preços ou horários.</p><form onsubmit="event.preventDefault();reply(this.q.value)"><input name=q required placeholder="Quanto custa o corte?"><button class=cta>Enviar</button></form><p id=answer></p></section>'][page]}</article>`;
  if (mode) experience();
}
function reply(q) {
  answer.textContent = !D.on
    ? "Assistente pausada."
    : /hor[aá]|vaga/i.test(q)
      ? "Hoje temos " +
        A.length +
        " reservas. Consulte a agenda para escolher um horário."
      : D.services.map((s) => s[0] + " por " + money(s[1])).join(" • ");
}
function show(title, html) {
  modal.innerHTML =
    '<div class="spread bar"><h2>' +
    esc(title) +
    '</h2><button onclick="modal.close()">' +
    I("x") +
    "</button></div>" +
    html;
  modal.showModal();
}
function client(i) {
  let n = [...new Set([...D.names, ...D.book.map((a) => a.n)])][i];
  show(
    n,
    D.book
      .filter((a) => a.n === n)
      .map(
        (a) =>
          "<div class=row>" +
          a.d.split("-").reverse().join("/") +
          " · " +
          a.t +
          " · " +
          D.services[a.s][0] +
          "</div>",
      )
      .join("") || "Sem reservas",
  );
}
function chat(i) {
  let c = D.chat[i];
  show(
    c.n,
    (c.demo && c.human
      ? '<button class=primary onclick="resumeGuest()">Retomar automação</button>'
      : "") +
      c.msg
        .map(
          ([o, m]) =>
            '<div class="bubble ' + (o ? "out" : "") + '">' + esc(m) + "</div>",
        )
        .join("") +
      '<form onsubmit="event.preventDefault();send(' +
      i +
      ',this.txt.value)"><input required name=txt placeholder="Responder como responsável"><div class=spread><button class=cta>Responder</button><button type=button onclick="edit(-1,0,' +
      i +
      ')">Agendar</button></div></form>',
  );
}
function send(i, m) {
  if (D.chat[i].demo) D.chat[i].human = true;
  D.chat[i].pending = false;
  D.chat[i].msg.push([1, m]);
  render();
  chat(i);
}
function edit(i = -1, s = 0, c = -1) {
  let a = D.book[i] || {
    n: D.chat[c]?.n || "",
    d: iso(date(day)),
    t: "14:30",
    s,
  };
  show(
    i < 0 ? "Novo agendamento" : "Editar agendamento",
    `<form onsubmit="event.preventDefault();save(this,${i})"><label>Cliente<input name=n required maxlength=45 value="${esc(a.n)}"></label><label>Serviço<select name=s>${D.services.map(([n, v, t], k) => "<option value=" + k + " " + (a.s == k ? "selected" : "") + ">" + n + " · " + money(v) + " · " + t + " min</option>").join("")}</select></label><label>Data<input required type=date name=d value=${a.d}></label><label>Horário<input required type=time name=t value=${a.t}></label><p id=err style="color:#ab3816"></p><div class=spread><button class=cta>Confirmar reserva</button>${i < 0 ? "" : '<button type=button onclick="if(confirm(&quot;Cancelar esta reserva?&quot;)){D.book.splice(' + i + ',1);modal.close();render()}">Cancelar reserva</button>'}</div></form>`,
  );
}
function save(f, i) {
  let a = Object.fromEntries(new FormData(f));
  a.n = a.n.trim();
  let start = (x) => +x.t.slice(0, 2) * 60 + +x.t.slice(3),
    end = (x) => start(x) + D.services[x.s][2];
  if (
    (D.blocks || []).some((x) => x.d === a.d && end(a) > x.from) ||
    !a.n ||
    end(a) > 1440 ||
    D.book.some(
      (x, k) =>
        i !== k && a.d === x.d && start(a) < end(x) && start(x) < end(a),
    )
  )
    return (err.textContent = "Confira o nome e escolha um horário livre.");
  D.book[i < 0 ? D.book.length : i] = a;
  modal.close();
  day = Math.round((new Date(a.d) - new Date(iso(date()))) / 86400000);
  if (day || page) page = 1;
  render();
}
window.onbeforeinstallprompt = (e) => {
  e.preventDefault();
  install = e;
};
function installApp() {
  if (install) {
    install.prompt();
    install = null;
  } else
    show(
      "Instalar Bairro.IA",
      "No Chrome, abra o menu e escolha Instalar aplicativo ou Adicionar à tela inicial. No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início.",
    );
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
let mode = 0;
function switchTo(i) {
  scrollTo(0, 0);
  mode = i;
  page = day = 0;
  render();
}
function resumeGuest() {
  guest().human = guest().pending = false;
  modal.close();
  render();
}
function guest() {
  let c = D.chat.find((c) => c.demo);
  if (!c) {
    c = {
      n: b ? "Paula Alves" : "Diego Dias",
      demo: true,
      msg: [
        [
          1,
          "Olá! Sou a assistente virtual da " +
            businesses[b] +
            ". Qual serviço você procura?",
        ],
      ],
      pending: false,
    };
    D.chat.unshift(c);
  }
  return c;
}
function buttons(arr) {
  return (
    "<div class=chips>" +
    arr
      .map(
        (n) =>
          '<button onclick="talk(this.textContent)">' + esc(n) + "</button>",
      )
      .join("") +
    "</div>"
  );
}
const servicePhotos = new Map([
  ["Escova","escova"], ["Design de sobrancelhas","sobrancelhas"],
  ["Corte feminino","corte"], ["Limpeza de pele","pele"],
  ["Corte degradê","degrade"], ["Cabelo e barba","combo"],
  ["Barba","barba"], ["Corte clássico","cover"],
]);
function previewCatalog() {
  show("Visão do cliente", '<div class="clientPreview">' +
    document.querySelector(".shop").outerHTML +
    document.querySelector(".catalog").outerHTML + '</div>');
  modal.querySelector(".clientPreview").addEventListener("click", e => {
    if (e.target.closest("button")) modal.close();
  }, true);
  modal.querySelector(".bar button").setAttribute("aria-label", "Fechar prévia");
  modal.scrollTop = 0;
}
function experience() {
  let el = document.querySelector("article");
  if (mode === 1) {
    el.innerHTML = `<button class="link previewLink" onclick="previewCatalog()">Ver como cliente →</button><div class=shop style="background-image:linear-gradient(90deg,#0a241fe8,#10262044),url(${firms[b].type === "Barbearia" ? "barber" : "salon"}.jpg)"><span>VITRINE • ${firms[b].type.toUpperCase()}</span><h1>${esc(businesses[b])}</h1>Centro · Atendimento das 9h às 19h<button class=primary onclick="switchTo(2)">${I("message-circle")} Conversar no WhatsApp</button></div><section class=catalog><h2>Escolha um serviço</h2><p>Fotos ilustrativas · Reserva simulada</p>
    <div class=services>${D.services.map(([name, price, minutes], i) => {
      const photo = servicePhotos.get(name) || (firms[b].type === "Barbearia" ? "barber" : "salon");
      return `<button class=service onclick="mode=2;talk(D.services[${i}][0])">
        <img src="/${photo}.jpg" alt="">
        <span class=details><strong>${esc(name)}</strong><small>${minutes} min</small>
        <span class=cost>${money(price)} <span>Agendar →</span></span></span>
      </button>`;
    }).join("")}</div></section>`;
    return;
  }
  let owner = mode === 3,
    c = owner ? null : guest(),
    log = owner
      ? (D.owner ??= [
          [
            1,
            "Olá! Aqui é o Bairro. Consulte sua agenda, confira a previsão de receita ou bloqueie horários.",
          ],
        ])
      : c.msg;
  let options = owner
    ? D.action
      ? ["Confirmar", "Voltar"]
      : [
          "Agenda de hoje",
          "Agenda de amanhã",
          "Receita prevista",
          "Dica da semana",
          D.blocks?.some((x) => x.d === iso(date(1)))
            ? "Liberar amanhã"
            : "Bloquear amanhã às 16h",
          D.on ? "Pausar assistente" : "Ativar assistente",
        ]
    : !D.on || c.human
      ? ["Chamar responsável"]
      : c.pick
        ? ["Confirmar", "Voltar"]
        : c.s != null
          ? [...slots(c), c.tom ? "Hoje" : "Amanhã", "Outros serviços"]
          : D.services.map((s) => s[0]).concat("Chamar responsável");
  el.innerHTML = `<div class=bridge><div class=phone><div class="contact flex">${I("message-circle")}<div><b>${owner ? "Bairro.IA • Canal do dono" : esc(businesses[b])}</b><small>WhatsApp simulado · ${owner ? "Canal privado" : "Você é " + esc(c.n)}</small></div></div><div class=log>${log.map(([o, m]) => '<div class="bubble ' + (!o ? "out" : "") + '">' + esc(m) + "</div>").join("")}</div>${buttons(options)}<form class=flex onsubmit="event.preventDefault();talk(this.q.value)"><input name=q required maxlength=200 placeholder="Digite uma mensagem"><button class=cta>Enviar</button></form></div><div><section><h2>${owner ? "Bairro.IA • Gestão" : "Bairro.IA • Assistente"}</h2><p>${owner ? "Teste os comandos sugeridos. Alterações pedem confirmação e preservam as reservas existentes." : "Escolha um serviço e um horário. Ao confirmar, a reserva entra na agenda e o dono recebe um aviso simulado."}</p><div class="spread bar"><span class=tag>${D.on ? "Assistente ativa" : "Assistente pausada"}</span><button class=link onclick="switchTo(${owner ? 2 : 3})">${owner ? "Ver como cliente" : "Ver como dono"} →</button></div>${owner ? '<button class=cta onclick="go(1)">Abrir agenda</button>' : '<button class=cta onclick="go(2)">Ver caixa de entrada</button>'}</section>${owner ? agenda() : ""}</div></div>`;
  let l = el.querySelector(".log");
  l.scrollTop = l.scrollHeight;
}
function mins(t) {
  return Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
}
function slots(c) {
  let d = iso(date(+!!c.tom)),
    t = D.services[c.s][2],
    out = [];
  for (let a = 540; a + t <= 1140; a += 30) {
    if (
      D.blocks?.some((x) => x.d === d && a + t > x.from) ||
      D.book.some(
        (x) =>
          x.d === d && mins(x.t) < a + t && mins(x.t) + D.services[x.s][2] > a,
      )
    )
      continue;
    out.push(
      String(Math.floor(a / 60)).padStart(2, "0") +
        ":" +
        (a % 60 ? "30" : "00"),
    );
  }
  return out;
}
function admin(q) {
  let tomorrow = q.includes("amanh"),
    d = iso(date(+tomorrow)),
    list = D.book
      .filter((a) => a.d === d)
      .sort((a, z) => a.t.localeCompare(z.t));
  D.blocks ??= [];
  if (D.action && q === "confirmar") {
    let a = D.action;
    D.action = null;
    if (a.on != null) {
      D.on = a.on;
      return D.on ? "Assistente ativada." : "Assistente pausada.";
    }
    D.blocks = D.blocks.filter((x) => x.d !== a.d);
    if (a.from != null) D.blocks.push(a);
    return a.from == null
      ? "Agenda liberada."
      : "Bloqueio salvo. Reservas existentes mantidas.";
  }
  D.action = null;
  if (q === "voltar") return "Tudo bem, mantive a configuração.";
  if (/^(pausar|ativar) assistente$/.test(q)) {
    D.action = { on: q.startsWith("ativar") };
    return "Posso " + q + "?";
  }
  if (q === "liberar amanhã") {
    D.action = { d };
    return "Remover o bloqueio de amanhã?";
  }
  if (q.startsWith("bloque")) {
    let m = q.match(/(\d{1,2})(?:h|:)(\d{2})?/);
    if (!m || +m[1] < 9 || +m[1] > 18 || +m[2] > 59)
      return "Exemplo de comando → Bloquear amanhã às 16h";
    let from = +m[1] * 60 + Number(m[2] || 0);
    D.action = { d, from };
    return (
      "Bloquear novas reservas " +
      (tomorrow ? "amanhã" : "hoje") +
      " a partir de " +
      m[1] +
      ":" +
      (m[2] || "00") +
      "? " +
      list.filter((x) => mins(x.t) + D.services[x.s][2] > from).length +
      " reserva(s) nesse período serão mantidas."
    );
  }
  if (/dica|divulgar/.test(q)) {
    const service = D.services[0];
    return service ? "Sugestão da semana para seus stories • " + service[0] +
      " por " + money(service[1]) + ". Quer saber quais horários estão livres? Chame a gente no WhatsApp!" : "Cadastre um serviço para receber uma sugestão.";
  }
  if (/receita|valor|fatur/.test(q))
    return (
      "Previsão para " +
      (tomorrow ? "amanhã" : "hoje") +
      " incluindo pendentes • " +
      money(list.reduce((v, a) => v + D.services[a.s][1], 0))
    );
  if (/agenda|horário|cliente|hoje|amanh/.test(q))
    return (
      fmt(date(+tomorrow)) +
      " • " +
      list.length +
      " reservas\n" +
      list
        .map(
          (a) =>
            a.t +
            " · " +
            a.n +
            " · " +
            D.services[a.s][0] +
            (a.wait ? " (pendente)" : ""),
        )
        .join("\n")
    );
  return "Use uma das sugestões abaixo para testar.";
}
function talk(m) {
  let c = guest(),
    q = m.trim().toLowerCase();
  if (!q) return;
  D.owner ??= [];
  if (mode === 3) D.owner.push([0, m], [1, admin(q)]);
  else {
    c.msg.push([0, m]);
    D.chat = [c, ...D.chat.filter((x) => x !== c)];
    if (!D.on || c.human || /respons[aá]vel|human[oa]|desconto|negociar|reclama[çc]|falar com (algu[eé]m|uma pessoa|atendente)/.test(q)) {
      c.pending = c.human = true;
      D.owner.push([
        1,
        c.n + " aguarda atendimento. Abra Conversas na Gestão.",
      ]);
      c.msg.push([1, "Mensagem encaminhada para atendimento manual."]);
    } else c.msg.push([1, autoReply(c, q)]);
  }
  render();
}
function autoReply(c, q) {
  let i = D.services.findIndex((s) => q.includes(s[0].toLowerCase()));
  if (q === "confirmar" && c.pick) {
    let t = c.pick;
    c.pick = null;
    if (!slots(c).includes(t))
      return "Esse horário ficou indisponível. Escolha outro.";
    let d = iso(date(+!!c.tom)),
      msg = D.services[c.s][0] + " · " + fmt(date(+!!c.tom)) + " às " + t;
    D.book.push({ d, t, n: c.n, s: c.s });
    D.owner.push([1, "Nova reserva • " + c.n + "\n" + msg]);
    c.s = null;
    c.tom = false;
    return "Reserva confirmada! " + msg;
  }
  c.pick = null;
  if (i >= 0) c.s = i;
  if (q === "outros serviços") c.s = null;
  if (q.includes("amanh")) c.tom = true;
  if (q === "hoje") c.tom = false;
  if (c.s == null)
    return (
      "Escolha um serviço abaixo.\n" +
      D.services.map((s) => s[0] + " · " + money(s[1])).join("\n")
    );
  let [n, v, t] = D.services[c.s],
    times = slots(c),
    desc = n + " · " + money(v) + " · " + t + " min\n" + fmt(date(+!!c.tom));
  if (times.includes(q)) {
    c.pick = q;
    return desc + " às " + q + ". Posso confirmar?";
  }
  return (
    desc +
    (times.length
      ? " • Escolha um horário disponível abaixo."
      : " • Sem vagas. Tente outro dia.")
  );
}
function roleBar() {
  if (merchant)
    return `<div class=rolebar><b class="word flex"><img src="/192.png?v=loja" width=32 alt="">Bairro.IA</b><span style="font-size:13px" role=status id=syncStatus>${esc(syncLabel)}</span><button class=primary onclick="exitAccount()">Sair</button></div>`;
  return `<div class=rolebar>${logo}<a href="#inicio">Sair</a></div>`;
}
function render() {
  baseRender();
  let article = document.querySelector("article").innerHTML;
  let pending = D.chat.filter((c) => c.pending).length;
  let navs = ["Início", "Agenda", "Mensagens", "WhatsApp", "Mais"];
  root.innerHTML =
    roleBar() +
    "<div class=workspace>" +
    `
 <header><div class=flex><img class=avatar src="${firms[b].type === "Barbearia" ? "barber" : "salon"}.jpg" alt=""><b>${esc(businesses[b])}</b></div><button class=link onclick="startTour()">${I("sparkles")} Ver guia</button></header>
 <nav class=dock>${navs.map((n, i) => `<button class="${(mode === 3 ? 3 : mode || page > 2 ? 4 : page) === i ? "current" : ""}" onclick="${i === 4 ? "more()" : i === 3 ? "switchTo(3)" : "go(" + i + ")"}">${I(["layout-dashboard", "calendar-days", "messages-square", "message-circle", "more-horizontal"][i])}${n}</button>`).join("")}</nav>
 <div class=screen>${
   mode || page
     ? '<button class="link back" onclick="go(0)">← Voltar ao início</button>' +
       article
     : `
 <div class="spread welcome"><div><h1>Olá, ${esc(firms[b].owner)}!</h1><p>${fmt(date())}</p></div><button class=cta id=newBooking onclick="edit()">${I("plus")} Agendar</button></div>
 <div class=ownergrid><div>
 <div id=hero style="background-image:linear-gradient(95deg,#06382ff7 10%,#06382fd9 45%,#09352b33),url(${firms[b].type === "Barbearia" ? "barber" : "salon"}.jpg)">
 <span class=tag>${D.on ? "● Assistente ativa" : "Assistente pausada"}</span>
 <h2>Resolva pelo WhatsApp</h2><p>Consulte sua agenda ou bloqueie horários com uma mensagem.</p>
 <button class=primary onclick="switchTo(3)">${I("message-circle")} Testar conversa ${I("arrow-right")}</button></div>
 <button id=inbox class=spread onclick="go(2)"><span class=tile>${I("messages-square")}</span><span class=grow>${pending ? (pending === 1 ? "1 pessoa aguarda resposta" : pending + " pessoas aguardam resposta") : "Mensagens em dia"}<small>${pending ? "Toque para responder" : "Abrir conversas"}</small></span>${I("chevron-right")}</button>
 <section id=summary><h2>Resumo de hoje</h2><div class=spread><div><strong>${A.length}</strong><small>Agendamentos</small></div><div><strong>${money(A.reduce((v, a) => v + D.services[a.s][1], 0))}</strong><small>Previsão com pendentes</small></div></div></section></div>
 <div id=daily>${agenda()}</div></div>`
 }</div>` +
    "</div>";
  if (!page && !mode && !localStorage["guide4" + b]) startTour();
}
function more() {
  show(
    "Mais opções",
    [
      "Minha vitrine · visão do cliente",
      "Testar como cliente",
      "Meus clientes",
      "Serviços e preços",
      D.on ? "Pausar assistente" : "Ativar assistente",
      "Instalar no celular",
      "Rever guia",
    ]
      .map(
        (n, i) =>
          '<button class="row spread" onclick="modal.close();' +
          [
            "switchTo(1)",
            "switchTo(2)",
            "go(3)",
            "go(4)",
            "toggleBot()",
            "installApp()",
            "startTour()",
          ][i] +
          '">' +
          n +
          I("chevron-right") +
          "</button>",
      )
      .join(""),
  );
}
function toggleBot() {
  if (
    confirm(
      D.on
        ? "Pausar as respostas automáticas? Você precisará responder aos clientes."
        : "Ativar respostas automáticas?",
    )
  ) {
    D.on = !D.on;
    render();
  }
}
const steps = [
  ["Início", "Como está seu dia?", "Confira as reservas e a receita prevista. Se alguém pedir um horário no balcão, toque em Agendar para incluir na mesma agenda."],
  ["Agenda", "Cabe mais um atendimento?", "Veja a duração dos serviços antes de prometer um horário. Toque em uma reserva para confirmar, remarcar ou cancelar."],
  ["Mensagens", "Quem ficou esperando?", "Veja as conversas pendentes e responda no intervalo. Assim você retoma cada pedido sem precisar procurar a última mensagem."],
  ["WhatsApp", "Surgiu um imprevisto?", "Na conversa simulada, consulte a agenda de amanhã ou bloqueie um horário. Você decide antes de confirmar a mudança."],
  ["Mais", "Quanto custa e quanto tempo leva?", "Em Mais, abra Minha vitrine e toque em Ver como cliente. As fotos, os preços e a duração ajudam a escolher sem esperar sua resposta."],
];
let target, step, tourTimer, paused;
const tip = document.createElement("div");
tip.id = "guide";
tip.role = "dialog";
tip.setAttribute("aria-modal", "true");
tip.setAttribute("aria-labelledby", "tiptitle");
tip.hidden = true;
document.body.append(tip);
function startTour() {
  localStorage["guide4" + b] = "seen";
  root.inert = true;
  step = 0;
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  tip.innerHTML = `<div class=spread><b id=guideCount></b><button class=link onclick="finishGuide()">Pular guia</button></div>
    <progress max="5" aria-label="Progresso do guia"></progress>
    <div aria-live="polite" aria-atomic="true"><h2 id=tiptitle></h2><p></p></div>
    <div class=guideActions><button onclick="guideStep(-1)">Voltar</button>
    <button onclick="toggleTour()"></button><button class=cta onclick="guideStep(1)"></button></div>`;
  tip.hidden = false;
  guideStep(0);
  tip.querySelector(".link").focus({ preventScroll:true });
}
function toggleTour() {
  paused = !paused;
  scheduleStep();
}
function scheduleStep() {
  clearTimeout(tourTimer);
  const control = tip.querySelector(".guideActions button:nth-child(2)");
  control.hidden = step === steps.length - 1;
  control.textContent = paused ? "Continuar" : "Pausar";
  if (!paused && !control.hidden && !document.hidden)
    tourTimer = setTimeout(() => guideStep(1), 12000);
}
function guideStep(delta) {
  if (tip.hidden) return;
  step = Math.max(0, step + delta);
  if (step === steps.length) return finishGuide();
  if (step === 4) switchTo(1);
  else if (step === 3) switchTo(3);
  else go(step);
  target = document.querySelector(".dock .current");
  target.classList.add("focusTip");
  const [name, title, desc] = steps[step];
  tip.querySelector("#guideCount").textContent = (step + 1) + " de 5 · " + name;
  tip.querySelector("progress").value = step + 1;
  tip.querySelector("h2").textContent = title;
  tip.querySelector("p").textContent = desc;
  tip.querySelector(".guideActions button").disabled = !step;
  tip.querySelector(".cta").textContent = step === 4 ? "Explorar vitrine" : "Próximo";
  tip.scrollTop = 0;
  scheduleStep();
  placeTip();
  if (!tip.contains(document.activeElement)) tip.querySelector(".cta").focus({preventScroll:true});
}
function placeTip() {
  if (tip.hidden || !target) return;
  const r = target.getBoundingClientRect();
  const above = r.top > innerHeight - r.bottom;
  tip.style.maxHeight = Math.max(100, (above ? r.top : innerHeight - r.bottom) - 24) + "px";
  tip.style.top = (above ? r.top - tip.offsetHeight - 14 : r.bottom + 14) + "px";
  tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8,
    r.left + (r.width - tip.offsetWidth) / 2)) + "px";
}
function finishGuide() {
  clearTimeout(tourTimer);
  target?.classList.remove("focusTip");
  tip.hidden = true;
  root.inert = false;
  scrollTo(0, 0);
  document.querySelector(".dock .current")?.focus({preventScroll:true});
}
document.addEventListener("visibilitychange", () => {
  if (!tip.hidden) scheduleStep();
});
new ResizeObserver(placeTip).observe(tip);
addEventListener("resize", placeTip);
addEventListener("keydown", (e) => {
  if (tip.hidden) return;
  if (e.key === "Escape") finishGuide();
  else if (e.key === "Tab") {
    const buttons = tip.querySelectorAll("button:not(:disabled):not([hidden])");
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
});
