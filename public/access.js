const requestSession = (method = "GET", body, query = "") =>
  fetch("/api/session" + query, {
    method,
    cache: "no-store",
    headers: { "X-Bairro": "1", "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
async function signOut() {
  modal.close();
  root.textContent = "Encerrando sessão…";
  try {
    await requestSession("DELETE");
    location.replace("/admin");
  } catch {
    root.textContent =
      "Sem conexão. Reconecte e recarregue para encerrar a sessão.";
  }
}
async function startAdmin() {
  document.title = "Bairro • Acesso dos sócios";
  root.innerHTML = `<div style="display:grid;place-items:center;min-height:100dvh;background:#103a31;padding:18px"><section class="partner-login"><a class="word flex" href="/"><img width=38 src="/192.png" alt="">Bairro</a><h1>Área dos sócios</h1><p>Entre com sua conta individual.</p><form id=gate method=post><label>E-mail<input type=email name=email autocomplete=username required></label><label>Senha<input type=password name=password autocomplete=current-password required></label><button class=cta disabled>Entrar no painel</button><p role=status aria-live=polite>Verificando acesso…</p></form><button class=link onclick="accountDialog('recover')">Esqueci minha senha</button><a href="/">← Voltar ao site</a></section></div>`;
  const form = document.getElementById("gate"),
    message = form.querySelector("p"),
    button = form.querySelector("button");
  passwordTools(form, true);
  async function load(credentials) {
    button.disabled = true;
    try {
      let r = credentials
        ? await requestSession("POST", credentials)
        : await requestSession();
      if (credentials && r.ok) r = await requestSession();
      if (!r.ok || !r.headers.get("Content-Type")?.includes("javascript")) {
        message.textContent =
          r.status === 503
            ? {
                project: "Confira o projeto e a chave pública na Vercel.",
                missing:
                  "BAIRRO_PARTNER_IDS ausente neste deploy. Confira Production e faça Redeploy.",
                limit: "BAIRRO_PARTNER_IDS aceita no máximo três UIDs.",
                format:
                  "Use somente os UIDs de Authentication → Users, separados por vírgula.",
                duplicate: "Há UIDs repetidos em BAIRRO_PARTNER_IDS.",
              }[await r.text()] || "Configuração do servidor pendente."
            : r.status === 429
              ? "Muitas tentativas. Aguarde alguns minutos."
              : r.status === 401 || r.status === 403
                ? credentials
                  ? "Conta sem acesso ou credenciais incorretas."
                  : ""
                : "Serviço indisponível. Tente novamente.";
        button.disabled = r.status === 503;
        return;
      }
      if (credentials) await offerSave(form, credentials);
      const script = document.createElement("script");
      script.textContent = await r.text();
      document.body.append(script);
      script.remove();
      const verify = async () => {
        try {
          if ((await requestSession("GET", null, "?check=1")).status === 204)
            return;
        } catch {}
        location.replace("/admin");
      };
      setInterval(verify, 60000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) verify();
      });
      window.addEventListener("pageshow", (e) => {
        if (e.persisted) location.reload();
      });
    } catch {
      message.textContent = "Verifique sua conexão e tente novamente.";
      button.disabled = false;
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    if (button.disabled) return;
    message.textContent = "Entrando…";
    const values = Object.fromEntries(new FormData(form));

    load(values);
  };
  await load();
}

let merchant = null;
function login() {
  accountDialog("login");
}
function accountDialog(action, plan = 0, email = "") {
  const create = action === "signup",
    recover = action === "recover",
    reset = action === "reset";
  const title = {
    login: "Entrar no meu negócio",
    signup: "Criar conta",
    recover: "Recuperar senha",
    reset: "Nova senha",
  }[action];
  show(
    title,
    `<form id=accountForm method=post>
 ${
   create
     ? `<label>Empresa<input name=name maxlength=70 required></label><label>Responsável<input name=owner maxlength=70 required></label>
 <label>Segmento<select name=type><option>Barbearia</option><option>Salão e estética</option></select></label>
 <label>Plano simulado<select name=plan>${tier.map((n, i) => "<option value=" + i + " " + (i === plan ? "selected" : "") + ">" + n + "</option>").join("")}</select></label>`
     : ""
 }
 <label>E-mail<input type=email name=email autocomplete=username required value="${esc(email)}"></label>
 ${reset ? "<label>Código recebido por e-mail<input name=code autocomplete=one-time-code inputmode=numeric required></label>" : ""}
 ${recover ? "" : `<label>${create || reset ? "Senha de pelo menos 10 caracteres" : "Senha"}<input type=password name=password autocomplete="${create || reset ? "new-password" : "current-password"}" minlength=${create || reset ? 10 : 1} required></label>`}
 <button class=cta>${recover ? "Enviar código" : reset ? "Salvar senha" : create ? "Criar conta" : "Entrar"}</button><p role=status></p></form>
 ${action === "login" ? '<button class=link onclick="accountDialog(\'recover\')">Esqueci minha senha</button><button class=link onclick="signup(0)">Cadastrar empresa</button>' : ""}`,
  );
  modal.scrollTop = 0;
  const form = modal.querySelector("form");
  passwordTools(form, action === "login");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector(".cta"),
      status = form.querySelector("p"),
      values = Object.fromEntries(new FormData(form));
    btn.disabled = true;
    status.textContent = "Aguarde…";
    try {
      const r = await requestAccount({ action, ...values });
      if (!form.isConnected) return;
      if (!r.ok) {
        status.textContent =
          r.status === 503
            ? "Conexão com o Supabase pendente."
            : r.status === 429
              ? "Muitas tentativas. Aguarde alguns minutos."
              : reset
                ? "Confira o código ou solicite outro."
                : "Confira os dados e a confirmação do e-mail.";
        return;
      }
      if (recover) return accountDialog("reset", 0, values.email);
      if (create || reset)
        return show(
          create ? "Confira seu e-mail" : "Senha alterada",
          create
            ? "Se o cadastro estiver disponível, confirme o e-mail e entre. A assinatura é simulada, sem cobrança."
            : "Entre novamente com a nova senha.",
        );
      await offerSave(form, values);
      modal.close();
      location.replace("/#conta");
    } catch {
      status.textContent = "Verifique sua conexão.";
    } finally {
      btn.disabled = false;
    }
  };
}
function requestAccount(body, method = body ? "POST" : "GET") {
  return fetch("/api/account", {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", "X-Bairro": "1" },
    body: body && JSON.stringify(body),
  });
}
async function restoreAccount() {
  root.textContent = "Verificando sua conta…";
  try {
    const r = await requestAccount();
    if (!r.ok) throw Error();
    const p = await r.json();
    if (location.hash !== "#conta") return;
    merchant = p;
    const i = firms.length;
    firms.push({ ...p, status: "Ativa", users: [{ enabled: true }] });
    data[i] = JSON.parse(sessionStorage.getItem("loja:" + p.id) || "null");
    openStore(i);
    history.replaceState(null, "", "/#conta");
    const check = async () => {
      try {
        const res = await requestAccount();
        if (res.ok && (await res.json()).id === p.id) return;
      } catch {}
      location.replace("/");
    };
    setInterval(check, 60000);
    addEventListener("pageshow", (e) => {
      if (e.persisted) location.reload();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) check();
    });
  } catch {
    merchant = null;
    history.replaceState(null, "", "/");
    landing("");
    login();
  }
}
async function exitAccount() {
  try {
    await requestAccount(null, "DELETE");
    sessionStorage.removeItem("loja:" + merchant.id);
    location.replace("/");
  } catch {
    show("Sem conexão", "Reconecte para encerrar a sessão.");
  }
}

