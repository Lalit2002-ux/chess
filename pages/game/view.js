const gamePage = `
<main id="game-screen" aria-labelledby="game-title" tabindex="-1" hidden>
  <div id="left">
    <div class="bar"><span class="who" id="topName"></span><span class="cap" id="topCap"></span><span class="clock" id="topClock"></span></div>
    <div id="stage"><div id="board"></div></div>
    <div class="bar"><span class="who" id="botName"></span><span class="cap" id="botCap"></span><span class="clock" id="botClock"></span></div>
  </div>
  <aside>
    <div class="card"><h1 id="game-title">Chess</h1><div id="status"></div></div>
    <div class="card">
      <label>Mode <select id="mode"><option value="ai">Vs Computer</option><option value="pvp">2 Players</option><option value="online">Online</option></select></label>
      <div id="online" hidden>
        <button id="host">Create game</button>
        <div class="join"><input id="code" maxlength="5" placeholder="Room code" autocomplete="off"><button id="join">Join</button></div>
        <p id="net" role="status"></p>
      </div>
      <label>Your colour <select id="color"><option value="w">White</option><option value="b">Black</option></select></label>
      <label>Level <select id="level"><option value="1">Easy</option><option value="2" selected>Medium</option><option value="3">Hard</option></select></label>
      <label>Clock <select id="time"><option value="0">No limit</option><option value="180">3 min</option><option value="300">5 min</option><option value="600" selected>10 min</option><option value="1800">30 min</option></select></label>
      <div class="btns">
        <button id="new">New game</button><button id="undo">Undo</button>
        <button id="flip">Flip board</button><button id="pgn">Copy moves</button>
        <button id="game-setup" type="button">Game setup</button>
      </div>
    </div>
    <div class="card"><h1>Moves</h1><div id="moves"></div></div>
  </aside>
  <section class="card" id="chat" hidden><h1>Chat &amp; voice</h1>
      <div id="talk"><button id="mic" type="button">Turn on mic</button><button id="hear" type="button" hidden>Tap to hear friend</button><span id="voiceNote"></span></div>
      <audio id="voice" autoplay playsinline></audio>
      <div id="log" aria-live="polite"></div>
      <form id="say"><input id="msg" maxlength="300" autocomplete="off" placeholder="Type a message"><button id="sendMsg">Send</button></form>
    </section>
  <div id="promo"><div></div></div>
</main>
`;
