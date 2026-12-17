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
  root.innerHTML = `<div class=console><div class=rail>${logo}<small>ÁREA DOS SÓCIOS</small>${sections.map((n, i) => `<button class="${i === v ? "chosen" : ""}" onclick="panel(${i})">${I(["layout-dashboard", "scissors", "wallet", "users", "messages-square"][i])}${n}</button>`).join("")}<a href="/">← Página de vendas</a></div><div class=desk><header><b>Demonstração • Dados fictícios</b><div class=flex><b>${partners[partner]}</b><button class=cta onclick="signOut()">Sair</button></div></header><div class="spread title"><h1>${sections[v]}</h1><div class=flex>${[0, 2, 4].includes(v) ? selector : ""}<button class=cta onclick="signup(0)">+ Empresa</button></div></div>${content}</div></div>`;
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
    `<p>${esc(f.type)} • ${esc(f.city)}<br>${esc(f.owner)} • ${esc(f.tel)}<br>${esc(f.email)}<br>CNPJ • ${esc(f.doc || "Não informado")}</p><p>${tier[f.plan]} • ${money(plans[f.plan])}/mês • ${f.status}<br>Desde ${br(f.start)} • ${partners[f.seller] || "Site"}</p><div class=chips><button onclick="signup(0,${i})">Editar</button><button onclick="updateFirm(${i},'status')">${f.status === "Ativa" ? "Cancelar" : "Reativar"} assinatura</button><button onclick="localStorage.shop=${i};location.assign('/#loja')">Ver loja</button></div>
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

panel();
