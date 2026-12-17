const files = [
  "apresentacao.pdf",
  "escova.jpg",
  "corte.jpg",
  "sobrancelhas.jpg",
  "degrade.jpg",
  "combo.jpg",
  "barba.jpg",

  "landing.js",
  "site.js",
  "access.js",
  "site.css",
  "cover.jpg",
  "bairro.jpg",
  "pele.jpg",
  "tela-agenda.png",
  "tela-mensagens.png",
  "tela-vitrine.png",
  "tela-assistente.png",
  "bridge.css",
  "salon.jpg",
  "barber.jpg",
  "./",
  "men6.jpg",
  "app.js",
  "192.png?v=loja",
  "index.html",
  "icons.js",
  "men3.jpg",
  "women4.jpg",
  "manifest.webmanifest",
  "512.png?v=loja",
  "women5.jpg",
  "women2.jpg",
  "men5.jpg",
  "women3.jpg",
  "men1.jpg",
  "women1.jpg",
  "women6.jpg",
  "sw.js",
  "men4.jpg",
  "font.woff2",
  "men2.jpg",
];
self.skipWaiting();
self.oninstall = (e) =>
  e.waitUntil(caches.open("bairro23").then((c) => c.addAll(files)));
self.onactivate = (e) => e.waitUntil(clients.claim());
self.onfetch = (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).pathname.startsWith("/api/")
  )
    return;
  e.respondWith(
    fetch(e.request).catch(() =>
      caches.open("bairro23").then((c) => c.match(e.request)),
    ),
  );
};
