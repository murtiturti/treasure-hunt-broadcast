(() => {
  // --- Simple data loading & state ---
  const STORAGE_KEY = "broadcast_progress_v1";

  const els = {
    stepNum: document.getElementById("stepNum"),
    resetBtn: document.getElementById("resetBtn"),
    tokenGate: document.getElementById("tokenGate"),
    tokenForm: document.getElementById("tokenForm"),
    tokenInput: document.getElementById("tokenInput"),
    tokenMsg: document.getElementById("tokenMsg"),
    broadcast: document.getElementById("broadcast"),
    feed: document.getElementById("feed"),
    nextBtn: document.getElementById("nextBtn"),
    instruction: document.getElementById("instruction"),
    instructionText: document.getElementById("instructionText"),
    copyInstructionBtn: document.getElementById("copyInstructionBtn"),
    proceedBtn: document.getElementById("proceedBtn"),
  };

  let steps = null;
  let state = {
    unlockedStep: 0, // index in steps
    currentMsgIndex: 0,
    typing: false,
  };

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function load() {
    const s = localStorage.getItem(STORAGE_KEY);
    if (!s) return;
    try {
      const parsed = JSON.parse(s);
      Object.assign(state, parsed);
    } catch {}
  }
  function reset() {
    state = { unlockedStep: 0, currentMsgIndex: 0, typing: false };
    save();
    render();
  }

  function byId(id){return document.getElementById(id)}

  // Fetch steps config; fall back to embedded default if messages.json missing
  async function loadSteps() {
    try {
      const res = await fetch("messages.json", { cache: "no-store" });
      if (!res.ok) throw new Error("no messages.json");
      const json = await res.json();
      if (!Array.isArray(json.steps)) throw new Error("bad format");
      steps = json.steps;
    } catch {
      // default
      steps = [{
        token: "ALPHA",
        messages: [
          { from: "Command", channel: "cmd", text: "Pilot, confirm link integrity… Stand by.", speed: 18, pauseMs: 500 },
          { from: "Ship", channel: "ship", text: "Telemetry stable. Hull secure. Awaiting orders.", speed: 22, pauseMs: 300 },
          { from: "Unknown", channel: "unk", text: "you are late.", speed: 25, pauseMs: 400 }
        ],
        instruction: "Find the plaque west of the fountain. The code is the last word on line three."
      },{
        token: "BRAVO",
        messages: [
          { from: "Command", channel: "cmd", text: "Good. Keep comms short. Hostiles may be listening.", speed: 20, pauseMs: 300 },
          { from: "Ship", channel: "ship", text: "Local map synced. Signal triangulation available.", speed: 24, pauseMs: 300 },
          { from: "Unknown", channel: "unk", text: "closer.", speed: 28, pauseMs: 300 }
        ],
        instruction: "At the archway, count the iron rings. Double that number for the next code."
      },{
        token: "CHARLIE",
        messages: [
          { from: "Ship", channel: "ship", text: "Battery levels nominal. Thrusters primed.", speed: 22, pauseMs: 300 },
          { from: "Command", channel: "cmd", text: "Final approach authorized. Eyes open.", speed: 18, pauseMs: 300 },
          { from: "Unknown", channel: "unk", text: "arrived.", speed: 26, pauseMs: 300 }
        ],
        instruction: "Your reward lies beneath the bench with the carved star."
      }];
    }
  }

  // --- Rendering & flow ---
  function render() {
    els.stepNum.textContent = (state.unlockedStep + 1).toString();

    // Show token gate for next locked step
    els.tokenGate.classList.remove("hidden");
    els.broadcast.classList.add("hidden");
    els.instruction.classList.add("hidden");
    els.tokenInput.value = "";
    els.tokenMsg.textContent = "";

    // If current step already unlocked and not finished, jump to broadcast
    state.currentMsgIndex = 0;
  }

  // Validate token for current step
  function validateToken(input) {
    const step = steps[state.unlockedStep];
    if (!step) return false;
    return String(input || "").trim().toUpperCase() === String(step.token).trim().toUpperCase();
  }

  // Start broadcast for current step
  function startBroadcast() {
    els.tokenGate.classList.add("hidden");
    els.broadcast.classList.remove("hidden");
    els.feed.innerHTML = "";
    state.currentMsgIndex = 0;
    save();
    playNext();
  }

  function appendLine(prefixClass, prefixText, contentEl) {
    const line = document.createElement("div");
    line.className = "line";
    const badge = document.createElement("span");
    badge.className = `badge ${prefixClass}`;
    badge.textContent = prefixText;
    line.appendChild(badge);
    line.appendChild(contentEl);
    els.feed.appendChild(line);
    els.feed.scrollTop = els.feed.scrollHeight;
  }

  async function typeText(text, speed, targetEl) {
    return new Promise(resolve => {
      let i = 0;
      state.typing = true;
      els.nextBtn.disabled = true;
      const timer = setInterval(() => {
        targetEl.textContent += text[i];
        i++;
        els.feed.scrollTop = els.feed.scrollHeight;
        if (i >= text.length) {
          clearInterval(timer);
          state.typing = false;
          els.nextBtn.disabled = false;
          resolve();
        }
      }, Math.max(10, 1000 / (speed || 20)));
    });
  }

  async function playNext() {
    const step = steps[state.unlockedStep];
    if (!step) return;

    if (state.currentMsgIndex >= step.messages.length) {
      // All messages done → show instruction
      els.broadcast.classList.add("hidden");
      els.instruction.classList.remove("hidden");
      els.instructionText.textContent = step.instruction || "(no instruction)";
      save();
      return;
    }

    const m = step.messages[state.currentMsgIndex];
    const content = document.createElement("span");
    appendLine(m.channel || "cmd", m.from || "SYS", content);
    await typeText(m.text, m.speed, content);

    state.currentMsgIndex++;
    save();

    // auto-advance requires press Next; we can optionally auto delay:
    if (m.pauseMs) {
      els.nextBtn.disabled = true;
      setTimeout(() => {
        els.nextBtn.disabled = false;
      }, m.pauseMs);
    }
  }

  // --- Events ---
  els.tokenForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = els.tokenInput.value;
    if (validateToken(v)) {
      els.tokenMsg.textContent = "Access granted.";
      startBroadcast();
    } else {
      els.tokenMsg.textContent = "Invalid code. Try again.";
    }
  });

  els.nextBtn.addEventListener("click", () => {
    if (state.typing) return;
    playNext();
  });

  els.copyInstructionBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.instructionText.textContent || "");
      els.copyInstructionBtn.textContent = "Copied!";
      setTimeout(() => els.copyInstructionBtn.textContent = "Copy", 1500);
    } catch {}
  });

  els.proceedBtn.addEventListener("click", () => {
    // Move to next step gate if exists
    if (state.unlockedStep < steps.length - 1) {
      state.unlockedStep++;
      state.currentMsgIndex = 0;
      save();
      render();
    } else {
      els.instructionText.textContent = "Mission complete.";
    }
  });

  els.resetBtn.addEventListener("click", () => {
    if (confirm("Reset progress?")) reset();
  });

  // Allow ?reset=1
  if (new URLSearchParams(location.search).get("reset") === "1") {
    localStorage.removeItem(STORAGE_KEY);
  }

  // Init
  load();
  loadSteps().then(render);
})();
