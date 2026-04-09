import { useState } from "react";
import "./App.css";
import History from "./History";

export default function App() {
  const [url, setUrl] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const fetchPreview = async () => {
    if (!url) return;

    setLoading(true);
    setData(null);

    try {
      const res = await fetch("http://localhost:5001/preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const result = await res.json();
      setData(result);
    } catch (err) {
      setData({ error: "Failed to fetch preview" });
    }

    setLoading(false);
  };

  if (showHistory) {
    return <History onBack={() => setShowHistory(false)} />;
  }

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1>URL Metadata Previewer</h1>
        <button onClick={() => setShowHistory(true)} style={{ padding: "10px 20px", background: "#0066cc", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "1em" }}>
          View History
        </button>
      </div>

      <input
        type="text"
        placeholder="Enter a URL..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />

      <button onClick={fetchPreview}>Preview</button>

      {loading && <p>Loading...</p>}

      {data && !data.error && (
        <div className="preview">
          {data.image && <img src={data.image} alt="preview" />}
          <h2>{data.title || "No title"}</h2>
          <p>{data.description || "No description"}</p>
          <a href={data.url} target="_blank" rel="noreferrer">
            Visit Site
          </a>
        </div>
      )}

      {data?.error && <p>{data.error}</p>}
    </div>
  );
}