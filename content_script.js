// -------------------
// 1. Floating box helpers
// -------------------
const FLOAT_ID = "jpdf-floating-date";

function createFloatingBox() {
  let box = document.getElementById(FLOAT_ID);
  if (!box) {
    box = document.createElement("div");
    box.id = FLOAT_ID;
    box.className = "jpdf-box";
    box.innerHTML = `
      <div class="jpdf-header">Job Posted</div>
      <div class="jpdf-body">Searching...</div>
      <div class="jpdf-footer">(detected by extension)</div>
    `;
    document.body.appendChild(box);
  }
  return box;
}

function setFloatingText(text) {
  const box = createFloatingBox();
  const body = box.querySelector(".jpdf-body");
  if (body) body.innerHTML = text;
}

// -------------------
// 2. Date finder
// -------------------
function formatDateTime(dateStr) {
  try {
    const date = new Date(dateStr);
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short"
    };
    return date.toLocaleString(undefined, options);
  } catch (e) {
    return dateStr;
  }
}

function formatRelative(dateStr) {
  try {
    const posted = new Date(dateStr);
    const now = new Date();
    const diffMs = now - posted;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  } catch (e) {
    return "";
  }
}

function findJobPostedDate() {
  // 1. Check meta tags
  const metaTags = [
    "meta[property='article:published_time']",
    "meta[property='og:updated_time']",
    "meta[name='datePosted']",
    "meta[name='date']"
  ];
  for (const selector of metaTags) {
    const el = document.querySelector(selector);
    if (el && (el.content || el.getAttribute("content"))) {
      const raw = el.content || el.getAttribute("content");
      return `${formatDateTime(raw)}<br><small>${formatRelative(raw)}</small>`;
    }
  }

  // 2. Check raw HTML for published_at
  const html = document.documentElement.innerHTML;
  const matchJson = html.match(/"published_at"\s*:\s*"([^"]+)"/);
  if (matchJson) {
    const raw = matchJson[1];
    return `${formatDateTime(raw)}<br><small>${formatRelative(raw)}</small>`;
  }

  // 3. Fallback: visible text
  const bodyText = document.body.innerText;
  const regex = /(Posted on|Posted|Published on)\s*[:\-]?\s*([A-Za-z]+\s\d{1,2},\s\d{4}|\d{4}-\d{2}-\d{2})/i;
  const match = bodyText.match(regex);
  if (match) {
    return match[2]; // already human-readable
  }

  return null;
}

// -------------------
// 3. Kickoff
// -------------------
function runDetectionAndUpdate() {
  const dateStr = findJobPostedDate();
  if (dateStr) {
    setFloatingText(dateStr);
  } else {
    setFloatingText("Searching...");
  }
}

// Run immediately + observe changes
createFloatingBox();
runDetectionAndUpdate();

// Disconnect observer after first successful detection
const observer = new MutationObserver(() => {
  if (findJobPostedDate()) {
    runDetectionAndUpdate();
    observer.disconnect();
  }
});
observer.observe(document.body, { childList: true, subtree: true });