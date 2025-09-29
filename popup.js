document.getElementById('refresh').addEventListener('click', async () => {
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
if (!tab) return;
chrome.scripting.executeScript({
target: { tabId: tab.id },
func: () => {
// find the floating box from content_script and trigger a refresh
const header = document.querySelector('#jpdf-floating-date .jpdf-header');
if (header) header.click();
else window.location.reload();
}
});
});