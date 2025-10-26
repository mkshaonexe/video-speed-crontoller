const toggle = document.getElementById('toggle-enabled');
const incKey = document.getElementById('inc-key');
const decKey = document.getElementById('dec-key');
const resetKey = document.getElementById('reset-key');
const saveBtn = document.getElementById('save-speed');

// Load settings
chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => {
  chrome.tabs.sendMessage(tab.id, {type: 'LOAD_SETTINGS'}, (resp) => {
    // Optionally use resp.savedSpeed
  });
});

chrome.storage.sync.get(['enabled', 'incKey', 'decKey', 'resetKey'], (data) => {
  toggle.checked = data.enabled !== false;
  incKey.value = data.incKey || 'E';
  decKey.value = data.decKey || 'W';
  resetKey.value = data.resetKey || 'Q';
});

toggle.addEventListener('change', () => {
  chrome.storage.sync.set({enabled: toggle.checked});
  chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => {
    chrome.tabs.sendMessage(tab.id, {type: 'TOGGLE_ENABLED', enabled: toggle.checked});
  });
});

[incKey, decKey, resetKey].forEach((input, idx) => {
  input.addEventListener('input', () => {
    let val = input.value.toUpperCase();
    input.value = val;
    let keys = {
      0: 'incKey',
      1: 'decKey',
      2: 'resetKey'
    };
    chrome.storage.sync.set({[keys[idx]]: val});
    // For future: send to content.js for custom hotkeys
  });
});

saveBtn.addEventListener('click', () => {
  chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => {
    chrome.tabs.sendMessage(tab.id, {type: 'SAVE_SPEED', speed: null});
  });
}); 