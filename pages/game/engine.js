// Board: 64 cells, 0 = a8 ... 63 = h1. White pieces uppercase.
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const colorOf = p => p ? (p === p.toUpperCase() ? "w" : "b") : null;
const other = c => c === "w" ? "b" : "w";
const sqName = i => "abcdefgh"[i % 8] + (8 - (i >> 3));

function parseFEN(fen) {
  const [pl, turn, castle, ep, half, full] = fen.split(" ");
  const board = [];
  for (const ch of pl) {
    if (ch === "/") continue;
    if (ch >= "1" && ch <= "8") for (let i = 0; i < +ch; i++) board.push("");
    else board.push(ch);
  }
  return { board, turn, castle: castle === "-" ? "" : castle,
    ep: ep === "-" ? -1 : "abcdefgh".indexOf(ep[0]) + (8 - +ep[1]) * 8,
    half: +half, full: +full };
}

const DIRS = {
  n: [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],
  b: [[-1,-1],[-1,1],[1,-1],[1,1]],
  r: [[-1,0],[1,0],[0,-1],[0,1]]
};
DIRS.q = DIRS.k = DIRS.b.concat(DIRS.r);
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

function attacked(b, sq, by) {
  const r = sq >> 3, c = sq % 8;
  const is = (rr, cc, t) => inside(rr, cc) && b[rr*8+cc] === (by === "w" ? t.toUpperCase() : t);
  const pr = by === "w" ? r + 1 : r - 1;
  if (is(pr, c-1, "p") || is(pr, c+1, "p")) return true;
  if (DIRS.n.some(([dr,dc]) => is(r+dr, c+dc, "n"))) return true;
  if (DIRS.k.some(([dr,dc]) => is(r+dr, c+dc, "k"))) return true;
  for (const [set, t] of [[DIRS.b, "b"], [DIRS.r, "r"]])
    for (const [dr,dc] of set) {
      let rr = r+dr, cc = c+dc;
      while (inside(rr, cc)) {
        const p = b[rr*8+cc];
        if (p) { if (colorOf(p) === by && (p.toLowerCase() === t || p.toLowerCase() === "q")) return true; break; }
        rr += dr; cc += dc;
      }
    }
  return false;
}
const inCheck = (s, c) => attacked(s.board, s.board.indexOf(c === "w" ? "K" : "k"), other(c));

function pseudoMoves(s) {
  const out = [], b = s.board, me = s.turn;
  const add = (from, to, extra) => out.push({ from, to, piece: b[from], cap: b[to], ...extra });
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (colorOf(p) !== me) continue;
    const t = p.toLowerCase(), r = i >> 3, c = i % 8;
    if (t === "p") {
      const d = me === "w" ? -1 : 1, start = me === "w" ? 6 : 1, lastRow = me === "w" ? 0 : 7;
      const push = (to, extra) => {
        if (to >> 3 === lastRow) for (const q of "qrbn") add(i, to, { ...extra, promo: q });
        else add(i, to, extra);
      };
      const one = i + 8*d;
      if (!b[one]) { push(one); if (r === start && !b[one + 8*d]) add(i, one + 8*d, { dbl: true }); }
      for (const dc of [-1, 1]) {
        if (!inside(r+d, c+dc)) continue;
        const to = (r+d)*8 + c+dc;
        if (b[to] && colorOf(b[to]) !== me) push(to);
        else if (to === s.ep) add(i, to, { ep: true, cap: me === "w" ? "p" : "P" });
      }
    } else {
      const slide = t === "b" || t === "r" || t === "q";
      for (const [dr,dc] of DIRS[t]) {
        let rr = r+dr, cc = c+dc;
        while (inside(rr, cc)) {
          const to = rr*8+cc;
          if (colorOf(b[to]) === me) break;
          add(i, to);
          if (b[to] || !slide) break;
          rr += dr; cc += dc;
        }
      }
      if (t === "k") {
        const home = me === "w" ? 60 : 4, foe = other(me), R = me === "w" ? "R" : "r";
        const K = me === "w" ? "K" : "k", Q = me === "w" ? "Q" : "q";
        if (i === home && !attacked(b, i, foe)) {
          if (s.castle.includes(K) && b[home+3] === R && !b[home+1] && !b[home+2] &&
              !attacked(b, home+1, foe) && !attacked(b, home+2, foe)) add(i, home+2, { castle: "k" });
          if (s.castle.includes(Q) && b[home-4] === R && !b[home-1] && !b[home-2] && !b[home-3] &&
              !attacked(b, home-1, foe) && !attacked(b, home-2, foe)) add(i, home-2, { castle: "q" });
        }
      }
    }
  }
  return out;
}

const LOST = { 60: "KQ", 63: "K", 56: "Q", 4: "kq", 7: "k", 0: "q" };
function makeMove(s, m) {
  const b = s.board.slice(), me = s.turn;
  b[m.to] = m.promo ? (me === "w" ? m.promo.toUpperCase() : m.promo) : m.piece;
  b[m.from] = "";
  if (m.ep) b[m.to + (me === "w" ? 8 : -8)] = "";
  if (m.castle === "k") { b[m.to-1] = b[m.to+1]; b[m.to+1] = ""; }
  if (m.castle === "q") { b[m.to+1] = b[m.to-2]; b[m.to-2] = ""; }
  let castle = s.castle;
  for (const sq of [m.from, m.to]) if (LOST[sq]) for (const ch of LOST[sq]) castle = castle.replace(ch, "");
  return { board: b, turn: other(me), castle,
    ep: m.dbl ? (m.from + m.to) / 2 : -1,
    half: (m.cap || m.piece.toLowerCase() === "p") ? 0 : s.half + 1,
    full: s.full + (me === "b" ? 1 : 0) };
}
const legalMoves = s => pseudoMoves(s).filter(m => !inCheck(makeMove(s, m), s.turn));

