(function () {
  "use strict";

  const IS_MIRROR =
    location.hostname.endsWith("github.io") || location.protocol === "file:";
  const API_ORIGIN = IS_MIRROR ? "https://godotron.com" : "";

  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (s.startsWith("https://") || s.startsWith("http://") || s.startsWith("mailto:")) {
      return s;
    }
    return "";
  }

  function detectOsFamily() {
    const ua = (navigator.userAgent || "").toLowerCase();
    if (ua.includes("android")) return "android";
    if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ios")) return "ios";
    if (ua.includes("windows")) return "windows";
    if (ua.includes("mac os") || ua.includes("macintosh")) return "macos";
    if (ua.includes("linux")) return "linux";
    return "other";
  }

  function extractReferrerDomain() {
    const ref = (document.referrer || "").trim();
    if (!ref) return "direct";
    try {
      let host = new URL(ref).hostname.toLowerCase();
      if (host.startsWith("www.")) host = host.slice(4);
      if (host === "godotron.com" || host === "127.0.0.1" || host === "localhost") {
        return "internal";
      }
      return host.slice(0, 80) || "direct";
    } catch (_e) {
      return "direct";
    }
  }

  function sendMirrorPageview() {
    if (!location.hostname.endsWith("github.io")) return;
    try {
      const sp = new URLSearchParams(location.search || "");
      const pathRaw = location.pathname.replace(/^\/godotron-releases/, "") || "/";
      const payload = {
        path: pathRaw,
        lang: (document.documentElement.lang || "es").toLowerCase().startsWith("en") ? "en" : "es",
        os_family: detectOsFamily(),
        referrer_domain: extractReferrerDomain(),
        utm_source: sp.get("utm_source") || "",
        utm_medium: sp.get("utm_medium") || "",
        utm_campaign: sp.get("utm_campaign") || "",
        source: "pages_mirror",
      };
      fetch(`${API_ORIGIN}/api/v1/telemetry/pageview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch (_e) {}
  }

  async function renderCommunityLinks(containerId, lang) {
    const el = document.getElementById(containerId);
    if (!el) return;
    try {
      const res = await fetch("social_links.json");
      if (!res.ok) return;
      const data = await res.json();
      const items = [
        { key: "kickstarter", label: "Kickstarter", ico: "ico-trophy" },
        { key: "github_releases", label: "GitHub Releases", ico: "ico-download" },
        { key: "discord", label: "Discord", ico: "ico-globe" },
        { key: "instagram", label: "Instagram", ico: "ico-external" },
        { key: "youtube", label: "YouTube", ico: "ico-play" },
        { key: "itch", label: "itch.io", ico: "ico-external" },
      ];
      while (el.firstChild) el.removeChild(el.firstChild);
      let rendered = 0;
      items.forEach((item) => {
        const href = safeUrl(data[item.key]);
        if (!href) return;
        const a = document.createElement("a");
        a.className = "btn btn-secondary btn-sm";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "gt-ico gt-ico-sm");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", `assets/godotron-icons.svg#${item.ico}`);
        svg.appendChild(use);
        a.appendChild(svg);
        a.appendChild(document.createTextNode(" " + item.label));
        el.appendChild(a);
        rendered += 1;
      });
      const rss = document.createElement("a");
      rss.className = "btn btn-ghost btn-sm";
      rss.href = "rss.xml";
      const rSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      rSvg.setAttribute("class", "gt-ico gt-ico-sm");
      rSvg.setAttribute("aria-hidden", "true");
      const rUse = document.createElementNS("http://www.w3.org/2000/svg", "use");
      rUse.setAttribute("href", "assets/godotron-icons.svg#ico-book");
      rSvg.appendChild(rUse);
      rss.appendChild(rSvg);
      rss.appendChild(document.createTextNode(" " + (lang === "en" ? "RSS Releases" : "Feed RSS")));
      el.appendChild(rss);
      if (rendered === 0) {
        el.dataset.empty = "1";
      }
    } catch (_e) {}
  }

  window.GodotronGrowth = {
    sendMirrorPageview,
    renderCommunityLinks,
    getQueryParam: function (name) {
      try {
        return new URLSearchParams(location.search || "").get(name) || "";
      } catch (_e) {
        return "";
      }
    },
  };

  sendMirrorPageview();
})();
