const fs = require("node:fs");
const path = require("node:path");
const name = "__Host-bairro";
function cookie(res, token = "", seconds = 0) {
  res.setHeader(
    "Set-Cookie",
    name +
      "=" +
      token +
      "; Max-Age=" +
      seconds +
      "; Path=/; Secure; HttpOnly; SameSite=Strict",
  );
}
module.exports = async function session(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const end = (code, body = "") => {
    res.statusCode = code;
    res.end(body);
  };
  const method = req.method;
  if (!["GET", "POST", "DELETE"].includes(method)) return end(405);
  if (
    req.headers["x-bairro"] !== "1" ||
    (req.headers["sec-fetch-site"] &&
      req.headers["sec-fetch-site"] !== "same-origin")
  )
    return end(403);
  const token = (req.headers.cookie || "")
    .split("; ")
    .find((x) => x.startsWith(name + "="))
    ?.slice(name.length + 1);
  const { url, apikey } = require("../private/config")();
  const ids = (process.env.BAIRRO_PARTNER_IDS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase());
  if (method === "DELETE") cookie(res);
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    !apikey ||
    ids.length !== 3 ||
    new Set(ids).size !== 3 ||
    ids.some((id) => !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))
  )
    return end(503);
  const auth = (route, options = {}) =>
    fetch(url + "/auth/v1/" + route, {
      ...options,
      headers: {
        apikey,
        "Content-Type": "application/json",
        ...options.headers,
      },
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
  // Only query the identity already verified by Auth and on the partner allowlist.
  async function activePartner(user) {
    const secret = process.env.SUPABASE_SECRET_KEY;
    if (!secret) return true;
    if (!secret.startsWith("sb_secret_")) return false;
    const response = await auth("admin/users/" + user.id, {
      headers: { apikey: secret },
    });
    if (!response.ok) return false;
    const record = await response.json();
    return (
      record.id === user.id &&
      !!record.email_confirmed_at &&
      !(Date.parse(record.banned_until) > Date.now()) &&
      !record.deleted_at
    );
  }
  try {
    if (method === "POST") {
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return end(415);
      const { email, password } = req.body || {};
      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !password ||
        email.length > 320 ||
        password.length > 1024
      )
        return end(400);
      const r = await auth("token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok)
        return end(r.status === 429 ? 429 : r.status >= 500 ? 502 : 401);
      const s = await r.json();
      if (
        !s.access_token ||
        !s.user?.email_confirmed_at ||
        !ids.includes(s.user.id) ||
        !(await activePartner(s.user))
      )
        return end(403);
      cookie(res, s.access_token, Math.min(3600, s.expires_in || 3600));
      return end(204);
    }
    if (!token) return end(method === "DELETE" ? 204 : 401);
    const headers = { Authorization: "Bearer " + token };
    if (method === "DELETE") {
      await auth("logout?scope=local", { method: "POST", headers });
      return end(204);
    }
    const r = await auth("user", { headers });
    if (!r.ok) return end(r.status >= 500 ? 502 : 401);
    const user = await r.json(),
      slot = ids.indexOf(user.id);
    if (slot < 0 || !user.email_confirmed_at || !(await activePartner(user)))
      return end(403);
    if (req.query?.check === "1" || req.url.endsWith("?check=1"))
      return end(204);
    res.setHeader("Content-Type", "text/javascript; charset=utf-8");
    return end(
      200,
      "partner=" +
        slot +
        ";\n" +
        fs.readFileSync(
          path.join(process.cwd(), "private/dashboard.js"),
          "utf8",
        ),
    );
  } catch {
    return end(502);
  }
};
