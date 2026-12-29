const $ = id => document.getElementById(id);

document.body.insertAdjacentHTML("afterbegin", setupPage + gamePage);
bindGameControls();
bindOnlineControls();
bindSettingsControls();
bindSetupControls();
openSetup();
