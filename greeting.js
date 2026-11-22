document.addEventListener("DOMContentLoaded", () => {
  // Set your girlfriend's safeword here (case-insensitive check)
  const GF_SAFEWORD = "hubbyandwifeyforever";

  const NAME_STORAGE_KEY = "crh_user_first_name";
  const VERIFIED_GF_KEY = "crh_verified_gf";

  // Regular greetings for anyone not on the special list (add as many as you like)
  const REGULAR_GREETINGS = [
    (name) => `Welcome, ${name}! Select a subject below to view the reviewer.`,
    (name) => `Hey ${name}, ready to review for Quarter 3? Pick a subject below.`,
    (name) => `Good luck studying today, ${name}! Choose a subject to start.`
  ];

  // Special classmate table (matches any alias in `names`, picks 1 random greeting from `greetings`)
  const SPECIAL_GREETINGS = [
    {
      id: "gf",
      requiresSafeword: true,
      names: ["angelique", "eve", "angie"],
      greetings: [
        (name) => `Heloo my baby wifeyy❤️ Good luck reviewing today, I'm rooting for you! :>>>`,
        (name) => `Welcome back my babyyy wifeyy✨✨ Don't stress too much—you've got this! <33`,
        (name) => `Heyooo my wifeyy my darlingg 💕 Pick any subject below and take your time studying. :33`
      ]
    },
    {
      names: ["sam", "samantha", "nicole"],
      greetings: [
        (name) => `Wassup ${name}! Ready to ace Quarter 3? Pick a subject below.`,
        (name) => `Welcome in, ${name}! Time to speedrun these Quarter 3 notes.`,
        (name) => `Hey ${name}, glad you're here—choose a subject to review!`
      ]
    },
    {
      names: ["belle", "bella", "dulcea"],
      greetings: [
        (name) => `hello dae ${name}! Ready to lock in for Quarter 3? Select a subject below.`,
        (name) => `wasup dae, ${name}! Hope these notes help you breeze through review.`,
        (name) => `good to see u dae, ${name}! Pick a subject to get started.`
      ]
    },
    {
      names: ["john", "wayne"],
      greetings: [
        (name) => `Supppp ${name}! Ready to grind Quarter 3 notes? Pick a subject below.`,
        (name) => `Welcome brooo, ${name}! Let's get this Quarter 3 review done.`,
        (name) => `Yoooooo manyak ${name}, choose your subject below and lock in!`
      ]
    },
    {
      names: ["xeric", "khazar"],
      greetings: [
        (name) => `Yooo ${name} my mann! Ready to conquer Quarter 3? Select a subject below.`,
        (name) => `Welcome back broo, ${name}! Pick a subject and start reviewing.`,
        (name) => `WASSUP ${name}, good luck—choose a subject below!`
      ]
    },
    {
      names: ["qth", "avi", "xavior"],
      greetings: [
        (name) => `Hey Benjamin! Ready to dive into the Quarter 3 reviewer?`,
        (name) => `Welcome, palautog! Pick a subject below and let's review.`,
        (name) => `Yo ${name}, glad you stopped by—choose a subject to study!`
      ]
    },
    {
      names: ["javiz", "javis", "kean"],
      greetings: [
        (name) => `Manyak! Time to review for Quarter 3—pick a subject below.`,
        (name) => `Welcome, Maniac! Let's get those high scores this quarter.`,
        (name) => `Hey palautog, select a subject below to start studying!`
      ]
    },
    {
      names: ["enzo", "omega"],
      greetings: [
        (name) => `Yo champ Enzoo! Ready to power through Quarter 3? Pick a subject below.`,
        (name) => `Welcome in, ${name} broo! Choose a subject to start reviewing.`,
        (name) => `Wassuppp ${name}, lock-in mode—select a subject below!`
      ]
    },
    {
      names: ["zhiena", "zhieña"],
      greetings: [
        (name) => `Hey indae ${name}! Ready for Quarter 3 review? Pick a subject below.`,
        (name) => `Welcome, inday ${name}! Hope these notes make studying way easier.`,
        (name) => `Hello ${name}! Choose any subject below to get started.`
      ]
    },
    {
      names: ["kyla", "felicia"],
      greetings: [
        (name) => `Wassup Kyla! Ready to review Quarter 3? Select a subject below.`,
        (name) => `Welcome, Kyla! You're gonna crush these Quarter 3 topics.`,
        (name) => `Wasgood Kyla! Pick a subject below and start studying.`
      ]
    },
    {
      names: ["zhaina", "brianne", "xhamir"],
      greetings: [
        (name) => `Hi indae! Welcome to the Quarter 3 Reviewer Hub!`,
        (name) => `Helo inday! Ready to review? Pick a subject below to start.`,
        (name) => `Welcome in, Zhaina! Good luck studying for Quarter 3!`
      ]
    },
    {
      names: ["zyke"],
      greetings: [
        (name) => `Yo Manyak! Ready to lock in for Quarter 3? Pick a subject below.`,
        (name) => `Sup ${name}! Choose a subject below and let's review.`,
        (name) => `Welcome, ${name}! Time to crush Quarter 3.`
      ]
    },
    {
      names: ["adriel", "musashi"],
      greetings: [
        (name) => `Yo ${name}! Ready to sharpen up for Quarter 3? Pick a subject below.`,
        (name) => `Welcome, Manyak! Select a subject below to begin reviewing.`,
        (name) => `Hello Jenny Mod User, let's get through these Quarter 3 notes!`
      ]
    },
    {
      names: ["mackhenzie"],
      greetings: [
        (name) => `Manyak ${name}! Ready to review Quarter 3? Select a subject below.`,
        (name) => `Welcome, manyakiz! Hope these notes help with your study session.`,
        (name) => `Manyakiz! Pick a subject below to get started.`
      ]
    },
    {
      names: ["michael", "lision"],
      greetings: [
        (name) => `YOO MICHAELLLL! Ready for Quarter 3 review? Pick a subject below.`,
        (name) => `Welcome, ${name}! Let's get these Quarter 3 lessons covered.`,
        (name) => `Helooooo ${name}, choose a subject below and start studying!`
      ]
    }
  ];

  const subtitleEl = document.querySelector(".subtitle");
  const topBarEl = document.querySelector(".top-bar");
  if (!subtitleEl) return;

  function normalize(str) {
    return String(str || "").trim().toLowerCase();
  }

  function formatDisplayName(str) {
    const clean = String(str || "").trim().split(/\s+/)[0] || "";
    return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : "";
  }

  function findGroup(firstName) {
    const norm = normalize(firstName);
    return SPECIAL_GREETINGS.find((entry) => entry.names.includes(norm)) || null;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function applyGreeting(firstName, isVerifiedGf) {
    const displayName = formatDisplayName(firstName);
    const group = findGroup(displayName);

    let pool = REGULAR_GREETINGS;
    if (group) {
      if (group.requiresSafeword && !isVerifiedGf) {
        pool = REGULAR_GREETINGS;
      } else {
        pool = group.greetings;
      }
    }

    const chosen = pickRandom(pool);
    subtitleEl.textContent = typeof chosen === "function" ? chosen(displayName) : chosen;
  }

  // Add a "Change Name" button in the top bar
  let changeNameBtn = document.getElementById("crhChangeNameBtn");
  if (!changeNameBtn && topBarEl) {
    changeNameBtn = document.createElement("button");
    changeNameBtn.type = "button";
    changeNameBtn.id = "crhChangeNameBtn";
    changeNameBtn.className = "btn-theme";
    changeNameBtn.textContent = "Change Name";
    changeNameBtn.addEventListener("click", () => {
      openNameGate(localStorage.getItem(NAME_STORAGE_KEY) || "");
    });
    topBarEl.appendChild(changeNameBtn);
  }

  // Build Modal Overlay
  const overlay = document.createElement("div");
  overlay.className = "crh-gate-overlay";
  overlay.innerHTML = `
    <div class="crh-gate-card" role="dialog" aria-modal="true" aria-labelledby="crhGateTitle">
      <div class="badge" style="margin-bottom: 12px;">Quarter 3 &bull; Welcome</div>
      <h2 id="crhGateTitle" class="crh-gate-title">What's your first name?</h2>
      <p class="crh-gate-privacy">
        Please enter your <strong>first name only</strong> (no last names). Your name is saved only on your device to personalize your greeting—never collected or used for anything sketchy.
      </p>

      <!-- Step 1: Enter First Name -->
      <form id="crhStepInput" class="crh-gate-step">
        <input
          type="text"
          id="crhFirstNameInput"
          class="crh-gate-input"
          placeholder="Enter your first name..."
          maxlength="24"
          autocomplete="given-name"
          required
        />
        <div id="crhGateError" class="crh-gate-error"></div>
        <button type="submit" class="crh-gate-btn">Continue &rarr;</button>
      </form>

      <!-- Step 2: Confirm Name -->
      <div id="crhStepConfirm" class="crh-gate-step" style="display: none;">
        <p class="crh-gate-confirm-text">Is <strong id="crhConfirmNameLabel"></strong> correct?</p>
        <div class="crh-gate-btn-row">
          <button type="button" id="crhEditNameBtn" class="crh-gate-btn secondary">Edit</button>
          <button type="button" id="crhConfirmNameBtn" class="crh-gate-btn">Yes, that's me</button>
        </div>
      </div>

      <!-- Step 3: Safeword Check (only if GF name entered) -->
      <form id="crhStepSafeword" class="crh-gate-step" style="display: none;">
        <p class="crh-gate-confirm-text">
          Hold up—this name is reserved! Enter the <strong>safeword</strong> to unlock your special greeting, or continue as a regular guest.
        </p>
        <input
          type="password"
          id="crhSafewordInput"
          class="crh-gate-input"
          placeholder="Enter safeword..."
          autocomplete="off"
        />
        <div id="crhSafewordError" class="crh-gate-error"></div>
        <div class="crh-gate-btn-row">
          <button type="button" id="crhSkipSafewordBtn" class="crh-gate-btn secondary">Regular Greeting</button>
          <button type="submit" class="crh-gate-btn">Unlock</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  const stepInput = overlay.querySelector("#crhStepInput");
  const stepConfirm = overlay.querySelector("#crhStepConfirm");
  const stepSafeword = overlay.querySelector("#crhStepSafeword");

  const nameInput = overlay.querySelector("#crhFirstNameInput");
  const gateError = overlay.querySelector("#crhGateError");
  const confirmLabel = overlay.querySelector("#crhConfirmNameLabel");
  const editNameBtn = overlay.querySelector("#crhEditNameBtn");
  const confirmNameBtn = overlay.querySelector("#crhConfirmNameBtn");

  const safewordInput = overlay.querySelector("#crhSafewordInput");
  const safewordError = overlay.querySelector("#crhSafewordError");
  const skipSafewordBtn = overlay.querySelector("#crhSkipSafewordBtn");

  let pendingName = "";

  function showStep(stepEl) {
    stepInput.style.display = "none";
    stepConfirm.style.display = "none";
    stepSafeword.style.display = "none";
    stepEl.style.display = "block";
  }

  function finishGate(finalName, verifiedGf) {
    localStorage.setItem(NAME_STORAGE_KEY, finalName);
    localStorage.setItem(VERIFIED_GF_KEY, verifiedGf ? "1" : "0");
    overlay.classList.remove("open");
    applyGreeting(finalName, verifiedGf);
  }

  function openNameGate(prefill = "") {
    pendingName = "";
    gateError.textContent = "";
    safewordError.textContent = "";
    safewordInput.value = "";
    nameInput.value = prefill;
    showStep(stepInput);
    overlay.classList.add("open");
    setTimeout(() => nameInput.focus(), 50);
  }

  stepInput.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = nameInput.value.trim();
    if (!raw) {
      gateError.textContent = "Please enter your first name.";
      return;
    }
    if (raw.includes(" ")) {
      gateError.textContent = "First name only please (no spaces or last name).";
      return;
    }

    pendingName = formatDisplayName(raw);
    gateError.textContent = "";
    confirmLabel.textContent = pendingName;
    showStep(stepConfirm);
  });

  editNameBtn.addEventListener("click", () => {
    showStep(stepInput);
    nameInput.focus();
  });

  confirmNameBtn.addEventListener("click", () => {
    const group = findGroup(pendingName);
    if (group && group.requiresSafeword) {
      safewordError.textContent = "";
      safewordInput.value = "";
      showStep(stepSafeword);
      safewordInput.focus();
      return;
    }
    finishGate(pendingName, false);
  });

  stepSafeword.addEventListener("submit", (e) => {
    e.preventDefault();
    const attempt = normalize(safewordInput.value);
    if (attempt && attempt === normalize(GF_SAFEWORD)) {
      finishGate(pendingName, true);
    } else {
      safewordError.textContent = "Wrong safeword! Try again or choose Regular Greeting.";
    }
  });

  skipSafewordBtn.addEventListener("click", () => {
    finishGate(pendingName, false);
  });

  // Check if user already entered their name on this device
  const savedName = localStorage.getItem(NAME_STORAGE_KEY);
  const savedVerifiedGf = localStorage.getItem(VERIFIED_GF_KEY) === "1";

  if (savedName) {
    applyGreeting(savedName, savedVerifiedGf);
  } else {
    openNameGate();
  }
});
