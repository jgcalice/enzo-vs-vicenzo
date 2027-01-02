// Ponte da luta online do Enzo vs Vicenzo.
// Junta dois celulares que abriram o mesmo link e repassa os recados de um para o outro.
// Não guarda nada da luta: só a chave de cada lugar, para quem caiu conseguir voltar.
import { DurableObject } from "cloudflare:workers";

const MIN = 60_000, GUARDA = 15 * MIN, MAX_TAM = 8192, MAX_POR_SEG = 200;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = /^\/luta\/([A-HJKMNP-Z2-9]{6})$/.exec(url.pathname);
    if (!m) return new Response("Ponte da luta online no ar.\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
    const sites = String(env.SITES || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!sites.includes(req.headers.get("Origin") || "")) return new Response("Este site não pode usar a ponte.\n", { status: 403 });
    if ((req.headers.get("Upgrade") || "").toLowerCase() !== "websocket") return new Response("Só WebSocket.\n", { status: 426 });
    return env.SALA.get(env.SALA.idFromName(m[1])).fetch(req);
  },
};

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.taxa = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  vivo(i) { return this.ctx.getWebSockets(String(i)).find((w) => w.readyState === 1 && !(w.deserializeAttachment() || {}).fora); }
  diz(w, o) { try { w && w.send("!" + JSON.stringify(o)); } catch { /* já caiu */ } }

  async fetch(req) {
    const chave = new URL(req.url).searchParams.get("k") || "", par = new WebSocketPair(), [cliente, w] = Object.values(par);
    const resp = () => new Response(null, { status: 101, webSocket: cliente });
    const nega = (c, r) => { w.accept(); this.diz(w, { t: "nao", c }); w.close(c, r); return resp(); };
    if (!/^[a-z0-9]{24}$/.test(chave)) return nega(4004, "chave");
    const L = (await this.ctx.storage.get("lugares")) || [null, null], agora = Date.now();
    let i = L.findIndex((l) => l && l.k === chave);
    if (i < 0) i = L.findIndex((l) => !l);
    if (i < 0) i = L.findIndex((l, j) => !this.vivo(j) && agora - l.em > GUARDA);
    if (i < 0) return nega(4001, "cheia");
    const antigo = this.vivo(i);
    if (antigo) { antigo.serializeAttachment({ i, fora: 1 }); this.diz(antigo, { t: "nao", c: 4002 }); try { antigo.close(4002, "outra aba"); } catch { /* já caiu */ } }
    L[i] = { k: chave, em: agora };
    await this.ctx.storage.put("lugares", L);
    await this.ctx.storage.setAlarm(agora + GUARDA);
    this.ctx.acceptWebSocket(w, [String(i)]);
    w.serializeAttachment({ i });
    const outro = this.vivo(1 - i);
    this.diz(w, { t: "eu", r: i ? "g" : "h", on: outro ? 1 : L[1 - i] ? 2 : 0 });
    this.diz(outro, { t: "on" });
    return resp();
  }

  async webSocketMessage(w, m) {
    const a = w.deserializeAttachment() || {};
    if (a.fora) return;
    if (typeof m !== "string" || m.length > MAX_TAM) return w.close(4003, "recado");
    const s = Math.floor(Date.now() / 1000), t = this.taxa.get(a.i);
    if (!t || t.s !== s) this.taxa.set(a.i, { s, n: 1 }); else if (++t.n > MAX_POR_SEG) return w.close(4003, "ritmo");
    const outro = this.vivo(1 - a.i);
    if (m === "!tchau") {
      w.serializeAttachment({ ...a, fora: 1 });
      const L = (await this.ctx.storage.get("lugares")) || [null, null];
      L[a.i] = null;
      await this.ctx.storage.put("lugares", L);
      this.diz(outro, { t: "tchau" });
      return w.close(1000, "tchau");
    }
    if (m[0] !== "{" || !outro) return; // recado com "!" é só da ponte
    try { outro.send(m); } catch { /* já caiu */ }
  }

  async webSocketClose(w) { await this.caiu(w); }
  async webSocketError(w) { await this.caiu(w); }

  async caiu(w) {
    const a = w.deserializeAttachment() || {};
    try { w.close(1000); } catch { /* já fechou */ }
    if (a.fora) return;
    w.serializeAttachment({ ...a, fora: 1 });
    const L = await this.ctx.storage.get("lugares");
    if (L && L[a.i]) { L[a.i].em = Date.now(); await this.ctx.storage.put("lugares", L); await this.ctx.storage.setAlarm(Date.now() + GUARDA); }
    this.diz(this.vivo(1 - a.i), { t: "off" });
  }

  async alarm() {
    if (this.vivo(0) || this.vivo(1)) return void (await this.ctx.storage.setAlarm(Date.now() + GUARDA));
    await this.ctx.storage.deleteAll();
  }
}
