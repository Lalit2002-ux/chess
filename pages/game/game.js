const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const glyph = t => GLYPH[t] + "\uFE0E";
let state, history, sans, selected, flipped, over, clocks, timer, lastTick, seen, aiJob, opts, picking;
let turnStarted = 0, turnClock = 0;

const isAI = () => opts.mode === "ai" && state.turn !== opts.color;

const calm = matchMedia("(prefers-reduced-motion: reduce)");
let hideOver = false;
const cell = i => $("board").children[flipped ? 63 - i : i];
const piece = i => cell(i).querySelector(":scope > .w, :scope > .b");

function slide(from, to) {
  const a = cell(from), z = cell(to), p = piece(to);
  p.style.zIndex = 2;
  p.animate([{ transform: `translate(${a.offsetLeft - z.offsetLeft}px, ${a.offsetTop - z.offsetTop}px)` }, { transform: "none" }],
    { duration: 200, easing: "ease-out" }).onfinish = () => { p.style.zIndex = ""; };
}

function animateMove(m, mover, reverse) {
  if (calm.matches) return;
  const rook = m.castle === "k" ? [m.to + 1, m.to - 1] : m.castle === "q" ? [m.to - 2, m.to + 1] : null;
  if (reverse) {
    slide(m.to, m.from);
    if (rook) slide(rook[1], rook[0]);
    return;
  }
  slide(m.from, m.to);
  if (rook) slide(rook[0], rook[1]);
  if (m.cap) {                                   // captured piece fades out
    const g = document.createElement("span");
    g.className = "ghost " + colorOf(m.cap);
    g.textContent = glyph(m.cap.toLowerCase());
    cell(m.ep ? m.to + (mover === "w" ? 8 : -8) : m.to).appendChild(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "both" }).onfinish = () => g.remove();
  }
}

function dropIn() {
  if (!calm.matches) $("board").animate([{ opacity: .3 }, { opacity: 1 }], { duration: 250 });
}

function timeOut(loser) {
  const winner = other(loser);
  const mine = state.board.filter(p => colorOf(p) === winner).length;
  over = mine === 1 ? "Draw: time out, no material to mate" : `${winner === "w" ? "White" : "Black"} wins on time`;
  clearTimeout(aiJob); picking = false; $("promo").style.display = "none";
  render();
}

function newGame(cfg) {
  hideOver = false;
  clearTimeout(aiJob); clearInterval(timer);
  opts = { mode: $("mode").value, color: $("color").value, level: +$("level").value, time: +$("time").value };
  if (cfg && cfg.color) Object.assign(opts, cfg);
  state = parseFEN(START);
  history = []; sans = []; selected = null; over = null; picking = false;
  seen = { [posKey(state)]: 1 };
  clocks = { w: opts.time, b: opts.time };
  flipped = opts.mode !== "pvp" && opts.color === "b";
  $("promo").style.display = "none";
  resetClock();
  if (opts.time) timer = setInterval(tick, 200);
  render(); dropIn(); maybeAI();
}

function resetClock() {
  lastTick = turnStarted = Date.now();
  turnClock = clocks[state.turn];
}

function tick() {
  const now = Date.now(), dt = (now - lastTick) / 1000;
  lastTick = now;
  const net = opts.mode === "online";
  if (!opts.time || over || !history.length || (net && !connected())) return;
  clocks[state.turn] = Math.max(0, clocks[state.turn] - dt);
  // Wait for contact through the deadline before calling an online flag.
  const canFlag = !net || (state.turn === opts.color && heard - turnStarted >= turnClock * 1000);
  if (clocks[state.turn] === 0 && canFlag) {
    timeOut(state.turn);
    if (net) sendAction({ t: "flag" });
  } else renderClocks();
}

function play(m, remote) {
  const localOnline = opts.mode === "online" && !remote;
  if (localOnline && waitingFriend()) return;
  if (!remote) tick();
  if (over || (localOnline && opts.time && clocks[state.turn] === 0)) return;
  const left = clocks[state.turn];
  const legal = legalMoves(state);
  history.push({ state, move: m, clocks: { ...clocks } });
  sans.push(san(state, m, legal));
  state = makeMove(state, m);
  resetClock();
  const key = posKey(state);
  seen[key] = (seen[key] || 0) + 1;
  selected = null;
  if (!legalMoves(state).length)
    over = inCheck(state, state.turn) ? `Checkmate. ${state.turn === "w" ? "Black" : "White"} wins` : "Draw by stalemate";
  else if (insufficient(state.board)) over = "Draw: insufficient material";
  else if (seen[key] >= 3) over = "Draw by threefold repetition";
  else if (state.half >= 100) over = "Draw by 50-move rule";
  if (localOnline) sendAction({ t: "move", from: m.from, to: m.to, promo: m.promo, left }, history.length - 1);
  beep(m.cap ? 220 : 420);
  render(); animateMove(m, other(state.turn)); maybeAI();
}

function maybeAI() {
  if (over || !isAI()) return;
  aiJob = setTimeout(() => play(bestMove(state, opts.level, seen)), 450);
}

function click(i) {
  if (over || picking || isAI() || waitingFriend()) return;
  if (selected !== null) {
    const hits = legalMoves(state).filter(m => m.from === selected && m.to === i);
    if (hits.length) return hits[0].promo ? askPromo(hits) : play(hits[0]);
  }
  selected = colorOf(state.board[i]) === state.turn && selected !== i ? i : null;
  render();
}

