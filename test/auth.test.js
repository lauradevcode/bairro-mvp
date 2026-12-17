const test = require("node:test"),
  assert = require("node:assert/strict"),
  session = require("../api/session");
const ids = [1, 2, 3].map((n) => "00000000-0000-4000-8000-00000000000" + n);
async function call(method = "GET", cookie = "__Host-bairro=fake") {
  const result = {
    setHeader(k, v) {
      this[k] = v;
    },
    end(body) {
      this.body = body;
    },
  };
  await session(
    {
      method,
      headers: { cookie, "x-bairro": "1", "content-type": "application/json" },
      body: { email: "test@example.org", password: "demo" },
      url: "/api/session",
    },
    result,
  );
  return result;
}
test("Acesso restrito aos três IDs confirmados", async (t) => {
  process.env.SUPABASE_URL = "https://wgkeclkhmvgfdoyvyole.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_mock";
  delete process.env.BAIRRO_PARTNER_IDS;
  assert.equal((await call()).statusCode, 503);
  process.env.BAIRRO_PARTNER_IDS = ids.join(",");
  assert.equal((await call("GET", "")).statusCode, 401);
  let user = { id: "other", email_confirmed_at: "test" };
  t.mock.method(global, "fetch", async () =>
    Response.json({ ...user, user, access_token: "fake" }),
  );
  assert.equal((await call()).statusCode, 403);
  assert.equal((await call("POST")).statusCode, 403);
  for (const [i, id] of ids.entries()) {
    user.id = id;
    assert.match(
      (await call("POST"))["Set-Cookie"],
      /Secure; HttpOnly; SameSite=Strict/,
    );
    assert.ok((await call()).body.startsWith("partner=" + i + ";"));
  }
  user.email_confirmed_at = null;
  assert.equal((await call()).statusCode, 403);
  assert.match((await call("DELETE"))["Set-Cookie"], /Max-Age=0/);
});
test("Credenciais nunca vão para outro projeto", async (t) => {
  process.env.SUPABASE_URL = "https://outro.supabase.co";
  const mock = t.mock.method(global, "fetch", () => {
    throw Error("Não chamar");
  });
  assert.equal((await call("POST")).statusCode, 503);
  assert.equal(mock.mock.callCount(), 0);
});
test("Secret key limitada à conferência de sócio autorizado", async (t) => {
  process.env.SUPABASE_URL = "https://wgkeclkhmvgfdoyvyole.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_mock";
  const user = { id: ids[0], email_confirmed_at: "test" };
  const mock = t.mock.method(global, "fetch", async () => Response.json(user));
  assert.equal((await call()).statusCode, 200);
  assert.equal(
    mock.mock.calls[0].arguments[1].headers.apikey,
    "sb_publishable_mock",
  );
  assert.equal(
    mock.mock.calls[1].arguments[1].headers.apikey,
    "sb_secret_mock",
  );
  assert.ok(mock.mock.calls[1].arguments[0].endsWith("/admin/users/" + ids[0]));
  user.banned_until = "2099-01-01";
  assert.equal((await call()).statusCode, 403);
});
test("Loja confirmada recebe sessão separada e sócio não entra como loja", async (t) => {
  const account = require("../api/account");
  const user = {
    id: "store",
    email_confirmed_at: "test",
    user_metadata: { business: "Teste", owner: "Nome" },
  };
  t.mock.method(global, "fetch", async () =>
    Response.json({ user, access_token: "fake" }),
  );
  const req = {
    method: "POST",
    headers: { "x-bairro": "1", "content-type": "application/json" },
    body: { action: "login", email: "test@example.com", password: "fake" },
  };
  const res = {
    setHeader(k, v) {
      this[k] = v;
    },
    end() {},
  };
  await account(req, res);
  assert.equal(res.statusCode, 200);
  assert.match(res["Set-Cookie"], /^__Host-bairro-store=/);
  user.id = ids[0];
  await account(req, res);
  assert.equal(res.statusCode, 403);
});
test("Lista de sócios tolera formatação e falha fechada", () => {
  const parse = require("../private/partners");
  for (const raw of [
    ids[0],
    ids.join("; "),
    ids.join("\n"),
    JSON.stringify(ids),
  ])
    assert.equal(parse(raw).issue, null);
  for (const raw of [
    "",
    "teste@example.com",
    ids.join(",") + "," + ids[0],
    ids[0] + "," + ids[0],
  ])
    assert.ok(parse(raw).issue);
});
test("Agenda limita o titular e rejeita gravação com versão antiga", async (t) => {
  const account = require("../api/account");
  const user = {
    id: "store",
    email_confirmed_at: "ok",
    user_metadata: { business: "Loja", owner: "Nome" },
  };
  const body = {
    id: "other",
    version: 0,
    state: { book: [], chat: [], services: [], names: [] },
  };
  const req = {
    method: "PUT",
    headers: { cookie: "__Host-bairro-store=token", "x-bairro": "1" },
    body,
  };
  const res = {
    setHeader() {},
    end(body) {
      this.data = JSON.parse(body);
    },
  };
  let rows = [];
  t.mock.method(global, "fetch", async (url, opts) => {
    if (url.endsWith("auth/v1/user")) return Response.json(user);
    assert.equal(opts.headers.Authorization, "Bearer token");
    assert.ok(url.includes("titular=eq.store&versao=eq.0"));
    return Response.json(rows);
  });
  await account(req, res);
  assert.equal(res.statusCode, 403);
  body.id = "store";
  await account(req, res);
  assert.equal(res.statusCode, 409);
  rows = [{ versao: 1 }];
  await account(req, res);
  assert.equal(res.data.versao, 1);
});
