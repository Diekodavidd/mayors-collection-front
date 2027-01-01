/* Turns a phone photo of a shirt into a shop picture.
   1. MobileSAM finds the garment. Taps add to it or take away from it.
   2. Seven dots (collar, shoulders, hem) straighten it onto the same 760 x 790 frame as every other product.
   3. The hem is levelled, wall colour is cleaned off the edges and the light is evened out.
   Everything runs on the person's own device. */
const AI = new URL(`${import.meta.env.BASE_URL}ai/`, location.origin);

export default (() => {
  const OW = 760, OH = 790;
  let enc, dec, loading;

  async function bytes(url, tick) {
    const r = await fetch(url); if (!r.ok) throw Error('Could not load ' + url);
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; tick(value.length); }
    const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  }
  function load(progress = () => {}) {
    return loading ??= (async () => {
      let got = 0; const tick = n => progress(Math.min(.99, (got += n) / 48.3e6));
      if (!window.ort) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('ort.js', AI).href; s.onload = ok; s.onerror = no; document.head.append(s); });
      window.ort.env.wasm.numThreads = 1;
      window.ort.env.wasm.wasmPaths = { mjs: new URL('runtime.js', AI).href, wasm: new URL('runtime.wasm', AI).href };
      const [e, d, w] = await Promise.all([bytes(new URL('encoder.bin', AI), tick), bytes(new URL('decoder.bin', AI), tick), bytes(new URL('runtime.wasm', AI), tick)]);
      window.ort.env.wasm.wasmBinary = w.buffer;
      enc = await window.ort.InferenceSession.create(e); dec = await window.ort.InferenceSession.create(d); progress(1);
    })().catch(e => { loading = null; throw e; });
  }

  /* ---- a photo ready to be cut ---- */
  async function open(source) {
    await load();
    const b = source instanceof Blob ? await createImageBitmap(source) : source, k = Math.min(1, 1280 / Math.max(b.width, b.height));
    const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0, c.width, c.height);
    const s = 1024 / Math.max(c.width, c.height), t = document.createElement('canvas'); t.width = Math.round(c.width * s); t.height = Math.round(c.height * s);
    const tg = t.getContext('2d'); tg.drawImage(c, 0, 0, t.width, t.height);
    const d = tg.getImageData(0, 0, t.width, t.height).data, x = new Float32Array(t.width * t.height * 3);
    for (let i = 0, j = 0; i < d.length; i += 4) { x[j++] = d[i]; x[j++] = d[i + 1]; x[j++] = d[i + 2]; }
    const { image_embeddings } = await enc.run({ input_image: new window.ort.Tensor('float32', x, [t.height, t.width, 3]) });
    const W = c.width, H = c.height, P = { canvas: c, W, H, s, emb: image_embeddings, pixels: g.getImageData(0, 0, W, H).data };
    const off = [[.03, .03, 0], [.97, .03, 0], [.03, .97, 0], [.97, .97, 0], [.5, .04, 0]], tries = [[[.5, .42, 1], [.42, .58, 1], [.58, .58, 1], [.5, .72, 1]], [[.5, .36, 1], [.34, .46, 1], [.66, .46, 1], [.5, .6, 1], [.5, .84, 1]], [[.44, .4, 1], [.3, .5, 1], [.62, .5, 1], [.4, .88, 1], [.6, .84, 1], [.5, .62, 1]]];
    let best; for (const t of tries) { P.taps = [...t, ...off].map(([a, b, v]) => [a * W, b * H, v]); await segment(P); let n = 0; for (const v of P.mask) n += v; const area = n / (W * H), sc = P.score * (area > .72 ? .2 : Math.min(1, area / .4) ** .6); if (!best || sc > best.sc * 1.02) best = { sc, taps: P.taps, mask: P.mask }; }
    P.taps = best.taps; P.mask = best.mask; P.auto = P.taps.length; P.dots = find(P); return P;
  }
  async function segment(P) {
    const n = P.taps.length, co = new Float32Array(n * 2 + 2), la = new Float32Array(n + 1); P.taps.forEach((t, i) => { co[2 * i] = t[0] * P.s; co[2 * i + 1] = t[1] * P.s; la[i] = t[2]; }); la[n] = -1;
    let low = new window.ort.Tensor('float32', new Float32Array(65536), [1, 1, 256, 256]), has = 0;
    for (let k = 0; k < 3; k++) {
      const o = await dec.run({ image_embeddings: P.emb, point_coords: new window.ort.Tensor('float32', co, [1, n + 1, 2]), point_labels: new window.ort.Tensor('float32', la, [1, n + 1]), mask_input: low, has_mask_input: new window.ort.Tensor('float32', [has], [1]), orig_im_size: new window.ort.Tensor('float32', [64, 64], [2]) });
      low = new window.ort.Tensor('float32', o.low_res_masks.data.slice(0, 65536), [1, 1, 256, 256]); has = 1; P.score = o.iou_predictions.data[0];
    }
    // the low-res mask covers a 1024 square; read it back at the size of the photo
    const L = low.data, { W, H, s } = P, m = new Uint8Array(W * H), q = s / 4;
    for (let y = 0; y < H; y++) { const v = Math.min(254.99, Math.max(0, (y + .5) * q - .5)), b = v | 0, f = v - b; for (let x = 0; x < W; x++) { const u = Math.min(254.99, Math.max(0, (x + .5) * q - .5)), a = u | 0, e = u - a, i = b * 256 + a; if ((L[i] * (1 - e) + L[i + 1] * e) * (1 - f) + (L[i + 256] * (1 - e) + L[i + 257] * e) * f > 0) m[y * W + x] = 1; } }
    P.mask = solid(m, W, H);
  }
  /* keep the biggest piece and fill every hole in it, so prints never leave gaps */
  function solid(m, W, H) {
    const lab = new Int32Array(W * H), st = new Int32Array(W * H); let best = 0, size = 0, id = 0;
    const flood = (from, val, mark) => { let n = 1, c = 0; st[0] = from; lab[from] = mark; while (n) { const i = st[--n], x = i % W; c++; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !lab[j] && m[j] === val) { lab[j] = mark; st[n++] = j; } } return c; };
    for (let i = 0; i < m.length; i++) if (m[i] && !lab[i]) { const c = flood(i, 1, ++id); if (c > size) { size = c; best = id; } }
    for (let i = 0; i < m.length; i++) m[i] = size && lab[i] === best ? 1 : 0; lab.fill(0);
    for (let x = 0; x < W; x++) for (const i of [x, (H - 1) * W + x]) if (!m[i] && !lab[i]) flood(i, 0, 1);
    for (let y = 0; y < H; y++) for (const i of [y * W, y * W + W - 1]) if (!m[i] && !lab[i]) flood(i, 0, 1);
    for (let i = 0; i < m.length; i++) m[i] = lab[i] ? 0 : 1; return m;
  }
  /* first guess for the six dots, read off the outline */
  function find({ mask, W, H }) {
    const top = new Int32Array(W).fill(H); let x0 = W, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x]) { if (y < top[x]) top[x] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; y1 = y; }
    const far = (a, b, lo = 0) => { let v = -1e9, p = [0, 0]; for (let y = lo; y < H; y += 2) for (let x = 0; x < W; x += 2) if (mask[y * W + x]) { const s = a * x + b * y; if (s > v) { v = s; p = [x, y]; } } return p; };
    const sl = far(-1, -1.35), sr = far(1, -1.35), y0 = Math.min(...top), low = y0 + (y1 - y0) * .72 | 0, hl = far(-.6, 1, low), hr = far(.6, 1, low), w = sr[0] - sl[0];
    // the two sides of the collar: the highest points a little way out from the middle
    const c = (sl[0] + sr[0]) / 2, peak = (p, q) => { let v = H, at = p | 0; for (let x = Math.max(0, p | 0); x < Math.min(W, q); x++) if (top[x] < v) { v = top[x]; at = x; } return [at, v]; };
    const a = peak(c - w * .24, c - w * .12), b = peak(c + w * .12, c + w * .24);
    return { cl: a, cr: b, cb: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (b[0] - a[0]) * .5], sl, sr, hl, hr };
  }

  /* ---- straightened shop picture ---- */
  function solve(from, to) {   // 4-point perspective, from -> to
    const A = []; from.forEach(([x, y], i) => { const [u, v] = to[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let c = 0; c < 8; c++) { let p = c; for (let r = c; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
    return A.map((r, i) => r[8] / r[i]);
  }
  const put = (h, x, y) => { const d = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d]; };
  const step = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  function blur(a, W, H, r) {   // three box passes, close to a gaussian
    let s = a; for (let k = 0; k < 3; k++) for (const [n, m, p, q] of [[H, W, 1, W], [W, H, W, 1]]) { const d = new Float32Array(W * H); for (let j = 0; j < n; j++) { const o = j * q; let t = 0; for (let i = -r; i <= r; i++) t += s[o + Math.min(m - 1, Math.max(0, i)) * p]; for (let i = 0; i < m; i++) { d[o + i * p] = t / (2 * r + 1); t += s[o + Math.min(m - 1, i + r + 1) * p] - s[o + Math.max(0, i - r) * p]; } } s = d; } return s;
  }
  function finish(P, { mirrored = true, side = 'front' } = {}) {
    const { W, H, pixels: px, mask } = P, D = P.dots, N = OW * OH;
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), hw = 235 * Math.min(.95, Math.max(.8, len(D.hl, D.hr) / len(D.sl, D.sr)));
    let k = 1, T, sh, back, a, b;
    for (let pass = 0; pass < 2; pass++) {
      T = [[-235, 51], [235, 51], [-hw, 691], [hw, 691]].map(([x, y]) => [OW / 2 + x * k, 49 + y * k ** .3]); sh = solve(T, [D.sl, D.sr, D.hl, D.hr]); back = solve([D.sl, D.sr, D.hl, D.hr], T); a = put(back, ...D.cl); b = put(back, ...D.cr);
      if (pass) break; const m = (a[0] + b[0]) / 2; let r = 0; for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (mask[y * W + x]) { const [u, v] = put(back, x, y); if (v < 740) r = Math.max(r, Math.abs(u - (m + (OW / 2 - m) * .55 * step((v - 60) / 330)))); } k = Math.min(1, 368 / r); k = Math.max(.7, k);
    }
    const hx0 = Math.round(T[2][0]), hx1 = Math.round(T[3][0]), hy = T[2][1], half = Math.min(92, Math.max(50, (b[0] - a[0]) / 2)), cb = D.cb ? put(back, ...D.cb) : [0, (a[1] + b[1]) / 2 + half], drop = Math.min(120, Math.max(24, cb[1] - (a[1] + b[1]) / 2));
    const shift = (a[0] + b[0]) / 2 - OW / 2, al = a[1] - 49, br = b[1] - 49;
    const C = [0, 1, 2].map(() => new Float32Array(N)), A = new Float32Array(N);
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      const f = 1 - .55 * step((y - 60) / 330), g = 1 - step((y - 20) / 330), t = Math.min(1.35, Math.max(-.35, (x - OW / 2 + half) / (2 * half)));
      const [u, v] = put(sh, x + shift * f, y + (al * (1 - t) + br * t) * g), i = y * OW + (mirrored ? OW - 1 - x : x);
      const ux = Math.min(W - 1.01, Math.max(0, u)), vy = Math.min(H - 1.01, Math.max(0, v)), x0 = ux | 0, y0 = vy | 0, e = ux - x0, h = vy - y0, q = (y0 * W + x0) * 4;
      for (let c = 0; c < 3; c++) C[c][i] = (px[q + c] * (1 - e) + px[q + 4 + c] * e) * (1 - h) + (px[q + W * 4 + c] * (1 - e) + px[q + W * 4 + 4 + c] * e) * h;
      if (u >= 0 && v >= 0 && u < W && v < H && mask[Math.min(H - 1, Math.round(v)) * W + Math.min(W - 1, Math.round(u))]) A[i] = 1;
    }
    // level hem, and round the cut
    const hem = x => hy + 5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - hx0) / (hx1 - hx0))));
    const keep = A.slice(); for (let x = hx0 + 2; x < hx1 - 1; x++) { let y = hy - 1 | 0; while (y > 340 && !A[y * OW + x]) y--; if (y > 340) for (let k = Math.max(0, y - 2); k < hem(x); k++) A[k * OW + x] = 1; }
    for (let x = 0; x < OW; x++) for (let y = Math.ceil(hem(x)); y < OH; y++) A[y * OW + x] = 0;
    // spread the cloth colour outwards so no wall shows at the edge
    const core = blur(keep, OW, OH, 2), src = new Int32Array(N).fill(-1); let ring = []; for (let i = 0; i < N; i++) if (core[i] > .985) { src[i] = i; ring.push(i); }
    for (let d = 0; ring.length && d < 260; d++) { const nx = []; for (const i of ring) { const x = i % OW; for (const j of [x ? i - 1 : -1, x < OW - 1 ? i + 1 : -1, i - OW, i + OW]) if (j >= 0 && j < N && src[j] < 0) { src[j] = src[i]; nx.push(j); } } ring = nx; }
    const soft = C.map(c => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = src[i] < 0 ? c[i] : c[src[i]]; const bl = blur(o, OW, OH, 3); for (let i = 0; i < N; i++) if (core[i] <= .985) o[i] = bl[i]; return o; });
    // light: what colour is the cloth, and how evenly is it lit?
    const lum = new Float32Array(N), list = []; for (let i = 0; i < N; i++) { lum[i] = (soft[0][i] + soft[1][i] + soft[2][i]) / 3; if (A[i] && i % 7 === 0) list.push(i); }
    const med = (arr, p = .5) => arr.sort((x, y) => x - y)[arr.length * p | 0] || 0, edge = list.filter(i => { const y = i / OW | 0, x = i % OW; return y < 210 || x < 200 || x > 560; }), cloth = [0, 1, 2].map(c => med(edge.map(i => soft[c][i]), .6)), L = (cloth[0] + cloth[1] + cloth[2]) / 3, sat = Math.max(...cloth) - Math.min(...cloth);
    const kind = L > 128 && sat < 38 ? 'white' : L < 46 && sat < 26 ? 'black' : 'colour', wm = A, num = blur(lum.map((v, i) => v * wm[i]), OW, OH, kind === 'white' ? 34 : 52), den = blur(wm, OW, OH, kind === 'white' ? 34 : 52);
    const grey = kind === 'colour' && sat < 26, goal = kind === 'white' ? 205 : Math.min(165, Math.max(L * 1.12, 66)), base = kind === 'black' ? med(list.map(i => lum[i]), .2) : 0;
    const out = new ImageData(OW, OH), o = out.data, al2 = blur(A, OW, OH, 3);
    const fin = soft.map((c, k) => { const r = new Float32Array(N), cast = kind === 'white' ? L / cloth[k] * .8 + .2 : 1;
      for (let i = 0; i < N; i++) { let v = c[i]; if (kind === 'black') v = (v - base * .5) * 1.12 + 15; else { const il = Math.max(kind === 'white' ? 62 : 36, num[i] / (den[i] + .001)); v *= cast * Math.pow(goal / il, kind === 'white' ? .78 : .6) * (kind === 'white' ? 1 : 1.06); if (kind === 'white') v = 247 * (1 - Math.pow(1 - Math.min(1, v / 255), 1.45)); } r[i] = v; } return r; });
    fin.forEach((c, k) => { const s = blur(c, OW, OH, 1); for (let i = 0; i < N; i++) o[i * 4 + k] = c[i] + .45 * (c[i] - s[i]); });
    for (let i = 0; i < N; i++) o[i * 4 + 3] = 255 * Math.min(1, Math.max(0, (al2[i] - .5) * 4.5 + .45));
    for (let x = hx0 + 6; x < hx1 - 6; x++) { const y = (hem(x) | 0) - 20; for (const r of [y, y + 1]) for (let k = 0; k < 3; k++) o[(r * OW + x) * 4 + k] *= kind === 'black' ? 1.35 : .9; }
    const c = document.createElement('canvas'); c.width = OW; c.height = OH; c.getContext('2d').putImageData(out, 0, 0);
    return { canvas: c, kind, cloth: cloth.map(Math.round), half: Math.round(half), neck: neck(half, drop) };
  }
  /* the collar opening in the finished picture, so the hanger can sit inside it */
  const neck = (h, d) => [-1, -.86, -.5, 0, .5, .86, 1].map(t => [Math.round(OW / 2 + h * t), Math.round(49 + d * Math.sqrt(1 - t * t))]);
  return { load, open, segment, find, finish, OW, OH };
})();
