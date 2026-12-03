// Settings → Backend Server: when localStorage "backendUrl" is set, same-origin
// /api/* calls are sent to that server instead. Blank means this site.
(function () {
    const original = window.fetch;
    if (typeof original !== "function") return;
    window.fetch = function (input, init) {
        try {
            const base = (localStorage.getItem("backendUrl") || "").trim().replace(/\/+$/, "");
            if (base) {
                const url = typeof input === "string" ? input : input && input.url;
                if (typeof url === "string" && url.startsWith("/api/")) {
                    const target = base + url;
                    input = typeof input === "string" ? target : new Request(target, input);
                }
            }
        } catch {}
        return original.call(this, input, init);
    };
})();
