document.addEventListener("DOMContentLoaded", () => {
  const subjectKey = (document.body.dataset.subject || "").toLowerCase();
  if (!subjectKey || typeof SUBJECT_CONFIG === "undefined" || !SUBJECT_CONFIG[subjectKey]) {
    return; // Do not render on index.html or theme.html unless a valid subject is set
  }

  // --- Config ---
  const REPORT_ENDPOINT = "/api/report";
  const CHAT_COOLDOWN_MS = 4000;     // 4 seconds between chat messages
  const REPORT_COOLDOWN_MS = 60000;  // 1 minute (60s) between Discord reports
  const TYPE_CHUNK_DELAY_MS = 28;    // Speed of live typing reveal

  const currentSubject = SUBJECT_CONFIG[subjectKey];
  const STORAGE_KEY = `q3_notes_chat_${subjectKey}`;
  const REPORT_TIME_KEY = "crh_last_report_time";
  const AUTO_OPEN_KEY = "crh_auto_open_chat";

  let lastChatSentAt = 0;
  let isSendingChat = false;
  let isSendingReport = false;
  let reportCooldownTimer = null;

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
    clone
      .querySelectorAll("nav, header, footer, script, style, .crh-chat-box, .crh-chat-toggle, .crh-selection-btn")
      .forEach((el) => el.remove());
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

  // Safe HTML escaping & Markdown formatting
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function formatMessageHtml(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    const htmlParts = [];
    let inList = false;

    const closeList = () => {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed) {
        closeList();
        continue;
      }

      const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
      if (headingMatch) {
        closeList();
        htmlParts.push(`<div class="crh-msg-heading">${formatInline(headingMatch[1])}</div>`);
        continue;
      }

      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        if (!inList) {
          htmlParts.push('<ul class="crh-msg-list">');
          inList = true;
        }
        htmlParts.push(`<li>${formatInline(bulletMatch[1])}</li>`);
        continue;
      }

      closeList();
      htmlParts.push(`<p class="crh-msg-p">${formatInline(trimmed)}</p>`);
    }

    closeList();
    return htmlParts.join("") || escapeHtml(rawText);
  }

  // Build Chat UI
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
        <button type="button" class="crh-chat-icon-btn" id="crhReportBtn" title="Report an issue or give feedback">Report</button>
        <button type="button" class="crh-chat-icon-btn" id="crhClearBtn" title="Clear chat history">Clear</button>
        <button type="button" class="crh-chat-icon-btn" id="crhCloseBtn" title="Close">✕</button>
      </div>
    </div>

    <div class="crh-report-panel" id="crhReportPanel" style="display: none;">
      <div class="crh-report-title">Report an Issue or Feedback (${currentSubject.label})</div>
      <textarea class="crh-report-textarea" id="crhReportText" rows="3" placeholder="Wrong answer, missing notes, or bug? Let Ludzkie know..."></textarea>
      <div class="crh-report-actions">
        <span class="crh-report-status" id="crhReportStatus"></span>
        <div>
          <button type="button" class="crh-chat-icon-btn" id="crhReportCancel">Cancel</button>
          <button type="button" class="crh-chat-send" id="crhReportSend">Send Report</button>
        </div>
      </div>
    </div>

    <div class="crh-chat-messages" id="crhMessages"></div>
    <form class="crh-chat-form" id="crhForm">
      <input type="text" class="crh-chat-input" id="crhInput" placeholder="Ask about ${currentSubject.label}..." autocomplete="off" required />
      <button type="submit" class="crh-chat-send" id="crhSendBtn">Send</button>
    </form>
  `;

  // Floating "Ask AI About This" selection pill
  const selectionBtn = document.createElement("button");
  selectionBtn.type = "button";
  selectionBtn.className = "crh-selection-btn";
  selectionBtn.textContent = "Ask AI ✨";
  selectionBtn.style.display = "none";

  document.body.appendChild(toggleBtn);
  document.body.appendChild(chatBox);
  document.body.appendChild(selectionBtn);

  const messagesEl = chatBox.querySelector("#crhMessages");
  const formEl = chatBox.querySelector("#crhForm");
  const inputEl = chatBox.querySelector("#crhInput");
  const sendBtn = chatBox.querySelector("#crhSendBtn");
  const clearBtn = chatBox.querySelector("#crhClearBtn");
  const closeBtn = chatBox.querySelector("#crhCloseBtn");

  // Report elements
  const reportBtn = chatBox.querySelector("#crhReportBtn");
  const reportPanel = chatBox.querySelector("#crhReportPanel");
  const reportText = chatBox.querySelector("#crhReportText");
  const reportStatus = chatBox.querySelector("#crhReportStatus");
  const reportCancel = chatBox.querySelector("#crhReportCancel");
  const reportSend = chatBox.querySelector("#crhReportSend");

  let selectedSnippet = "";

  function saveHistory() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-40)));
  }

  function startSendCooldown() {
    lastChatSentAt = Date.now();
    sendBtn.disabled = true;

    const timer = setInterval(() => {
      const remainingMs = CHAT_COOLDOWN_MS - (Date.now() - lastChatSentAt);
      if (remainingMs <= 0) {
        clearInterval(timer);
        if (!isSendingChat) {
          sendBtn.disabled = false;
          sendBtn.textContent = "Send";
        }
      } else {
        sendBtn.textContent = `${Math.ceil(remainingMs / 1000)}s`;
      }
    }, 250);
  }

  function syncReportCooldownUI() {
    if (reportCooldownTimer) {
      clearInterval(reportCooldownTimer);
      reportCooldownTimer = null;
    }

    const update = () => {
      const lastReportTime = Number(localStorage.getItem(REPORT_TIME_KEY) || 0);
      const remainingMs = REPORT_COOLDOWN_MS - (Date.now() - lastReportTime);

      if (remainingMs > 0) {
        const secsLeft = Math.ceil(remainingMs / 1000);
        reportSend.disabled = true;
        reportSend.textContent = `${secsLeft}s`;
        return true;
      }

      if (!isSendingReport) {
        reportSend.disabled = false;
        reportSend.textContent = "Send Report";
      }
      return false;
    };

    if (update()) {
      reportCooldownTimer = setInterval(() => {
        const stillCoolingDown = update();
        if (!stillCoolingDown && reportCooldownTimer) {
          clearInterval(reportCooldownTimer);
          reportCooldownTimer = null;
        }
      }, 250);
    }
  }

  function buildMessageBubble(msg) {
    const bubble = document.createElement("div");
    bubble.className = `crh-msg ${msg.role}`;

    const contentWrap = document.createElement("div");
    contentWrap.innerHTML = formatMessageHtml(msg.text);
    bubble.appendChild(contentWrap);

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
        bubble.appendChild(switchBtn);
      }
    }

    return bubble;
  }

  function renderMessages() {
    messagesEl.innerHTML = "";

    if (history.length === 0) {
      const welcome = document.createElement("div");
      welcome.className = "crh-msg assistant";
      welcome.textContent = `Hi! I'm your ${currentSubject.label} study helper. Ask me anything—or highlight any text in the notes to ask about it!`;
      messagesEl.appendChild(welcome);
      return;
    }

    history.forEach((msg) => {
      messagesEl.appendChild(buildMessageBubble(msg));
    });

    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function typeAssistantReply(bubbleEl, fullText) {
    return new Promise((resolve) => {
      const tokens = String(fullText || "").match(/\S+\s*/g) || [String(fullText || "")];
      let index = 0;

      const step = () => {
        if (index < tokens.length) {
          index += 1;
          const partial = tokens.slice(0, index).join("");
          bubbleEl.innerHTML = formatMessageHtml(partial);
          messagesEl.scrollTop = messagesEl.scrollHeight;
          setTimeout(step, TYPE_CHUNK_DELAY_MS);
        } else {
          bubbleEl.innerHTML = formatMessageHtml(fullText);
          messagesEl.scrollTop = messagesEl.scrollHeight;
          resolve();
        }
      };

      step();
    });
  }

  // --- "Ask AI About This" Highlight Selection Handler ---
  function updateSelectionButton() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      selectionBtn.style.display = "none";
      selectedSnippet = "";
      return;
    }

    const text = selection.toString().replace(/\s+/g, " ").trim();
    if (text.length < 3 || text.length > 500) {
      selectionBtn.style.display = "none";
      selectedSnippet = "";
      return;
    }

    const anchorNode = selection.anchorNode;
    const anchorEl = anchorNode?.nodeType === 3 ? anchorNode.parentElement : anchorNode;
    if (anchorEl && chatBox.contains(anchorEl)) {
      selectionBtn.style.display = "none";
      selectedSnippet = "";
      return;
    }

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    if (!rect.width && !rect.height) {
      selectionBtn.style.display = "none";
      return;
    }

    selectedSnippet = text;
    selectionBtn.style.display = "inline-flex";

    const btnWidth = selectionBtn.offsetWidth || 96;
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - btnWidth / 2),
      window.innerWidth - btnWidth - 12
    );
    const top = Math.max(12, rect.top - 42);

    selectionBtn.style.left = `${left}px`;
    selectionBtn.style.top = `${top}px`;
  }

  document.addEventListener("mouseup", () => setTimeout(updateSelectionButton, 10));
  document.addEventListener("touchend", () => setTimeout(updateSelectionButton, 50));
  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      selectionBtn.style.display = "none";
    }
  });

  selectionBtn.addEventListener("mousedown", (e) => e.preventDefault());
  selectionBtn.addEventListener("click", () => {
    if (!selectedSnippet) return;
    chatBox.classList.add("open");
    inputEl.value = `Explain this from the notes: "${selectedSnippet}"`;
    inputEl.focus();
    selectionBtn.style.display = "none";
    window.getSelection()?.removeAllRanges();
  });

  // --- Chat Controls ---
  toggleBtn.addEventListener("click", () => {
    chatBox.classList.toggle("open");
    if (chatBox.classList.contains("open")) {
      syncReportCooldownUI();
      inputEl.focus();
    }
  });

  closeBtn.addEventListener("click", () => {
    chatBox.classList.remove("open");
  });

  clearBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem(STORAGE_KEY);
    renderMessages();
  });

  // --- Report Controls + Double-Click Guard + 1-Minute Cooldown ---
  reportBtn.addEventListener("click", () => {
    const isHidden = reportPanel.style.display === "none";
    reportPanel.style.display = isHidden ? "block" : "none";
    reportStatus.textContent = "";
    syncReportCooldownUI();
    if (isHidden) reportText.focus();
  });

  reportCancel.addEventListener("click", () => {
    reportPanel.style.display = "none";
    reportStatus.textContent = "";
  });

  reportSend.addEventListener("click", async () => {
    if (isSendingReport) return;

    const lastReportTime = Number(localStorage.getItem(REPORT_TIME_KEY) || 0);
    const remainingReportMs = REPORT_COOLDOWN_MS - (Date.now() - lastReportTime);
    if (remainingReportMs > 0) {
      const secsLeft = Math.ceil(remainingReportMs / 1000);
      reportStatus.textContent = `Cooldown active: wait ${secsLeft}s before sending another report.`;
      syncReportCooldownUI();
      return;
    }

    const feedback = reportText.value.trim();
    if (!feedback) {
      reportStatus.textContent = "Please write a message first.";
      return;
    }

    // Lock immediately before any async work to block accidental double-clicks
    isSendingReport = true;
    reportSend.disabled = true;
    reportSend.textContent = "Sending...";
    reportStatus.textContent = "Sending...";

    const lastMessages = history
      .slice(-4)
      .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
      .join("\n");

    try {
      const res = await fetch(REPORT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          subject: `${currentSubject.label} (${currentSubject.page})`,
          feedback,
          recentChat: lastMessages || "No chat messages yet"
        })
      });

      if (res.ok) {
        localStorage.setItem(REPORT_TIME_KEY, String(Date.now()));
        reportText.value = "";
        reportStatus.textContent = "Sent to Ludzkie! 1-minute cooldown started.";
        setTimeout(() => {
          reportPanel.style.display = "none";
          reportStatus.textContent = "";
        }, 1600);
      } else {
        reportStatus.textContent = "Failed to send. Try again.";
      }
    } catch {
      reportStatus.textContent = "Network error.";
    } finally {
      isSendingReport = false;
      syncReportCooldownUI();
    }
  });

  // --- Send Message + Live Typing Effect + 4s Spam Cooldown ---
  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSendingChat) return;

    const text = inputEl.value.trim();
    if (!text) return;

    if (Date.now() - lastChatSentAt < CHAT_COOLDOWN_MS) {
      return;
    }

    isSendingChat = true;
    history.push({ role: "user", text });
    saveHistory();
    renderMessages();

    inputEl.value = "";
    inputEl.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "...";

    const assistantBubble = document.createElement("div");
    assistantBubble.className = "crh-msg assistant";

    const contentWrap = document.createElement("div");
    contentWrap.textContent = "Thinking...";
    assistantBubble.appendChild(contentWrap);
    messagesEl.appendChild(assistantBubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    let replyText = "";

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
      replyText = res.ok
        ? data.reply || "No reply returned."
        : `Error: ${data.error || "Could not reach the study bot."}`;
    } catch {
      replyText = "Network error. Please check your connection and try again.";
    }

    await typeAssistantReply(contentWrap, replyText);

    const target = detectSuggestedSubject(replyText);
    if (target) {
      const switchBtn = document.createElement("button");
      switchBtn.type = "button";
      switchBtn.className = "crh-switch-btn";
      switchBtn.textContent = `Switch to ${target.label} →`;
      switchBtn.addEventListener("click", () => {
        sessionStorage.setItem(AUTO_OPEN_KEY, "1");
        window.location.href = target.page;
      });
      assistantBubble.appendChild(switchBtn);
    }

    history.push({ role: "assistant", text: replyText });
    saveHistory();

    isSendingChat = false;
    inputEl.disabled = false;
    startSendCooldown();
    inputEl.focus();
  });

  renderMessages();
  syncReportCooldownUI();

  // Auto-open chat if redirected from another subject's switch button
  if (sessionStorage.getItem(AUTO_OPEN_KEY) === "1") {
    sessionStorage.removeItem(AUTO_OPEN_KEY);
    chatBox.classList.add("open");
    syncReportCooldownUI();
  }
});



