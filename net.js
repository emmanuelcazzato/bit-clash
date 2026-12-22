// Bit Clash, essai 3D : liaison entre deux appareils.
// Petit client MQTT (3.1.1, sans garantie de livraison) sur plusieurs relais publics À LA FOIS :
// chaque message part par tous les relais, le premier arrivé compte, les doublons sont jetés.
// La fiabilité et l'ordre sont assurés ici : numéro, accusé de réception, renvoi.
const Net = (() => {
  const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ', enc = new TextEncoder(), dec = new TextDecoder(), rid = () => Math.random().toString(36).slice(2, 10);
  const N = { brokers: BROKERS, on: () => {}, role: null, code: '', ping: 0, linked: false, info: null };
  let links = [], topic = '', peer = '', sid = '', out = [], sn = 0, rn = 0, hold = {}, seen = 0, tm = 0, t0 = 0, active = false, lastPing = 0, hello = null;
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pack = (h, body) => { const l = []; let n = body.length; do { let d = n % 128; n = n >> 7; l.push(n ? d | 128 : d); } while (n); return new Uint8Array([h, ...l, ...body]); };
  function open(url) {
    const L = { url, up: false, ws: null, wait: 1200, buf: new Uint8Array(0), dead: false };
    const go = () => { if (L.dead) return; let ws; try { ws = L.ws = new WebSocket(url, 'mqtt'); } catch (e) { return; } ws.binaryType = 'arraybuffer';
      const to = setTimeout(() => ws.close(), 9000);
      ws.onopen = () => ws.send(pack(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('bc3d' + rid())]));
      ws.onclose = () => { clearTimeout(to); const was = L.up; L.up = false; L.buf = new Uint8Array(0); if (was) N.on('relay'); if (!L.dead) { setTimeout(go, L.wait); L.wait = Math.min(12000, L.wait * 1.7); } };
      ws.onmessage = e => { const a = new Uint8Array(e.data), b = new Uint8Array(L.buf.length + a.length); b.set(L.buf); b.set(a, L.buf.length); L.buf = b;
        for (;;) { const B = L.buf; if (B.length < 2) return; let n = 0, m = 1, p = 1, d; do { if (p >= B.length) return; d = B[p++]; n += (d & 127) * m; m *= 128; } while (d & 128 && p < 5); if (B.length < p + n) return; const x = B.subarray(p, p + n); L.buf = B.slice(p + n);
          const k = B[0] >> 4; if (k === 2) { clearTimeout(to); if (x[1]) { ws.close(); return; } L.up = true; L.wait = 1200; if (topic) sub(L); N.on('relay'); } else if (k === 3) { const tl = x[0] << 8 | x[1]; let j; try { j = JSON.parse(dec.decode(x.subarray(2 + tl + (B[0] & 6 ? 2 : 0)))); } catch (_) { continue; } recv(j, L); } } };
    }; go(); links.push(L); return L;
  }
  const sub = L => { try { L.ws.send(pack(0x82, [0, 1, ...str(topic), 0])); if (hello) raw(hello, L); flush(true); } catch (e) {} };
  function raw(o, only) { const p = pack(0x30, [...str(peer), ...enc.encode(JSON.stringify(o))]); for (const L of only ? [only] : links) if (L.up) try { L.ws.send(p); } catch (e) {} }
  const flush = force => { const now = performance.now(); for (const m of out) if (force || now - m.t > 500 + N.ping) { m.t = now; raw({ s: sid, to: N.info && N.info.sid, n: m.n, a: rn, d: m.d }); } };
  // ------------------------------------------------------------ interface
  N.warm = () => { if (!active) { active = true; tm = setInterval(tick, 250); links = []; N.brokers.forEach(open); } };
  N.up = () => links.filter(l => l.up).length;
  function room(role, code) { N.role = role; N.code = code; sid = rid(); out = []; sn = rn = 0; hold = {}; N.linked = false; N.info = null; hello = null; t0 = seen = performance.now(); const b = 'bitclash3d/1/' + code + '/'; topic = b + (role === 'host' ? 'h' : 'g'); peer = b + (role === 'host' ? 'g' : 'h'); links.forEach(l => l.up && sub(l)); }
  N.host = me => { N.warm(); N.me = me; room('host', Array.from({ length: 4 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('')); return N.code; };
  N.join = (code, me) => { N.warm(); N.me = me; room('guest', code); hello = { s: sid, h: me }; raw(hello); };
  N.send = d => { if (!N.linked) return; const m = { n: ++sn, d, t: performance.now() }; out.push(m); raw({ s: sid, to: N.info.sid, n: m.n, a: rn, d }); };
  N.leave = bye => { if (N.linked && bye) { N.send({ t: 'bye' }); } N.linked = false; N.role = null; topic = ''; hello = null; out = []; N.info = null; };
  N.close = () => { N.leave(true); clearInterval(tm); active = false; links.forEach(l => { l.dead = true; setTimeout(() => { try { l.ws.close(); } catch (e) {} }, 300); }); links = []; };
  const cl = h => ({ name: String(h && h.name || 'Joueur').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Joueur', c: String(h && h.c || '') });
  function recv(j) {
    if (!j || typeof j !== 'object' || !N.role || typeof j.s !== 'string') return; const now = performance.now();
    if (j.h && N.role === 'host') { // un invité frappe à la porte
      if (N.linked && N.info.sid !== j.s) { raw({ s: sid, to: j.s, full: 1 }); return; }
      const first = !N.linked; N.linked = true; N.info = { ...cl(j.h), sid: j.s }; seen = now; raw({ s: sid, to: j.s, w: N.me }); if (first) N.on('link'); return; }
    if (j.to !== sid) return;
    if (j.full && !N.linked) { N.on('full'); N.leave(); return; }
    if (j.w && N.role === 'guest') { if (!N.linked) { N.linked = true; N.info = { ...cl(j.w), sid: j.s }; hello = null; seen = now; N.took = Math.round(now - t0); N.on('link'); } return; }
    if (!N.linked || j.s !== N.info.sid) return; seen = now;
    if (j.p) { raw({ s: sid, to: j.s, q: j.p }); return; } if (j.q) { const r = now - j.q; if (r > 0 && r < 20000) N.ping = N.ping ? N.ping * .7 + r * .3 : r; return; }
    if (typeof j.a === 'number') out = out.filter(m => m.n > j.a);
    if (typeof j.n !== 'number') return; if (j.n > rn && j.d) hold[j.n] = j.d; while (hold[rn + 1]) { const d = hold[++rn]; delete hold[rn]; if (d.t === 'bye') { N.on('bye'); N.leave(); return; } N.on('msg', d); if (!N.linked) return; }
    raw({ s: sid, to: j.s, a: rn });
  }
  let beat = 0; function tick() {
    const now = performance.now(); if (++beat % 60 === 0) for (const l of links) if (l.up) try { l.ws.send(new Uint8Array([0xC0, 0])); } catch (e) {}
    if (hello && N.role === 'guest' && !N.linked) { if (beat % 2 === 0) raw(hello); if (now - t0 > 25000) { N.on(N.up() ? 'nobody' : 'norelay'); N.leave(); } }
    if (N.linked) { flush(); if (now - lastPing > 1500) { lastPing = now; raw({ s: sid, to: N.info.sid, p: now }); } N.lag = now - seen; if (N.lag > 30000) { N.on('lost'); N.leave(); } }
  }
  addEventListener('pagehide', () => N.leave(true));
  return N;
})();
