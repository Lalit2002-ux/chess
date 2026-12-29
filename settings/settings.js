const setupOptions = ["mode", "color", "time", "level"];
let playerName = "", opponentName = "";
const cleanName = value => typeof value === "string" ? value.trim().slice(0, 32) : "";

function loadSetupOptions() {
  for (const id of setupOptions) $("setup-" + id).value = $(id).value;
  $("player-name").value = playerName;
  $("opponent-name").value = opponentName;
}

function applySetupOptions() {
  for (const id of setupOptions) $(id).value = $("setup-" + id).value;
  playerName = cleanName($("player-name").value);
  opponentName = cleanName($("opponent-name").value);
}

function bindSettingsControls() {
  for (const id of setupOptions) {
    $("setup-" + id).replaceChildren(...Array.from($(id).options, option => option.cloneNode(true)));
  }

  $("mode").onchange = () => { leave(); say("Create a game, or enter your friend's code."); newGame(); };
  for (const id of ["color", "level", "time"]) $(id).onchange = () => {
    if (!online()) newGame();
    else if (role === "host" && connected()) startOnline();
  };
}
