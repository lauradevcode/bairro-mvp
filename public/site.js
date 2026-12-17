const logo =
    '<a class="word flex" href="#inicio"><img src=192.png width=37>Bairro</a>',
  plans = [149, 199],
  tier = ["Essencial", "Equipe"],
  partners = ["Sócio 1", "Sócio 2", "Sócio 3"];
let partner = 0,
  view = 0,
  period = 0;
const month = (o) => {
    let d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + o);
    return iso(d).slice(0, 7);
  },
  pretty = (m) =>
    new Date(m + "-01T12:00").toLocaleDateString("pt-BR", {
      month: "short",
      year: "2-digit",
    }),
  br = (s) => s.split("-").reverse().join("/");
const firms =
  JSON.parse(localStorage.b4firms || "null") ||
  [
    ...businesses,
    "Estúdio Jade",
    "Barbearia Norte",
    "Bella Luz",
    "Casa da Barba",
    "Studio Pérola",
    "Corte 27",
    "Lírio Estética",
    "Barba & Cia",
    "Espaço Dália",
    "Nilo Barber",
  ].map((name, i) => {
    let plan = i % 2,
      start = month(Math.floor(i / 2) - 5),
      owner = [
        "João",
        "Camila",
        "Jade",
        "Bruno",
        "Renata",
        "Pedro",
        "Ana",
        "Carlos",
        "Paula",
        "Marcos",
        "Lia",
        "Nilo",
      ][i];
    return {
      name,
      owner,
      email: "loja" + (i + 1) + "@example.com",
      tel: "(11) 0000-00" + (10 + i),
      city: ["São Paulo", "Curitiba", "Campinas"][i % 3],
      doc: "Fictício " + (100 + i),
      type: i === 0 || (i > 1 && i % 2) ? "Barbearia" : "Salão e estética",
      plan,
      start: start + "-01",
      status: i === 6 ? "Cancelada" : "Ativa",
      seller: i % 3,
      users: [{ name: owner, enabled: true }],
      bills: Array.from({ length: 1 - Math.floor(i / 2) + 5 }, (_, k) => ({
        m: month(k + Math.floor(i / 2) - 5),
        amount: plans[plan],
        state: "Pago",
      }))
        .filter((x) => i !== 6 || x.m < month(0))
        .map((x) => ({
          ...x,
          state: x.m === month(0) && [2, 7].includes(i) ? "Em aberto" : "Pago",
        })),
    };
  });