function passwordTools(form, login) {
  const field = form.elements.password;
  if (!field) return;
  field.id = form.id + "-password";
  field.spellcheck = false;
  field.autocapitalize = "off";
  const supported = !!(
    window.PasswordCredential && navigator.credentials?.store
  );
  const controls = document.createElement("div");
  controls.className = "password-tools";
  controls.innerHTML = `<button type="button" aria-controls="${field.id}">Mostrar senha</button>
 <span class="sr-feedback" role="status" aria-live="polite"></span>`;
  if (login)
    controls.insertAdjacentHTML(
      "beforeend",
      supported
        ? '<label><input type="checkbox">Salvar senha no navegador</label><small>Use apenas em dispositivo pessoal.</small>'
        : "<small>Para salvar a senha, use a opção Salvar do navegador após entrar.</small>",
    );
  field.closest("label").after(controls);
  const toggle = controls.querySelector("button");
  function reveal(show) {
    field.type = show ? "text" : "password";
    toggle.textContent = show ? "Ocultar senha" : "Mostrar senha";
    controls.querySelector("span").textContent = show
      ? "Senha visível"
      : "Senha oculta";
  }
  toggle.onclick = () => reveal(field.type === "password");
  form.addEventListener("submit", () => reveal(false), true);
}
async function offerSave(form, values) {
  if (!form.querySelector(".password-tools input:checked")) return;
  try {
    await navigator.credentials.store(
      new PasswordCredential({ id: values.email, password: values.password }),
    );
  } catch {
    /* O preenchimento automático nativo continua disponível. */
  }
}
