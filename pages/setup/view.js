const setupPage = `
<section class="intro-screen" id="setup" aria-labelledby="setup-title">
  <div class="setup-card">
    <div class="setup-details">
      <div>
        <h2>Chess</h2>
        <p>White moves first. Win by checkmate or on time in a timed game.</p>
      </div>
      <div class="setup-board" aria-hidden="true">
        <span></span><span></span><span>&#9820;&#65038;</span>
        <span></span><span>&#9822;&#65038;</span><span></span>
        <span>&#9818;&#65038;</span><span></span><span></span>
      </div>
    </div>
    <form class="setup-form" id="setup-form">
      <h1 id="setup-title">Set up your game</h1>
      <fieldset class="setup-fields" id="setup-fields">
        <label class="wide">Game mode
          <select id="setup-mode" aria-describedby="setup-hint"></select>
        </label>
        <label class="wide"><span id="name-label">Your name</span><input id="player-name" maxlength="32" placeholder="Optional"></label>
        <label class="wide" id="opponent-field" hidden>Black player name<input id="opponent-name" maxlength="32" placeholder="Optional"></label>
        <label id="setup-color-field">Your colour
          <select id="setup-color"></select>
        </label>
        <label>Clock
          <select id="setup-time"></select>
        </label>
        <label id="setup-level-field" class="wide">Difficulty
          <select id="setup-level"></select>
        </label>
      </fieldset>
      <p id="setup-hint"></p>
    

     
<div id="setup-online" hidden>

  <div id="setup-room-actions">

    <!-- Initial choices -->
    <div id="online-choice">
      <h3>Play Online</h3>

      <button type="button" id="show-create-room">
        Create New Room
      </button>

      <button type="button" id="show-join-room">
        Join Existing Room
      </button>
    </div>

    <!-- Create room section -->
    <div id="create-room-section" hidden>
      <h3>Create New Room</h3>
      <p>Generate a room code and invite your friend.</p>

      <button id="setup-host" type="button">
        Generate Code
      </button>

      <button type="button" class="online-back">
        Back
      </button>
    </div>

    <!-- Join room section -->
    <div id="join-room-section" hidden>
      <h3>Join Existing Room</h3>
      <p>Enter the room code shared by your friend.</p>

      <div class="setup-join">
        <label>Room Code
          <input
            id="setup-code"
            maxlength="5"
            placeholder="5-character code"
            autocomplete="off"
            spellcheck="false"
          >
        </label>

        <button type="submit">Join</button>
      </div>

      <button type="button" class="online-back">
        Back
      </button>
    </div>

  </div>

  <p id="setup-net" role="status"></p>

  <button id="setup-cancel" type="button" hidden>
    Cancel
  </button>

</div>

    

      <div class="setup-actions">
        <button id="start-game" type="submit">Start game</button>
        <button id="back-to-game" type="button" hidden>Back to game</button>
      </div>
    </form>
  </div>
</section>
`;
