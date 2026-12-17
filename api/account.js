const cookieName = "__Host-bairro-store";
const sendCookie = (res, token = "", ttl = 0) =>
  res.setHeader(
    "Set-Cookie",
    cookieName +
      "=" +
      token +
      "; Path=/; Max-Age=" +
      ttl +
      "; HttpOnly; Secure; SameSite=Strict",
  );
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json");
  const end = (status, body = {}) => {
    res.statusCode = status;
    res.end(JSON.stringify(body));
  };
  if (
    req.headers["x-bairro"] !== "1" ||
    (req.headers["sec-fetch-site"] &&
      req.headers["sec-fetch-site"] !== "same-origin")
  )
    return end(403);
  const token = (req.headers.cookie || "")
    .split("; ")
    .find((v) => v.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  if (req.method === "DELETE") sendCookie(res);
  const { url: base, apikey } = require("../private/config")();
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) ||
    !apikey?.startsWith("sb_publishable_")
  )
    return end(503);
  const call = (route, body, bearer, method = body ? "POST" : "GET") =>
    fetch(base + "/auth/v1/" + route, {
      method,
      headers: {
        apikey,
        "Content-Type": "application/json",
        ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
      },
      body: body && JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
  const profile = (user) => {
    const meta = user?.user_metadata || {};
    if (
      !user?.email_confirmed_at ||
      !user.id ||
      !meta.business ||
      typeof meta.business !== "string" ||
      typeof meta.owner !== "string" ||
      require("../private/partners")().ids.includes(user.id)
    )
      return null;
    return {
      id: user.id,
      name: meta.business.slice(0, 70),
      owner: meta.owner.slice(0, 70),
      type: meta.type === "Barbearia" ? "Barbearia" : "Salão e estética",
    };
  };
  try {
    if (req.method === "DELETE") {
      if (token) await call("logout?scope=local", {}, token);
      return end(200);
    }
    if (
      req.method === "PUT" ||
      (req.method === "GET" && req.url?.endsWith("?store=1"))
    ) {
      if (!token) return end(401);
      const write = req.method === "PUT";
      const { id, version, state } = req.body || {};
      if (
        write &&
        (!Number.isInteger(version) ||
          version < 0 ||
          !state ||
          !["book", "chat", "services", "names"].every((k) =>
            Array.isArray(state[k]),
          ))
      )
        return end(400);
      const user = await call("user", null, token);
      if (!user.ok) return end(401);
      const p = profile(await user.json());
      if (!p || (write && id !== p.id)) return end(403);
      const path =
        "/rest/v1/operacao_loja?titular=eq." +
        encodeURIComponent(p.id) +
        (write
          ? "&versao=eq." + version + "&select=versao"
          : "&select=dados,versao");
      const result = await fetch(base + path, {
        method: write ? "PATCH" : "GET",
        headers: {
          apikey,
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: write
          ? JSON.stringify({
              dados: state,
              versao: version + 1,
              atualizado_em: new Date().toISOString(),
            })
          : undefined,
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (!result.ok) return end(503);
      const [record] = await result.json();
      if (!record) return end(write ? 409 : 503);
      return end(200, { ...p, ...record });
    }
    if (req.method === "GET") {
      if (!token) return end(401);
      const r = await call("user", null, token);
      if (!r.ok) return end(401);
      const p = profile(await r.json());
      return p ? end(200, p) : end(403);
    }
    if (
      req.method !== "POST" ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return end(405);
    const { action, email, password, code, name, owner, type, plan } =
      req.body || {};
    if (typeof email !== "string" || !email.includes("@") || email.length > 320)
      return end(400);
    if (action === "recover") {
      const r = await call("recover", { email });
      return end(r.ok ? 200 : r.status === 429 ? 429 : 400);
    }
    if (typeof password !== "string" || password.length > 1024 || !password)
      return end(400);
    if (action === "reset") {
      if (
        password.length < 10 ||
        typeof code !== "string" ||
        !/^\d{6,10}$/.test(code)
      )
        return end(400);
      const r = await call("verify", { email, token: code, type: "recovery" });
      if (!r.ok) return end(400);
      const session = await r.json();
      if (!session.access_token) return end(400);
      const u = await call("user", { password }, session.access_token, "PUT");
      await call("logout?scope=global", {}, session.access_token);
      return end(u.ok ? 200 : 400);
    }
    if (action === "signup") {
      if (
        password.length < 10 ||
        [name, owner].some(
          (x) => typeof x !== "string" || !x.trim() || x.length > 70,
        )
      )
        return end(400);
      const r = await call("signup", {
        email,
        password,
        data: {
          business: name.trim(),
          owner: owner.trim(),
          type: type === "Barbearia" ? type : "Salão e estética",
          requested_plan: plan === "1" ? "Equipe" : "Essencial",
        },
      });
      return end(r.ok ? 200 : r.status === 429 ? 429 : 400);
    }
    if (action !== "login") return end(400);
    const r = await call("token?grant_type=password", { email, password });
    if (!r.ok) return end(r.status === 429 ? 429 : 401);
    const s = await r.json(),
      p = profile(s.user);
    if (!s.access_token || !p) return end(403);
    sendCookie(res, s.access_token, Math.min(3600, s.expires_in || 3600));
    return end(200, p);
  } catch {
    return end(502);
  }
};
