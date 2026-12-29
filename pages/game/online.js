// ---------- Online play: a direct browser-to-browser link, found by a room code ----------
const PREFIX = "lschess64-";
const HEARTBEAT = 1500, LINK_TIMEOUT = 9000, CONNECT_TIMEOUT = 12000;
const ROOM_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const token = () => Array.from(crypto.getRandomValues(new Uint32Array(4)),
  part => part.toString(16).padStart(8, "0")).join("");
let peer = null, conn = null, role = null, roomCode = "", player = null;
let room = null, game = null, lastAction = null, ready = false, hadLink = false;
let friendName = "";
let heard = 0, linkDeadline = 0, peerDeadline = 0;
const online = () => $("mode").value === "online";
const connected = () => !!(ready && conn?.open);
const waitingFriend = () => opts.mode === "online" && (!connected() || state.turn !== opts.color);
const send = msg => { if (conn?.open) conn.send(msg); };
const say = (text, code) => {
  for (const id of ["net", "setup-net"]) {
    const status = $(id);
    status.textContent = text;
    if (code) {
      const label = document.createElement("b");
      label.textContent = code;
      status.prepend(label);
    }
  }
};

function addChat(text, mine) {                              // textContent: a message is never HTML
  const d = document.createElement("div");
  d.textContent = text;
  if (mine) d.className = "me";
  $("log").appendChild(d);
  $("log").scrollTop = $("log").scrollHeight;
}

// ---------- Voice: each side sends its own microphone while it is switched on ----------
let micStream = null, micCall = null, friendCall = null, micBusy = false;
const note = text => $("voiceNote").textContent = text;

function showMic() {
  $("mic").textContent = micStream ? "Turn off mic" : "Turn on mic";
  $("mic").className = micStream ? "on" : "";
  $("mic").disabled = micBusy || !connected();
}

function stopMic() {
  if (micCall) micCall.close();
  if (micStream) micStream.getTracks().forEach(t => t.stop());   // releases the microphone
  micCall = micStream = null;
  showMic();
}

function stopFriendVoice() {
  if (friendCall) friendCall.close();
  friendCall = null;
  $("voice").srcObject = null;
  $("hear").hidden = true;
}

async function toggleMic() {
  if (micStream) { stopMic(); send({ t: "mic", on: false }); note(""); return; }
  if (!navigator.mediaDevices?.getUserMedia) return note("This browser can't use the mic here. Open the https website.");
  const link = conn;
  micBusy = true; showMic(); note("");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (conn !== link || !connected()) stream.getTracks().forEach(t => t.stop());
    else {
      micStream = stream;
      micCall = peer.call(conn.peer, stream);
      send({ t: "mic", on: true });
    }
  } catch (e) {
    note(e.name === "NotAllowedError" ? "Mic is blocked. Allow it in your browser's site settings." :
         e.name === "NotFoundError" ? "No microphone found." : "Couldn't start the mic.");
  }
  micBusy = false; showMic();
}

function takeCall(call) {
  if (!connected() || call.peer !== conn.peer) return call.close();
  stopFriendVoice();
  friendCall = call;
  call.on("stream", stream => {
    if (friendCall !== call) return;
    $("voice").srcObject = stream;
    $("voice").play().catch(() => $("hear").hidden = false);     // browser blocked autoplay
  });
  call.answer();
}

function leave() {
  send({ t: "bye" });
  conn = role = null;
  roomCode = "";
  room = game = player = lastAction = null;
  friendName = "";
  ready = hadLink = false;
  stopMic(); stopFriendVoice(); note("");
  closePeer();
  if (setupRoomPending) setSetupWaiting(false);
}

function closePeer() {
  const old = peer;
  peer = null;
  old?.destroy();
}

function enterRoom(as, code) {
  if (typeof Peer === "undefined") {
    say("Online play couldn't load. Check your internet and reload the game.");
    return;
  }
  leave();
  if (!$("setup").hidden) {
    applySetupOptions();
    $("back-to-game").hidden = true;
    setSetupWaiting(true);
  }
  role = as;
  roomCode = code;
  if (role === "host") room = token();
  else player = token();
  $("log").textContent = "";
  newGame();
  showConnection();
  connectRoom();
}

