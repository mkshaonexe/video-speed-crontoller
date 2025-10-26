// Video Speed Controller by MK Shaon
let enabled = true;
let lastSpeed = 1.0;
let savedSpeed = null;
let preResetSpeed = null;
let isReset = false;

function showSpeedOverlay(video) {
  let overlay = video.parentElement.querySelector('.vsc-speed-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'vsc-speed-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '6px';
    overlay.style.left = '6px';
    overlay.style.background = 'rgba(0,0,0,0.15)';
    overlay.style.color = '#fff';
    overlay.style.padding = '1px 6px';
    overlay.style.borderRadius = '4px';
    overlay.style.fontSize = '11px';
    overlay.style.fontWeight = 'bold';
    overlay.style.zIndex = '9999';
    overlay.style.pointerEvents = 'none';
    overlay.style.transition = 'opacity 0.3s';
    overlay.style.opacity = '1';
    let parent = video.parentElement;
    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }
    parent.appendChild(overlay);
  }
  overlay.textContent = `${video.playbackRate.toFixed(2)}x`;
  overlay.style.opacity = '1';
  clearTimeout(overlay._hideTimeout);
  overlay._hideTimeout = setTimeout(() => {
    overlay.style.opacity = '0';
  }, 1500);
}

function showActionOverlay(video, text) {
  let overlay = video.parentElement.querySelector('.vsc-action-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'vsc-action-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '22px';
    overlay.style.left = '6px';
    overlay.style.background = 'rgba(0,0,0,0.18)';
    overlay.style.color = '#fff';
    overlay.style.padding = '1px 7px';
    overlay.style.borderRadius = '4px';
    overlay.style.fontSize = '11px';
    overlay.style.fontWeight = 'bold';
    overlay.style.zIndex = '9999';
    overlay.style.pointerEvents = 'none';
    overlay.style.transition = 'opacity 0.3s';
    overlay.style.opacity = '1';
    let parent = video.parentElement;
    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }
    parent.appendChild(overlay);
  }
  overlay.textContent = text;
  overlay.style.opacity = '1';
  clearTimeout(overlay._hideTimeout);
  overlay._hideTimeout = setTimeout(() => {
    overlay.style.opacity = '0';
  }, 1500);
}

function updateAllOverlays() {
  getAllVideos().forEach(video => showSpeedOverlay(video));
}

function setSpeed(video, speed) {
  if (!video) return;
  lastSpeed = video.playbackRate;
  video.playbackRate = speed;
  showSpeedOverlay(video);
}

function getAllVideos() {
  return Array.from(document.querySelectorAll('video'));
}

function changeSpeed(delta) {
  isReset = false;
  getAllVideos().forEach(video => {
    let newSpeed = Math.max(0.1, Math.min(16, (video.playbackRate + delta)));
    setSpeed(video, newSpeed);
  });
}

function resetSpeedToggle() {
  getAllVideos().forEach(video => {
    if (!isReset) {
      preResetSpeed = video.playbackRate;
      let resetTo = savedSpeed !== null ? savedSpeed : 1.0;
      setSpeed(video, resetTo);
      isReset = true;
    } else {
      if (preResetSpeed !== null) {
        setSpeed(video, preResetSpeed);
      }
      isReset = false;
    }
  });
}

function applySavedSpeed() {
  if (savedSpeed !== null) {
    getAllVideos().forEach(video => {
      setSpeed(video, savedSpeed);
    });
  }
}

// Listen for key events
window.addEventListener('keydown', (e) => {
  if (!enabled) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
  const key = e.key.toLowerCase();
  const isShift = e.shiftKey;
  console.log('Video Speed Controller key:', key, 'shift:', isShift);
  if (isShift && key === 'e') {
    getAllVideos().forEach(video => { video.volume = Math.min(1, video.volume + 0.05); showActionOverlay(video, '+Vol'); });
  } else if (isShift && key === 'w') {
    getAllVideos().forEach(video => { video.volume = Math.max(0, video.volume - 0.05); showActionOverlay(video, '-Vol'); });
  } else if (isShift && key === 'q') {
    getAllVideos().forEach(video => {
      video.muted = !video.muted;
      showActionOverlay(video, video.muted ? 'Mute' : 'Unmute');
    });
  } else if (key === 'e') {
    changeSpeed(0.1);
    updateAllOverlays();
  } else if (key === 'w') {
    changeSpeed(-0.1);
    updateAllOverlays();
  } else if (key === 'q') {
    resetSpeedToggle();
    updateAllOverlays();
  } else if (key === 'd') {
    getAllVideos().forEach(video => { video.currentTime += 5; showActionOverlay(video, '+5s'); });
  } else if (key === 's') {
    getAllVideos().forEach(video => { video.currentTime += 10; showActionOverlay(video, '+10s'); });
  } else if (key === 'a') {
    getAllVideos().forEach(video => { video.currentTime = Math.max(0, video.currentTime - 5); showActionOverlay(video, '-5s'); });
  }
});

// Observe for new video elements
const observer = new MutationObserver(() => {
  if (savedSpeed !== null) applySavedSpeed();
});
observer.observe(document.body, { childList: true, subtree: true });

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'TOGGLE_ENABLED') {
    enabled = msg.enabled;
  } else if (msg.type === 'SET_HOTKEYS') {
    // For future: allow custom hotkeys
  } else if (msg.type === 'SAVE_SPEED') {
    savedSpeed = msg.speed;
    applySavedSpeed();
    chrome.storage.sync.set({ savedSpeed });
  } else if (msg.type === 'LOAD_SETTINGS') {
    chrome.storage.sync.get(['savedSpeed'], (data) => {
      savedSpeed = data.savedSpeed || null;
      if (savedSpeed !== null) applySavedSpeed();
      sendResponse({ savedSpeed });
    });
    return true;
  }
});

// Load saved speed on start
chrome.storage.sync.get(['savedSpeed'], (data) => {
  savedSpeed = data.savedSpeed || null;
  if (savedSpeed !== null) applySavedSpeed();
}); 