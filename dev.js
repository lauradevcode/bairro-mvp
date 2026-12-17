const serve = require("sirv")("public", { dev: true });
const session = require("./api/session");
require("node:http")
  .createServer(async (req, res) => {
    const route = req.url.split("?")[0];
    if (route === "/api/session" || route === "/api/account") {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1100000) {
          res.writeHead(413);
          return res.end();
        }
      }
      try {
        req.body = JSON.parse(body || "{}");
      } catch {
        res.writeHead(400);
        return res.end();
      }
      return (route === "/api/session" ? session : require("./api/account"))(
        req,
        res,
      );
    }
    if (route === "/admin/") {
      res.writeHead(302, { Location: "/admin" });
      return res.end();
    }
    if (route === "/admin") req.url = "/index.html";
    serve(req, res);
  })
  .listen(Number(process.env.PORT || 3000), "0.0.0.0");