function host() {
  const code = Array.from({ length: 5 }, () => ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)]).join("");
  enterRoom("host", code);
}

function join(input) {
  const code = input.value.trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) {
    say("Enter the 5-character code from your friend.");
    input.focus();
    return;
  }
  if (role === "guest" && code === roomCode) {
    showGame();
    return connectRoom();
  }
  enterRoom("guest", code);
}

function showConnection() {
  const code = role === "host" ? roomCode : "";
  if (connected()) say("Connected. Have a good game.", code);
  else if (navigator.onLine === false) say("You’re offline. Waiting for your connection…", code);
  else if (game || hadLink) say("Reconnecting… Keep this tab open.", code);
  else if (role === "host" && peer?.open) say("Share this code with your friend. Waiting for your opponent…", code);
  else say(role === "guest" ? "Joining…" : "Connecting…", code);
}

function connectRoom() {
  if (!role || conn || navigator.onLine === false) return;
  if (peer?.open) {
    if (role === "guest") {
      const c = peer.connect(PREFIX + roomCode, { reliable: true, metadata: { player, room } });
      if (c) wire(c);
    }
    return;
  }
  if (peer && !peer.destroyed && !peer.disconnected && Date.now() < peerDeadline) return;
  closePeer();
  const mine = peer = new Peer(role === "host" ? PREFIX + roomCode : undefined, window.PEER_OPTIONS);
  peerDeadline = Date.now() + CONNECT_TIMEOUT;
  mine.on("open", () => {
    if (peer !== mine) return;
    showConnection();
    connectRoom();
  });
  mine.on("call", call => { if (peer === mine) takeCall(call); else call.close(); });
  mine.on("connection", c => {
    const candidate = c.metadata?.player;
    if (peer !== mine || role !== "host" || typeof candidate !== "string" || !/^[a-f0-9]{32}$/.test(candidate) ||
        (c.metadata.room && c.metadata.room !== room) || (player && candidate !== player) ||
        (conn && candidate !== conn.metadata?.player)) {
      c.on("open", () => {
        c.send({ t: "busy" });
        setTimeout(() => c.close(), HEARTBEAT);
      });
      return;
    }
    if (conn) lost();
    wire(c);
  });
  mine.on("disconnected", () => { if (peer === mine && !connected()) showConnection(); });
  mine.on("error", e => {
    if (peer !== mine) return;
    if (e.type === "browser-incompatible") {
      leave();
      say("This browser doesn’t support online play.");
      render();
    } else if (e.type === "unavailable-id" && role === "host" && !game) {
      leave();
      say("That room code is already in use. Generate a new code.");
      render();
    } else if (e.type === "peer-unavailable" && role === "guest" && !connected()) {
      if (hadLink) lost();
      else {
        leave();
        say("No game found with that code.");
        render();
      }
    }
  });
}

function wire(c) {
  conn = c;
  linkDeadline = Date.now() + CONNECT_TIMEOUT;
  c.on("open", () => {
    if (conn !== c) return;
    heard = Date.now();
    hadLink = true;
    if (role === "host") {
      player = c.metadata.player;
      if (!game) startOnline();
      else send({ t: "start", room, ...game });
    }
  });
  c.on("data", msg => {
    if (conn !== c) return;
    if (ready && Date.now() - heard > LINK_TIMEOUT) return lost();
    heard = Date.now();
    receive(msg);
  });
  c.on("close", () => { if (conn === c) lost(); });
  c.on("error", () => { if (conn === c) lost(); });
  c.on("iceStateChanged", status => {
    if (conn === c && (status === "disconnected" || status === "failed")) lost();
  });
}

function lost() {
  if (ready && opts.time && history.length && !over) {
    // A silent drop can take a few seconds to detect. Count through the last contact.
    clocks[state.turn] = Math.max(0, turnClock - Math.max(0, heard - turnStarted) / 1000);
  }
  const old = conn;
  conn = null;
  ready = false;
  old?.close();
  stopMic(); stopFriendVoice(); note("");
  selected = null;
  picking = false;
  $("promo").style.display = "none";
  resetClock();
  showConnection();
  render();
}

function setGame(cfg) {
  game = cfg;
  lastAction = null;
  const color = role === "host" ? game.color : other(game.color);
  const time = game.time;
  $("color").value = color;
  $("time").value = time;
  newGame({ color, time });
}

