const backendURL = "http://127.0.0.1:5000";

const languageSelect = document.getElementById("languageSelect");
const summarizeBtn = document.getElementById("summarizeBtn");
const nextBtn = document.getElementById("nextBtn");

const statusEl = document.getElementById("status");
const articleTitleEl = document.getElementById("articleTitle");
const articleMetaEl = document.getElementById("articleMeta");
const summaryBox = document.getElementById("summaryBox");
const audioPlayer = document.getElementById("audioPlayer");

let currentPage = 1;
let currentLang = "en";

function setStatus(msg, error = false) {
  statusEl.textContent = msg;
  statusEl.className = error ? "error" : "";
}

summarizeBtn.addEventListener("click", () => {
  currentLang = languageSelect.value;
  currentPage = 1;
  loadAndSummarize();
});

nextBtn.addEventListener("click", () => {
  currentLang = languageSelect.value;
  currentPage++;
  loadAndSummarize();
});

async function loadAndSummarize() {
  try {
    setStatus("⏳ Fetching latest news...");
    summaryBox.textContent = "";
    audioPlayer.src = "";

    const newsRes = await fetch(`${backendURL}/get-news?page=${currentPage}`);
    const newsData = await newsRes.json();

    if (!newsRes.ok || newsData.error) throw new Error(newsData.error);

    articleTitleEl.textContent = newsData.title;
    articleMetaEl.textContent = `${newsData.source}  ${newsData.published_at}`;

    setStatus("⏳ Summarizing & generating audio...");

    const sumRes = await fetch(`${backendURL}/summarize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: newsData.article,
        lang: currentLang
      })
    });

    const sumData = await sumRes.json();
    if (!sumRes.ok || sumData.error) throw new Error(sumData.error);

    summaryBox.textContent = sumData.summary;

    audioPlayer.src = sumData.audio;
    audioPlayer.autoplay = true;

    audioPlayer.addEventListener("canplay", () => {
      audioPlayer.play().catch(err => console.log("Autoplay blocked:", err));
    });

    setStatus("✅ Done!");
  } catch (e) {
    setStatus("❌ Error: " + e.message, true);
  }
}

window.onload = () => {
  setStatus("Ready. Click ‘Get Latest News’. ");
};
