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
  process.env.SUPABASE_URL = "https://test.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "demo";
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
