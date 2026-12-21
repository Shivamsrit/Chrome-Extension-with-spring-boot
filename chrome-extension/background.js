
const DEFAULT_BACKEND = "http://localhost:8080/api/answer";

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "capture-and-answer") return;

  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true
  });

  await captureAndAnswer(tab);
});

chrome.action.onClicked.addListener(captureAndAnswer);

async function captureAndAnswer(tab) {
  if (!tab?.id || typeof tab.windowId !== "number") return;

  try {
    // Capture the page before showing the answer overlay.
    const screenshot = await chrome.tabs.captureVisibleTab(
        tab.windowId,
        { format: "png" }
    );

    const { backendUrl = DEFAULT_BACKEND } =
        await chrome.storage.sync.get("backendUrl");

    await ensureContentScript(tab.id);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        imageDataUrl: screenshot
      })
    });

    if (!response.ok) {
      let detail = "";
      try {
        const errBody = await response.json();
        detail = String(errBody.message || errBody.error || errBody.detail || "").trim();
      } catch (_) {}
      throw new Error(detail
          ? `HTTP ${response.status}: ${detail}`
          : `Backend returned ${response.status}`);
    }

    const data = await response.json();
    const answer = String(data.answer || "").trim();

    if (!answer) {
      throw new Error("The AI returned an empty answer.");
    }

    // Show only the final answer.
    await chrome.tabs.sendMessage(tab.id, {
      type: "QA_SHOW_ANSWER",
      text: answer
    });

  } catch (error) {
    console.error("Quick Answer Overlay:", error);

    try {
      await ensureContentScript(tab.id);

      await chrome.tabs.sendMessage(tab.id, {
        type: "QA_SHOW_ANSWER",
        text: `Error: ${String(error?.message || "Check backend/API settings").slice(0, 220)}`
      });
    } catch (_) {}
  }
}

async function ensureContentScript(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: "QA_PING"
    });
  } catch (_) {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
  }
}