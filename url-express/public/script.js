async function fetchPreview() {
  const url = document.getElementById("urlInput").value;

  const previewDiv = document.getElementById("preview");

  try {
    const res = await fetch("/preview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url }),
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    document.getElementById("previewTitle").textContent = data.title || "No title";
    document.getElementById("previewDesc").textContent = data.description || "No description";
    document.getElementById("previewLink").href = data.url;
    document.getElementById("previewLink").textContent = data.url;

    if (data.image) {
      document.getElementById("previewImage").src = data.image;
      document.getElementById("previewImage").style.display = "block";
    } else {
      document.getElementById("previewImage").style.display = "none";
    }

    previewDiv.classList.remove("hidden");

  } catch (err) {
    alert("Something went wrong");
  }
}