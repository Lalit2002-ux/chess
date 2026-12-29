let setupRoomPending = false;

function renderSetupFields() {
  const mode = $("setup-mode").value;
  $("name-label").textContent = mode === "pvp" ? "White player name" : "Your name";
  $("opponent-field").hidden = mode !== "pvp";
  $("setup-color-field").hidden = mode === "pvp";
  $("setup-level-field").hidden = mode !== "ai";
  $("start-game").hidden = mode === "online";
  $("setup-online").hidden = mode !== "online";
  $("setup-hint").textContent = {
    ai: "Choose your side and the computer’s difficulty.",
    pvp: "Take turns on this device. Both players share the board.",
    online: "The host chooses the colours and clock."
  }[mode];
}

function openSetup() {
  loadSetupOptions();

  $("back-to-game").hidden = !state;
  $("setup-net").textContent = "";
  renderSetupFields();
  $("game-screen").hidden = true;
  document.body.classList.add("intro");
  $("setup").hidden = false;
}

function showGame() {
  $("setup").hidden = true;
  document.body.classList.remove("intro");
  $("game-screen").hidden = false;
}

function setSetupWaiting(waiting) {
  setupRoomPending = waiting;
  $("setup-fields").disabled = waiting;
  $("setup-room-actions").hidden = waiting;
  $("setup-cancel").hidden = !waiting;
  if (waiting) $("setup-cancel").focus();
  else $("setup-host").focus();
}

function bindSetupControls() {
  $("setup-mode").onchange = () => {
    $("setup-net").textContent = "";
    renderSetupFields();
  };
  $("setup-host").onclick = host;
  $("setup-cancel").onclick = () => { leave(); say(""); };
  $("setup-form").onsubmit = event => {
    event.preventDefault();
    if (setupRoomPending) return;
    if ($("setup-mode").value === "online") return join($("setup-code"));
    leave();
    applySetupOptions();
    showGame();
    newGame();
    $("game-screen").focus();
  };
  $("back-to-game").onclick = () => { showGame(); $("game-setup").focus(); };
  $("game-setup").onclick = () => { openSetup(); $("setup-mode").focus(); };
}




function bindOnlineChoices() {
  const choice = $("online-choice");
  const create = $("create-room-section");
  const joinSection = $("join-room-section");

  $("show-create-room").onclick = () => {
    choice.hidden = true;
    create.hidden = false;
  };

  $("show-join-room").onclick = () => {
    choice.hidden = true;
    joinSection.hidden = false;
    $("setup-code").focus();
  };

  document.querySelectorAll(".online-back").forEach(button => {
    button.onclick = () => {
      create.hidden = true;
      joinSection.hidden = true;
      choice.hidden = false;
    };
  });
}