let events = JSON.parse(localStorage.b4events || "[]");
function persist(msg) {
  if (msg) events.unshift(new Date().toLocaleString("pt-BR") + " • " + msg);
  localStorage.b4firms = JSON.stringify(firms);
  localStorage.b4events = JSON.stringify(events);
}
function route() {
  modal.close();
  if (!tip.hidden) finishGuide();
  scrollTo(0, 0);
  let h = location.hash.slice(1);
  if (h === "admin") {
    panel();
    return;
  }
  if (h === "loja") {
    openStore(b);
    return;
  }
  landing(h);
}
function openStore(i) {
  let f = firms[i];
  if (!f || f.status === "Cancelada" || !f.users[0].enabled) {
    if (!root.innerHTML) {
      history.replaceState(null, "", "#inicio");
      route();
    }
    show("Acesso indisponível", "Conta desativada ou assinatura cancelada.");
    return false;
  }
  b = i;
  modal.close();
  history.replaceState(null, "", "#loja");
  businesses[i] = f.name;
  if (!data[i]) {
    let d = structuredClone(data[f.type === "Barbearia" ? 0 : 1]);
    Object.assign(d, {
      names: [],
      book: [],
      chat: [],
      owner: [],
      blocks: [],
      action: null,
      on: true,
    });
    data[i] = d;
  }
  go(0);
  return true;
}
function demo() {
  if (!openStore(0)) return;
  if (!tip.hidden) finishGuide();
  switchTo(1);
}
function login() {
  show(
    "Entrar no meu negócio",
    `<p>Login de demonstração. Use o e-mail da loja cadastrada neste navegador e o código de teste 1234.</p><br><form onsubmit="event.preventDefault();enter(this)"><label>E-mail<input type=email name=email value="loja1@example.com" required></label><label>Código de teste<input name=pin required inputmode=numeric maxlength=4></label><p id=warning></p><button class=cta>Entrar</button></form><button class=link onclick="signup(0)">Cadastrar minha empresa</button><a class="row spread" href="#admin">Área dos sócios · Administração ${I("arrow-right")}</a>`,
  );
}
function enter(f) {
  let i = firms.findIndex((x) => x.email === f.email.value.toLowerCase());
  if (i < 0 || f.pin.value !== "1234")
    return (warning.textContent = "Confira o e-mail e o código de teste.");
  openStore(i);
}
function fields(f) {
  return (
    ["name", "owner", "email", "tel", "city", "doc"]
      .map(
        (k, i) =>
          `<label>${["Empresa", "Responsável", "E-mail", "WhatsApp", "Cidade", "CNPJ (opcional)"][i]}<input name=${k} value="${esc(f[k] || "")}" maxlength=70 type=${i === 2 ? "email" : "text"} ${i < 5 ? "required" : ""}></label>`,
      )
      .join("") +
    `<label>Segmento<select name=type><option>Barbearia</option><option ${f.type === "Salão e estética" ? "selected" : ""}>Salão e estética</option></select></label><label>Plano<select name=plan>${tier.map((n, i) => "<option value=" + i + " " + (f.plan == i ? "selected" : "") + ">" + n + " • " + money(plans[i]) + "/mês</option>").join("")}</select></label>`
  );
}
function signup(plan, i = -1) {
  show(
    i < 0 ? "Cadastrar empresa" : "Editar empresa",
    `<p>Use dados fictícios. Nenhum pagamento real será feito.</p><br><form onsubmit="event.preventDefault();register(this,${i})">${fields(firms[i] || { plan })}<p id=warning></p><button class=cta>${i < 0 ? "Simular contratação" : "Salvar alterações"}</button></form>`,
  );
  modal.scrollTop = 0;
}
function register(form, i) {
  let f = Object.fromEntries(new FormData(form));
  f.plan = +f.plan;
  f.email = f.email.toLowerCase();
  if (
    firms.some((x, j) => i !== j && x.email === f.email) ||
    !f.name.trim() ||
    !f.owner.trim()
  )
    return (warning.textContent = "Confira os nomes e use um e-mail único.");
  if (i < 0) {
    i = firms.length;
    firms.push({
      ...f,
      start: iso(date()),
      status: "Ativa",
      seller: location.hash === "#admin" ? partner : -1,
      users: [{ name: f.owner, enabled: true }],
      bills: [{ m: month(0), state: "Em aberto", amount: plans[f.plan] }],
    });
  } else {
    if (!f.plan && firms[i].users.length > 1)
      return (warning.textContent = "Esta empresa possui mais de um usuário.");
    Object.assign(firms[i], f);
    firms[i].users[0].name = f.owner;
  }
  businesses[i] = f.name;
  persist(
    (location.hash === "#admin" ? partners[partner] : "Site") +
      " • Cadastro atualizado • " +
      f.name,
  );
  modal.close();
  if (location.hash === "#admin") {
    panel();
    detail(i);
  } else
    show(
      "Contratação simulada",
      `<p>${esc(f.name)} • ${tier[f.plan]} • ${money(plans[f.plan])}/mês. A primeira mensalidade ficou em aberto.</p><p>Login de teste com ${esc(f.email)} e código 1234.</p><br><button class=cta onclick="openStore(${i})">Abrir meu negócio</button>`,
    );
}
const sections = [
    "Visão geral",
    "Empresas",
    "Financeiro",
    "Usuários",
    "Sócios",
  ],
  sum = (a) => a.reduce((s, x) => s + x.amount, 0);
