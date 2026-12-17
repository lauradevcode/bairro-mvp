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
    `<p>Login de demonstração. Use o e-mail da loja cadastrada neste navegador e o código de teste 1234.</p><br><form onsubmit="event.preventDefault();enter(this)"><label>E-mail<input type=email name=email value="loja1@example.com" required></label><label>Código de teste<input name=pin required inputmode=numeric maxlength=4></label><p id=warning></p><button class=cta>Entrar</button></form><button class=link onclick="signup(0)">Cadastrar minha empresa</button>`,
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
      seller: isPartnerPage ? partner : -1,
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
    (isPartnerPage ? partners[partner] : "Site") +
      " • Cadastro atualizado • " +
      f.name,
  );
  modal.close();
  if (isPartnerPage) {
    panel();
    detail(i);
  } else
    show(
      "Contratação simulada",
      `<p>${esc(f.name)} • ${tier[f.plan]} • ${money(plans[f.plan])}/mês. A primeira mensalidade ficou em aberto.</p><p>Login de teste com ${esc(f.email)} e código 1234.</p><br><button class=cta onclick="openStore(${i})">Abrir meu negócio</button>`,
    );
}
firms.forEach((f, i) => (businesses[i] = f.name));
const isPartnerPage = location.pathname === "/admin";
if (!isPartnerPage) {
  window.onhashchange = route;
  route();
} else {
  startAdmin();
}