function askPromo(moves) {
  picking = true;
  const box = $("promo").firstElementChild;
  box.innerHTML = "";
  for (const m of moves) {
    const b = document.createElement("button");
    b.textContent = glyph(m.promo);
    b.className = state.turn;
    b.onclick = () => { picking = false; $("promo").style.display = "none"; play(m); };
    box.appendChild(b);
  }
  $("promo").style.display = "flex";
}

function undo() {
  if (!history.length || picking || opts.mode === "online") return;
  clearTimeout(aiJob);
  const back = () => {
    const k = posKey(state);
    seen[k]--;
    const h = history.pop();
    sans.pop(); state = h.state; clocks = h.clocks;
    return h.move;
  };
  const undone = [back()];
  if (opts.mode === "ai") while (history.length && state.turn !== opts.color) undone.push(back());
  hideOver = false;
  const timedOut = over && over.includes("time");
  over = null; selected = null; lastTick = Date.now();
  if (timedOut && opts.time) clocks[state.turn] = Math.max(clocks[state.turn], 10);
  render(); animateMove(undone[undone.length - 1], state.turn, true); maybeAI();
}

const fmt = t => opts.time ? `${Math.floor(Math.ceil(t) / 60)}:${String(Math.ceil(t) % 60).padStart(2, "0")}` : "∞";
function renderClocks() {
  const top = flipped ? "w" : "b";
  for (const [pos, c] of [["top", top], ["bot", other(top)]]) {
    $(pos + "Clock").textContent = fmt(clocks[c]);
    $(pos + "Clock").className = "clock" + (!over && state.turn === c ? " on" : "");
  }
}

function boardName(color) {
  const side = color === "w" ? "White" : "Black";
  if (opts.mode === "pvp") {
    const name = color === "w" ? playerName : opponentName;
    return name ? `${name} · ${side}` : side;
  }
  const name = color === opts.color ? playerName || "You" : opts.mode === "ai" ? "Computer" : friendName || "Friend";
  return `${name} · ${side}`;
}

function render() {
  const el = $("board"), last = history.length ? history[history.length - 1].move : null;
  const targets = selected === null ? [] : legalMoves(state).filter(m => m.from === selected).map(m => m.to);
  const checkSq = inCheck(state, state.turn) ? state.board.indexOf(state.turn === "w" ? "K" : "k") : -1;
  el.innerHTML = "";
  for (let v = 0; v < 64; v++) {
    const i = flipped ? 63 - v : v, p = state.board[i];
    const d = document.createElement("div");
    d.className = "sq" + (((i >> 3) + i % 8) % 2 ? " d" : "");
    if (last && (last.from === i || last.to === i)) d.className += " last";
    if (i === selected) d.className += " sel";
    if (i === checkSq) d.className += " chk";
    if (targets.includes(i)) d.className += " mv" + (p ? " occ" : "");
    if (p) d.innerHTML = `<span class="${colorOf(p)}">${glyph(p.toLowerCase())}</span>`;
    if (v % 8 === 0) d.innerHTML += `<span class="co r">${sqName(i)[1]}</span>`;
    if (v >= 56) d.innerHTML += `<span class="co f">${sqName(i)[0]}</span>`;
    d.onclick = () => click(i);
    el.appendChild(d);
  }
  $("over")?.remove();
  if (over && !hideOver) {
    const o = document.createElement("div");
    o.id = "over";
    o.innerHTML = `<div>${over}<small>Tap to see the board</small></div>`;
    o.onclick = () => { hideOver = true; o.remove(); };
    $("stage").appendChild(o);
  }
  const top = flipped ? "w" : "b";
  for (const [pos, c] of [["top", top], ["bot", other(top)]]) {
    $(pos + "Name").textContent = boardName(c);
    const caps = history.map(h => h.move.cap).filter(x => x && colorOf(x) !== c);
    caps.sort((a, b) => VAL[a.toLowerCase()] - VAL[b.toLowerCase()]);
    $(pos + "Cap").textContent = caps.map(x => glyph(x.toLowerCase())).join("");
  }
  renderClocks();
  const turn = state.turn === "w" ? "White" : "Black";
  const net = opts.mode === "online";
  const toMove = net ? (state.turn === opts.color ? "Your move" : "Friend's move") : `${turn} to move`;
  $("status").textContent = over || (net && !connected() ? (game ? "Game paused" : "Not connected") : isAI() ? "Computer is thinking…" : toMove + (checkSq >= 0 ? " (check!)" : ""));
  $("online").hidden = !net;
  $("chat").hidden = !net;
  $("msg").disabled = $("sendMsg").disabled = !connected();
  showMic();
  $("undo").disabled = net;
  $("level").disabled = opts.mode !== "ai";
  $("new").disabled = net && !(role === "host" && connected());
  $("color").disabled = $("time").disabled = net && (role === "guest" || (!!game && !connected()));
  let html = "";
  sans.forEach((s, k) => { if (k % 2 === 0) html += `<i>${k / 2 + 1}.</i>`; html += `<span>${s}</span>`; });
  $("moves").innerHTML = html || "<i></i><i>No moves yet</i>";
  $("moves").scrollTop = 1e6;
}

let audio;
function beep(freq) {
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .09);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + .1);
  } catch (e) {}
}

function bindGameControls() {
  $("new").onclick = () => online() ? startOnline() : newGame();

  $("undo").onclick = undo;
  $("flip").onclick = () => { flipped = !flipped; render(); };
  $("pgn").onclick = () => {
    const text = sans.map((s, k) => (k % 2 ? "" : k / 2 + 1 + ". ") + s).join(" ");
    const done = ok => { $("pgn").textContent = ok ? "Copied ✓" : "Copy failed"; setTimeout(() => $("pgn").textContent = "Copy moves", 1200); };
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
  };
}
