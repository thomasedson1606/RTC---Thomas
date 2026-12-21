// Lógica compartilhada do Portal RTC: configuração de URLs, health check e testador de APIs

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

async function checkServiceHealth(appKey) {
  const pill = document.getElementById(`status-${appKey}`);
  if (!pill) return;

  const urls = getConfiguredUrls();
  const baseUrl = (urls[appKey] || DEFAULT_URLS[appKey]).replace(/\/+$/, "");
  const targetUrl = baseUrl + HEALTH_PATHS[appKey];

  pill.classList.remove("online", "offline");
  pill.textContent = "Verificando...";

  try {
    // Tenta primeiro via proxy do server.js local (evita bloqueio de CORS)
    const proxyRes = await fetch(`/api/health-check?url=${encodeURIComponent(targetUrl)}`);
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      if (data.online) {
        pill.classList.add("online");
        pill.textContent = `Online (HTTP ${data.status})`;
        return;
      }
      pill.classList.add("offline");
      pill.textContent = "Offline";
      return;
    }
  } catch {
    // Sem server.js (ex.: arquivo estático ou GitHub Pages), tenta fetch direto
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(targetUrl, { signal: controller.signal, mode: "no-cors" });
    clearTimeout(timer);
    if (res) {
      pill.classList.add("online");
      pill.textContent = "Acessível";
    }
  } catch {
    pill.classList.add("offline");
    pill.textContent = "Offline";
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
