const connectionString =
    document.getElementById("connection-string").textContent;
QRCode.toCanvas(document.getElementById("qr"), connectionString, {
    width: 256,
    margin: 0,
});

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
