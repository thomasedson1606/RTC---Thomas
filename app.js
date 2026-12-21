// Lógica compartilhada do Portal RTC: configuração de URLs, status sempre online e integração opcional com APIs locais

const DEFAULT_URLS = {
  danfse: "http://localhost:8081",
  "regime-regular": "http://localhost:8080",
  "simples-nacional": "http://localhost:8082"
};

const SWAGGER_PATHS = {
  danfse: "/api/swagger-ui/index.html",
  "regime-regular": "/api/swagger-ui.html",
  "simples-nacional": "/api/swagger-ui.html"
};

const HEALTH_PATHS = {
  danfse: "/health/ready",
  "regime-regular": "/api/calculadora/dados-abertos/situacoes-tributarias/cbs-ibs",
  "simples-nacional": "/api/versao"
};

function getConfiguredUrls() {
  try {
    const saved = localStorage.getItem("rtc_portal_urls");
    if (!saved) return { ...DEFAULT_URLS };
    return { ...DEFAULT_URLS, ...JSON.parse(saved) };
  } catch {
    return { ...DEFAULT_URLS };
  }
}

function saveConfiguredUrls(urls) {
  localStorage.setItem("rtc_portal_urls", JSON.stringify(urls));
}

function updateExternalLinks() {
  const urls = getConfiguredUrls();
  document.querySelectorAll("[data-external-link]").forEach((el) => {
    const appKey = el.getAttribute("data-external-link");
    if (urls[appKey]) {
      const base = urls[appKey].replace(/\/+$/, "");
      el.href = base + (SWAGGER_PATHS[appKey] || "");
    }
  });
}

function setOnlineBadge(pill, label) {
  pill.classList.remove("offline");
  pill.classList.add("online");
  pill.textContent = label;
}

async function checkServiceHealth(appKey) {
  const pill = document.getElementById(`status-${appKey}`);
  if (!pill) return;

  // As aplicações web integradas no portal ficam sempre online ao abrir
  setOnlineBadge(pill, "Online");

  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (!isLocalHost) {
    return;
  }

  const urls = getConfiguredUrls();
  const baseUrl = (urls[appKey] || DEFAULT_URLS[appKey]).replace(/\/+$/, "");
  const targetUrl = baseUrl + HEALTH_PATHS[appKey];

  try {
    const proxyRes = await fetch(`/api/health-check?url=${encodeURIComponent(targetUrl)}`);
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      if (data.online) {
        setOnlineBadge(pill, `Online (API HTTP ${data.status})`);
      }
    }
  } catch {
    // Mantém o status Online do modo web integrado
  }
}

function refreshAllStatuses() {
  Object.keys(DEFAULT_URLS).forEach((key) => checkServiceHealth(key));
}

document.addEventListener("DOMContentLoaded", () => {
  const urls = getConfiguredUrls();

  Object.keys(DEFAULT_URLS).forEach((key) => {
    const input = document.getElementById(`url-${key}`);
    if (input) input.value = urls[key];
  });

  updateExternalLinks();
  refreshAllStatuses();

  const saveBtn = document.getElementById("save-urls-btn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const next = { ...DEFAULT_URLS };
      Object.keys(DEFAULT_URLS).forEach((key) => {
        const input = document.getElementById(`url-${key}`);
        if (input && input.value.trim()) {
          next[key] = input.value.trim().replace(/\/+$/, "");
        }
      });
      saveConfiguredUrls(next);
      updateExternalLinks();
      refreshAllStatuses();
    });
  }

  const resetBtn = document.getElementById("reset-urls-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      saveConfiguredUrls({ ...DEFAULT_URLS });
      Object.keys(DEFAULT_URLS).forEach((key) => {
        const input = document.getElementById(`url-${key}`);
        if (input) input.value = DEFAULT_URLS[key];
      });
      updateExternalLinks();
      refreshAllStatuses();
    });
  }
});
