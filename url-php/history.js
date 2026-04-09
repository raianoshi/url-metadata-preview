async function loadHistory() {
  try {
    const res = await fetch("history.php?action=list", {
      method: "GET"
    });
    const history = await res.json();

    const historyList = document.getElementById("historyList");
    historyList.innerHTML = "";

    if (!Array.isArray(history) || history.length === 0) {
      historyList.innerHTML = '<div class="empty-message"><p>No preview history yet</p></div>';
      return;
    }

    history.forEach(item => {
      const date = new Date(item.timestamp).toLocaleString();
      const div = document.createElement("div");
      div.className = "history-item";
      div.innerHTML = `
        ${item.image ? `<img src="${item.image}" alt="preview" onerror="this.style.display='none'">` : ""}
        <div class="history-item-content">
          <h3>${item.title || "No title"}</h3>
          <p>${item.description || "No description"}</p>
          <a href="${item.url}" target="_blank" class="history-item-url">${item.url}</a>
          <div class="timestamp">${date}</div>
        </div>
        <button class="delete-btn" onclick="deleteHistoryEntry(${item.id})">Delete</button>
      `;
      historyList.appendChild(div);
    });
  } catch (err) {
    console.error("Error loading history:", err);
  }
}

async function deleteHistoryEntry(id) {
  try {
    await fetch(`history.php?action=delete&id=${id}`, { method: "DELETE" });
    loadHistory();
  } catch (err) {
    console.error("Error deleting entry:", err);
  }
}

async function clearAllHistory() {
  if (confirm("Are you sure you want to clear all history?")) {
    try {
      await fetch("history.php?action=list", { method: "DELETE" });
      loadHistory();
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  }
}

// Load history on page load
loadHistory();
