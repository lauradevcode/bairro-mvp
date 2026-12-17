// A ordem dos IDs define os assentos. Nunca aceitar nomes, e-mails ou curingas.
module.exports = function partners(value = process.env.BAIRRO_PARTNER_IDS) {
  const raw = (value || "").trim().replace(/^BAIRRO_PARTNER_IDS\s*=\s*/, "");
  const ids = raw
    .replace(/[\[\]"']/g, "")
    .trim()
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean);
  const issue = !ids.length
    ? "missing"
    : ids.length > 3
      ? "limit"
      : ids.some(
            (id) => !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id),
          )
        ? "format"
        : new Set(ids).size !== ids.length
          ? "duplicate"
          : null;
  return { ids, issue };
};
