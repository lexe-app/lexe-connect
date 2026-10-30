const request = document.getElementById("request");
const showRequest = (connectionString) => {
    QRCode.toCanvas(document.getElementById("qr"), connectionString, {
        width: 256,
        margin: 0,
    });
    document.getElementById("open").href = connectionString;
    document.getElementById("connection-string").textContent = connectionString;
    request.classList.remove("loading");
};
showRequest(document.getElementById("connection-string").textContent);

// Switch the toggle at once, then swap in the new session's request when
// its page arrives. A click made while one is loading supersedes it.
let switches = 0;
for (const link of document.querySelectorAll(".modes a")) {
    link.onclick = async (event) => {
        event.preventDefault();
        if (link.classList.contains("active")) return;
        document.querySelector(".modes a.active").classList.remove("active");
        link.classList.add("active");
        document.getElementById("mode-hint").textContent = link.dataset.hint;
        request.classList.add("loading");
        const attempt = ++switches;
        const res = await fetch(link.href).catch(() => null);
        if (attempt !== switches) return;
        if (!res?.ok) return location.assign(link.href);
        const html = await res.text();
        const page = new DOMParser().parseFromString(html, "text/html");
        history.replaceState(null, "", res.url);
        showRequest(page.getElementById("connection-string").textContent);
    };
}

const copy = document.getElementById("copy");
copy.onclick = async () => {
    const text = document.getElementById("connection-string").textContent;
    await navigator.clipboard.writeText(text);
    copy.textContent = "Copied";
    setTimeout(() => (copy.textContent = "Copy"), 1500);
};

const check = async () => {
    const res = await fetch(location.pathname + "/status");
    // Expired: reload into the expired page rather than show a stale QR.
    if (res.status === 404) return location.reload();
    if (res.status !== 200) return;
    const html = await res.text();
    document.getElementById("request").hidden = true;
    const result = document.getElementById("result");
    result.innerHTML = html;
    result.hidden = false;
    if (html.includes("data-done")) clearInterval(poll);
};
const poll = setInterval(check, 1000);
check();