function panel(v = view) {
  view = v;
  let m = month(period),
    active = firms.filter((f) => f.status === "Ativa"),
    bills = firms.flatMap((f, i) => f.bills.map((x) => ({ ...x, i }))),
    cur = bills.filter((x) => x.m === m),
    paid = cur.filter((x) => x.state === "Pago"),
    due = cur.filter((x) => x.state === "Em aberto"),
    fresh = firms.filter((f) => f.start.startsWith(m));
  let card = (label, val, s) =>
    `<section><small>${label}</small><h1>${val}</h1><small>${s}</small></section>`;
  let rows = (list, fn) =>
    list.map(fn).join("") || "<p>Nenhum registro neste período.</p>";
  let item = (i, a, z, y, act = "detail(" + i + ")") =>
    `<button class="row record" onclick="${act}"><span class=grow>${esc(firms[i].name)}<small>${esc(a)}</small></span><span>${esc(z)}</span><span class="tag ${/aberto|Cancelada|Inativo/.test(y) ? "wait" : ""}">${y}</span>${I("chevron-right")}</button>`;
  let payments = (l) =>
    rows(l, (x) => item(x.i, pretty(x.m), money(x.amount), x.state));
  let history = Array.from({ length: 6 }, (_, i) => {
    let n = month(period + i - 5);
    return {
      n,
      total: sum(bills.filter((x) => x.m === n && x.state === "Pago")),
    };
  });
  let stats = `<div class=stats>${card("Receita mensal recorrente", money(active.reduce((s, f) => s + plans[f.plan], 0)), active.length + " contratos ativos hoje")}${card("Recebido", money(sum(paid)), paid.length + " mensalidades pagas")}${card("Em aberto", money(sum(due)), due.length + " cobranças")}${card("Novas vendas", fresh.length, pretty(m) + " • assinaturas")}</div>`;
  let selector = `<select aria-label="Mês de referência" onchange="period=+this.value;panel()">${historyLabels()}</select>`;
  let chart = `<section><h2>Mensalidades recebidas</h2><p>Por mês de referência</p><div class=bars>${history.map((x) => `<div><b>${money(x.total)}</b><div style="height:${Math.max(2, (130 * x.total) / Math.max(1, ...history.map((y) => y.total)))}px"></div>${pretty(x.n).split(".")[0]}</div>`).join("")}</div></section>`;
  let search =
    '<input placeholder="Buscar empresa, contato ou usuário" oninput="filterList(this.value)">';
  let content = [
    stats +
      `<div class=twocol>${chart}<section><div class="spread bar"><h2>Em aberto</h2><button class=link onclick="panel(2)">Financeiro →</button></div>${payments(due)}</section></div><section><h2>Novas assinaturas</h2>${rows(fresh.slice().reverse(), (f) => item(firms.indexOf(f), br(f.start) + " • " + (partners[f.seller] || "Site"), tier[f.plan], f.status))}</section>`,
    "<section>" +
      search +
      rows(
        firms
          .map((f, i) =>
            item(
              i,
              f.owner +
                " • " +
                f.city +
                " • " +
                f.email +
                " • " +
                f.tel +
                " • " +
                f.doc,
              tier[f.plan],
              f.status,
            ),
          )
          .reverse(),
        (s) => s,
      ) +
      "</section>",
    stats +
      "<section><h2>Cobranças de " +
      pretty(m) +
      "</h2><p>Abra uma empresa para registrar ou desfazer um pagamento. Valores agrupados pela referência da mensalidade.</p>" +
      payments(cur) +
      "</section>",
    "<section>" +
      search +
      firms
        .map((f, i) =>
          f.users
            .map((u) =>
              item(
                i,
                u.name + " • " + f.email,
                u === f.users[0] ? "Titular" : "Equipe",
                u.enabled ? "Ativo" : "Inativo",
              ),
            )
            .join(""),
        )
        .join("") +
      "</section>",
    "<section><h2>Vendas por origem • " +
      pretty(m) +
      "</h2>" +
      [...partners, "Site"]
        .map((p, i) => {
          let a = fresh.filter((f) => f.seller === (i === 3 ? -1 : i));
          return (
            '<div class="row spread"><b>' +
            p +
            "</b>" +
            a.length +
            " contratos • " +
            money(a.reduce((s, f) => s + f.bills[0].amount, 0)) +
            "</div>"
          );
        })
        .join("") +
      "</section><section><h2>Histórico de alterações</h2>" +
      rows(events, (e) => "<div class=row>" + esc(e) + "</div>") +
      "</section>",
  ][v];
  root.innerHTML = `<div class=console><div class=rail>${logo}<small>ÁREA DOS SÓCIOS</small>${sections.map((n, i) => `<button class="${i === v ? "chosen" : ""}" onclick="panel(${i})">${I(["layout-dashboard", "scissors", "wallet", "users", "messages-square"][i])}${n}</button>`).join("")}<a href="#inicio">← Página de vendas</a></div><div class=desk><header><b>Demonstração • Dados fictícios</b><select aria-label="Perfil do sócio" onchange="partner=+this.value;panel()">${partners.map((p, i) => "<option value=" + i + " " + (i === partner ? "selected" : "") + ">" + p + "</option>").join("")}</select></header><div class="spread title"><h1>${sections[v]}</h1><div class=flex>${[0, 2, 4].includes(v) ? selector : ""}<button class=cta onclick="signup(0)">+ Empresa</button></div></div>${content}</div></div>`;
}
function historyLabels() {
  return Array.from(
    { length: 6 },
    (_, i) =>
      "<option value=" +
      -i +
      " " +
      (period === -i ? "selected" : "") +
      ">" +
      pretty(month(-i)) +
      "</option>",
  ).join("");
}
function filterList(q) {
  document
    .querySelectorAll(".record")
    .forEach(
      (r) =>
        (r.style.display = r.textContent.toLowerCase().includes(q.toLowerCase())
          ? ""
          : "none"),
    );
}
function detail(i) {
  let f = firms[i];
  show(
    f.name,
    `<p>${esc(f.type)} • ${esc(f.city)}<br>${esc(f.owner)} • ${esc(f.tel)}<br>${esc(f.email)}<br>CNPJ • ${esc(f.doc || "Não informado")}</p><p>${tier[f.plan]} • ${money(plans[f.plan])}/mês • ${f.status}<br>Desde ${br(f.start)} • ${partners[f.seller] || "Site"}</p><div class=chips><button onclick="signup(0,${i})">Editar</button><button onclick="updateFirm(${i},'status')">${f.status === "Ativa" ? "Cancelar" : "Reativar"} assinatura</button><button onclick="openStore(${i})">Ver loja</button></div>
 <h3>Usuários</h3>${f.users.map((u, j) => `<div class="row spread">${esc(u.name)}<button class=link onclick="updateFirm(${i},'user',${j})">${u.enabled ? "Desativar" : "Ativar"}</button></div>`).join("")}
 ${f.plan && f.users.length < 3 ? '<button class=link onclick="updateFirm(' + i + ',&quot;add&quot;)">+ Adicionar usuário</button>' : ""}
 <h3>Mensalidades</h3>${f.bills
   .map(
     (x, j) =>
       `<div class="row spread"><span>${pretty(x.m)} • ${money(x.amount)}<small>${x.state}</small></span><button class=link onclick="updateFirm(${i},'bill',${j})">${x.state === "Pago" ? "Desfazer" : "Registrar pagamento"}</button></div>`,
   )
   .reverse()
   .join("")}`,
  );
  modal.scrollTop = 0;
}
function updateFirm(i, action, j) {
  let f = firms[i],
    msg;
  if (action === "add") {
    let name = prompt("Nome fictício do usuário")?.trim();
    if (!name) return;
    f.users.push({ name, enabled: true });
    msg = "Usuário criado • " + name;
  }
  if (action === "user") {
    let u = f.users[j];
    u.enabled = !u.enabled;
    msg = u.name + (u.enabled ? " ativado" : " desativado");
  }
  if (action === "status") {
    if (
      !confirm("Alterar assinatura? As mensalidades existentes serão mantidas.")
    )
      return;
    f.status = f.status === "Ativa" ? "Cancelada" : "Ativa";
    msg = "Assinatura • " + f.status;
  }
  if (action === "bill") {
    let x = f.bills[j];
    if (!confirm("Alterar o pagamento simulado de " + money(x.amount) + "?"))
      return;
    x.state = x.state === "Pago" ? "Em aberto" : "Pago";
    msg = pretty(x.m) + " • " + x.state + " • " + money(x.amount);
  }
  persist(partners[partner] + " • " + f.name + " • " + msg);
  panel();
  detail(i);
}
firms.forEach((f, i) => (businesses[i] = f.name));
window.onhashchange = route;
route();
