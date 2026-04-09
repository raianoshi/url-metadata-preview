import { useEffect, useState } from "react";
import "./History.css";

export default function History({ onBack }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await fetch("http://localhost:5001/history");
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading history:", err);
    }
    setLoading(false);
  };

  const deleteEntry = async (id) => {
    try {
      await fetch(`http://localhost:5001/history/${id}`, {
        method: "DELETE",
      });
      loadHistory();
    } catch (err) {
      console.error("Error deleting entry:", err);
    }
  };

  const clearAllHistory = async () => {
    if (confirm("Are you sure you want to clear all history?")) {
      try {
        await fetch("http://localhost:5001/history", {
          method: "DELETE",
        });
        loadHistory();
      } catch (err) {
        console.error("Error clearing history:", err);
      }
    }
  };

  return (
    <div className="history-page">
      <div className="nav-buttons">
        <button className="back-btn" onClick={onBack}>
          ← Back to Previewer
        </button>
        <button className="clear-btn" onClick={clearAllHistory}>
          Clear All History
        </button>
      </div>

      <h1>Preview History</h1>

      {loading ? (
        <p>Loading...</p>
      ) : history.length === 0 ? (
        <div className="empty-message">
          <p>No preview history yet</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <div key={item.id} className="history-item">
              {item.image && (
                <img
                  src={item.image}
                  alt="preview"
                  className="history-image"
                  onError={(e) => (e.target.style.display = "none")}
                />
              )}
              <div className="history-content">
                <h3>{item.title || "No title"}</h3>
                <p>{item.description || "No description"}</p>
                <a href={item.url} target="_blank" rel="noreferrer" className="history-url">
                  {item.url}
                </a>
                <div className="timestamp">
                  {new Date(item.timestamp).toLocaleString()}
                </div>
              </div>
              <button
                className="delete-btn"
                onClick={() => deleteEntry(item.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