function startOnline() {
  if (role !== "host" || !conn?.open) return;
  setGame({ id: token(), color: $("color").value, time: +$("time").value });
  send({ t: "start", room, ...game });
}

function sendSync() {
  send({ t: "sync", id: game.id, ply: history.length, action: lastAction, left: clocks[opts.color], name: playerName });
}

function resume(msg) {
  if (!game || msg.id !== game.id) return;
  friendName = cleanName(msg.name);
  // Turns alternate, so only the last action can be missing on the other board.
  if (msg.action) receiveAction(msg.action);
  if (msg.ply === history.length && state.turn !== opts.color && opts.time && !over && Number.isFinite(msg.left))
    clocks[state.turn] = Math.max(0, Math.min(opts.time, msg.left));
  if (role === "host") sendSync();
  ready = true;
  resetClock();
  showConnection();
  render();
  if (setupRoomPending) {
    setSetupWaiting(false);
    showGame();
    $("game-screen").focus();
  }
}

function sendAction(action, ply = history.length) {
  lastAction = { ...action, id: game.id, ply };
  send(lastAction);
}

function receiveAction(msg) {
  if (msg.id !== game?.id || over || state.turn === opts.color || msg.ply !== history.length) return;
  if (msg.t === "move") {
    const m = legalMoves(state).find(x => x.from === msg.from && x.to === msg.to && (x.promo || "") === (msg.promo || ""));
    if (!m) return;
    if (opts.time && Number.isFinite(msg.left)) clocks[state.turn] = Math.max(0, Math.min(opts.time, msg.left));
    play(m, true);
  } else if (msg.t === "flag" && opts.time) {
    clocks[state.turn] = 0;
    timeOut(state.turn);
  }
}

function receive(msg) {
  if (!msg || typeof msg !== "object") return;
  if (msg.t === "bye") return lost();
  if (msg.t === "busy" && role === "guest" && !ready) {
    if (game) return lost();
    leave();
    say("This room already has a player. Ask your friend for their room code.");
    return render();
  }
  if (msg.t === "start" && role === "guest" && typeof msg.id === "string" &&
      typeof msg.room === "string" && (!room || room === msg.room) &&
      ["w", "b"].includes(msg.color) && [0, 180, 300, 600, 1800].includes(msg.time)) {
    room = msg.room;
    if (game?.id !== msg.id) setGame({ id: msg.id, color: msg.color, time: msg.time });
    if (!ready) sendSync();
    return;
  }
  if (msg.t === "sync" && !ready) return resume(msg);
  if (!ready) return;
  if (msg.t === "mic") {
    if (!msg.on) stopFriendVoice();
    note(msg.on ? "Your friend's mic is on." : "");
    return;
  }
  if (msg.t === "chat" && typeof msg.text === "string") { addChat(msg.text.slice(0, 300), false); beep(660); return; }
  if (msg.t === "move" || msg.t === "flag") receiveAction(msg);
}

function bindOnlineControls() {
  $("host").onclick = host;
  $("join").onclick = () => join($("code"));
  $("code").onkeydown = e => { if (e.key === "Enter") join(e.currentTarget); };

  $("say").onsubmit = e => {
    e.preventDefault();
    const text = $("msg").value.trim().slice(0, 300);
    if (!text || !connected()) return;
    send({ t: "chat", text });
    addChat(text, true);
    $("msg").value = "";
  };

  $("mic").onclick = toggleMic;
  $("hear").onclick = () => $("voice").play().then(() => $("hear").hidden = true, () => {});

  setInterval(() => {
    if (!role) return;
    if (!conn) return connectRoom();
    const now = Date.now();
    if (ready ? now - heard > LINK_TIMEOUT : now > linkDeadline) {
      const stalled = !conn.open;
      lost();
      if (stalled && role === "guest") closePeer();
    } else if (ready) send({ t: "ping" });
  }, HEARTBEAT);
  addEventListener("offline", () => {
    if (conn) lost();
    closePeer();
    if (role) showConnection();
  });
  addEventListener("online", connectRoom);
  addEventListener("pagehide", () => { if (conn) { send({ t: "bye" }); lost(); } });
  addEventListener("pageshow", connectRoom);
}
