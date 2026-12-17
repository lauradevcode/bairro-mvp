const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

function loadDemo() {
  const nodes = {};
  const node = id => nodes[id] ??= {value: "0"};
  const context = {
    document: {getElementById: node}, I: () => "", money: n => "R$ " + n,
    plans: [149,199], tier: ["Essencial","Profissional"],
    ticket: {value:"65"}, extra:{value:"4"},
    priceLabel:{}, qtyLabel:{}, gross:{}, threshold:{}
  };
  vm.runInNewContext(fs.readFileSync("public/landing.js","utf8"),context);
  return {context,node};
}

test("A demo acompanha uma reserva até o retorno sem confirmar um segundo horário", () => {
  const {context,node} = loadDemo();
  context.journey();
  const next = () => node("storyNext").onclick();
  next();
  assert.match(node("storyViews").innerHTML,/Ana • R\$ 55/);
  next();
  assert.match(node("storyLabel").textContent,/24 horas/);
  next(); next();
  assert.match(node("storyViews").innerHTML,/20 dias/);
  next();
  assert.match(node("storyViews").innerHTML,/só entra/);
  next();
  assert.equal(node("discount").hidden,false);
  context.journey(6);
  assert.match(node("storyViews").innerHTML,/Mensagem pendente/);
});

test("A comparação distingue faturamento e saldo e acompanha o plano", () => {
  const {context,node} = loadDemo();
  context.estimate();
  assert.equal(context.gross.textContent,"R$ 260");
  assert.match(context.threshold.textContent,/3 atendimentos extras geram R\$ 195/);
  node("comparePlan").value = "1";
  context.estimate();
  assert.match(context.threshold.textContent,/4 atendimentos/);
  assert.match(node("balance").textContent,/R\$ 61/);
  context.ticket.value="250";
  context.estimate();
  assert.match(context.threshold.textContent,/1 atendimento extra gera/);
});