// Position key for repetition: en passant only counts if it can really be played.
const posKey = s => s.board.map(p => p || ".").join("") + s.turn + s.castle +
  (s.ep >= 0 && legalMoves(s).some(m => m.ep) ? s.ep : "-");

function insufficient(b) {
  const rest = b.map((p, i) => ({ p: p.toLowerCase(), i })).filter(x => x.p && x.p !== "k");
  if (!rest.length) return true;
  if (rest.length === 1) return rest[0].p === "b" || rest[0].p === "n";
  return rest.every(x => x.p === "b") && new Set(rest.map(x => ((x.i >> 3) + x.i % 8) % 2)).size === 1;
}

function san(s, m, legal) {
  let out;
  if (m.castle) out = m.castle === "k" ? "O-O" : "O-O-O";
  else {
    const t = m.piece.toUpperCase();
    if (t === "P") out = (m.cap ? sqName(m.from)[0] + "x" : "") + sqName(m.to) + (m.promo ? "=" + m.promo.toUpperCase() : "");
    else {
      const twins = legal.filter(x => x.to === m.to && x.piece === m.piece && x.from !== m.from);
      let dis = "";
      if (twins.length) {
        if (!twins.some(x => x.from % 8 === m.from % 8)) dis = sqName(m.from)[0];
        else if (!twins.some(x => x.from >> 3 === m.from >> 3)) dis = sqName(m.from)[1];
        else dis = sqName(m.from);
      }
      out = t + dis + (m.cap ? "x" : "") + sqName(m.to);
    }
  }
  const n = makeMove(s, m);
  if (inCheck(n, n.turn)) out += legalMoves(n).length ? "+" : "#";
  return out;
}

// ---------- Computer player: alpha-beta with quiescence and iterative deepening ----------
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function evaluate(s) {
  let score = 0, heavy = 0;
  for (const p of s.board) if (p && !"pPkK".includes(p)) heavy += VAL[p.toLowerCase()];
  const end = heavy < 2600;
  for (let i = 0; i < 64; i++) {
    const p = s.board[i];
    if (!p) continue;
    const t = p.toLowerCase(), white = p !== t;
    const r = white ? 7 - (i >> 3) : i >> 3, c = i % 8;   // r = rank from own side
    const centre = 6 - (Math.abs(3.5 - r) + Math.abs(3.5 - c));
    let v = VAL[t];
    if (t === "p") v += r * (end ? 14 : 5) + ((c === 3 || c === 4) && r >= 3 ? 18 : 0);
    else if (t === "n") v += centre * 10 - (r === 0 ? 15 : 0);
    else if (t === "b") v += centre * 5 - (r === 0 ? 12 : 0);
    else if (t === "r") v += r === 6 ? 20 : 0;
    else if (t === "q") v += centre * 2;
    else v += end ? centre * 10 : (r === 0 ? 20 : -r * 20) + (c <= 2 || c >= 6 ? 20 : 0);
    score += white ? v : -v;
  }
  return s.turn === "w" ? score : -score;
}

const order = ms => ms.sort((a, b) => rank(b) - rank(a));
const rank = m => (m.cap ? 10 * VAL[m.cap.toLowerCase()] - VAL[m.piece.toLowerCase()] / 10 + 1000 : 0) + (m.promo ? VAL[m.promo] : 0);
let deadline = Infinity;
const TIMEOUT = {};

function quiesce(s, alpha, beta, depth) {
  if (Date.now() > deadline) throw TIMEOUT;
  const stand = evaluate(s);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (!depth) return alpha;
  for (const m of order(pseudoMoves(s).filter(m => m.cap || m.promo))) {
    const n = makeMove(s, m);
    if (inCheck(n, s.turn)) continue;
    const v = -quiesce(n, -beta, -alpha, depth - 1);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function search(s, depth, alpha, beta, ply, seen) {
  if (depth <= 0) return quiesce(s, alpha, beta, 6);
  if (s.half >= 100) return 0;
  let any = false;
  for (const m of order(pseudoMoves(s))) {
    const n = makeMove(s, m);
    if (inCheck(n, s.turn)) continue;
    any = true;
    const v = -search(n, depth - 1, -beta, -alpha, ply + 1, seen);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  if (!any) return inCheck(s, s.turn) ? -100000 + ply : 0;
  return alpha;
}

function bestMove(s, level, seen = {}) {
  const cfg = [null, { depth: 1, ms: 500, noise: 90 }, { depth: 3, ms: 1500, noise: 12 }, { depth: 6, ms: 4000, noise: 0 }][level];
  let moves = order(legalMoves(s)), best = moves[0];
  const start = Date.now();
  for (let d = 1; d <= cfg.depth; d++) {
    deadline = d === 1 ? Infinity : start + cfg.ms;
    try {
      const scored = [];
      let top = -Infinity;
      for (const m of moves) {
        const n = makeMove(s, m);
        let v = -search(n, d - 1, -Infinity, -(top - cfg.noise - 1), 1, seen);
        if (seen[posKey(n)] >= 2) v = 0;                  // would repeat for a draw
        scored.push({ m, v: v + Math.random() * cfg.noise });
        if (v > top) top = v;
      }
      scored.sort((a, b) => b.v - a.v);
      best = scored[0].m;
      moves = scored.map(x => x.m);
    } catch (e) { if (e !== TIMEOUT) throw e; break; }
  }
  deadline = Infinity;
  return best;
}
