document.addEventListener("DOMContentLoaded", () => {
  const subjectKey = (document.body.dataset.subject || "").toLowerCase();
  if (!subjectKey || typeof SUBJECT_CONFIG === "undefined" || !SUBJECT_CONFIG[subjectKey]) {
    return; // Do not render on index.html or theme.html unless a valid subject is set
  }

  const currentSubject = SUBJECT_CONFIG[subjectKey];
  const STORAGE_KEY = `q3_notes_chat_${subjectKey}`;
  const AUTO_OPEN_KEY = "crh_auto_open_chat";

  // Load saved messages for this subject on this device
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    history = [];
  }

  // Extract visible notes text from the page (excluding nav/header/footer/chat)
  function getPageNotes() {
    const mainEl = document.querySelector("main") || document.body;
    const clone = mainEl.cloneNode(true);
    clone.querySelectorAll("nav, header, footer, script, style, .crh-chat-box, .crh-chat-toggle").forEach((el) => el.remove());
    return (clone.innerText || "").replace(/\s+/g, " ").trim();
  }

  // Detect if the assistant suggested switching to another subject
  function detectSuggestedSubject(replyText) {
    const lower = replyText.toLowerCase();
    for (const [key, info] of Object.entries(SUBJECT_CONFIG)) {
      if (key === subjectKey) continue;
      if (lower.includes(info.label.toLowerCase()) || lower.includes(` ${key} `)) {
        return { key, ...info };
      }
    }
    return null;
  }

  // Build UI
  const toggleBtn = document.createElement("button");
  toggleBtn.className = "crh-chat-toggle";
  toggleBtn.textContent = `Ask ${currentSubject.label} AI`;

  const chatBox = document.createElement("div");
  chatBox.className = "crh-chat-box";
  chatBox.innerHTML = `
    <div class="crh-chat-header">
      <div>
        <div class="crh-chat-title">${currentSubject.label} Study Bot</div>
        <div class="crh-chat-subtitle">Quarter 3 Reviewer Assistant</div>
      </div>
      <div class="crh-chat-actions">
        <button type="button" class="crh-chat-icon-btn" id="crhClearBtn" title="Clear chat history">Clear</button>
        <button type="button" class="crh-chat-icon-btn" id="crhCloseBtn" title="Close">✕</button>
      </div>
    </div>
    <div class="crh-chat-messages" id="crhMessages"></div>
    <form class="crh-chat-form" id="crhForm">
      <input type="text" class="crh-chat-input" id="crhInput" placeholder="Ask about ${currentSubject.label}..." autocomplete="off" required />
      <button type="submit" class="crh-chat-send" id="crhSendBtn">Send</button>
    </form>
  `;

  document.body.appendChild(toggleBtn);
  document.body.appendChild(chatBox);

  const messagesEl = chatBox.querySelector("#crhMessages");
  const formEl = chatBox.querySelector("#crhForm");
  const inputEl = chatBox.querySelector("#crhInput");
  const sendBtn = chatBox.querySelector("#crhSendBtn");
  const clearBtn = chatBox.querySelector("#crhClearBtn");
  const closeBtn = chatBox.querySelector("#crhCloseBtn");

  function saveHistory() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-40)));
  }

  function renderMessages() {
    messagesEl.innerHTML = "";

    if (history.length === 0) {
      const welcome = document.createElement("div");
      welcome.className = "crh-msg assistant";
      welcome.textContent = `Hi! I'm your ${currentSubject.label} study helper. Ask me anything about your Quarter 3 ${currentSubject.label} notes!`;
      messagesEl.appendChild(welcome);
      return;
    }

    history.forEach((msg) => {
      const bubble = document.createElement("div");
      bubble.className = `crh-msg ${msg.role}`;
      bubble.textContent = msg.text;

      if (msg.role === "assistant") {
        const target = detectSuggestedSubject(msg.text);
        if (target) {
          const switchBtn = document.createElement("button");
          switchBtn.type = "button";
          switchBtn.className = "crh-switch-btn";
          switchBtn.textContent = `Switch to ${target.label} →`;
          switchBtn.addEventListener("click", () => {
            sessionStorage.setItem(AUTO_OPEN_KEY, "1");
            window.location.href = target.page;
          });
          bubble.appendChild(document.createElement("br"));
          bubble.appendChild(switchBtn);
        }
      }

      messagesEl.appendChild(bubble);
    });

    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  toggleBtn.addEventListener("click", () => {
    chatBox.classList.toggle("open");
    if (chatBox.classList.contains("open")) inputEl.focus();
  });

  closeBtn.addEventListener("click", () => {
    chatBox.classList.remove("open");
  });

  clearBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem(STORAGE_KEY);
    renderMessages();
  });

  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;

    history.push({ role: "user", text });
    saveHistory();
    renderMessages();

    inputEl.value = "";
    inputEl.disabled = true;
    sendBtn.disabled = true;

    const typing = document.createElement("div");
    typing.className = "crh-msg assistant";
    typing.textContent = "Thinking...";
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subjectKey,
          subjectLabel: currentSubject.label,
          message: text,
          history: history.slice(0, -1),
          pageNotes: getPageNotes()
        })
      });

      const data = await res.json();
      typing.remove();

      const replyText = res.ok
        ? data.reply
        : `Error: ${data.error || "Could not reach the study bot."}`;

      history.push({ role: "assistant", text: replyText });
      saveHistory();
      renderMessages();
    } catch {
      typing.remove();
      history.push({ role: "assistant", text: "Network error. Please check your connection and try again." });
      saveHistory();
      renderMessages();
    } finally {
      inputEl.disabled = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  });

  renderMessages();

  // Auto-open chat if redirected from another subject's switch button
  if (sessionStorage.getItem(AUTO_OPEN_KEY) === "1") {
    sessionStorage.removeItem(AUTO_OPEN_KEY);
    chatBox.classList.add("open");
  }
});
