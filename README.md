# Portal RTC — Reforma Tributária do Consumo

Aplicação web unificada que reúne e direciona para as três aplicações do ecossistema da Reforma Tributária (RTC — LC 214/2025) presentes neste repositório:

1. **Gerador DANFSe** (`calculadora-rtc-gerador-danfse-main`) — Serviço HTTP em Go para geração de DANFSe em PDF a partir do XML da NFS-e.
2. **Calculadora RTC — Regime Regular** (`calculadora-rtc-regime-regular-main`) — API REST Spring Boot para cálculo de CBS, IBS e Imposto Seletivo no regime geral.
3. **Calculadora RTC — Simples Nacional** (`calculadora-rtc-simples-nacional-main`) — API REST Spring Boot para cálculo de CBS e IBS no Simples Nacional.

## Como executar o Portal

### Opção 1: Servidor Node.js local (recomendado)

```bash
npm start
```

Acesse `http://localhost:3000` no navegador. O servidor local inclui verificação automática de status (online/offline) dos três serviços nas portas configuradas (`8081`, `8080` e `8082`).

### Opção 2: Abertura estática

Abra o arquivo `index.html` diretamente no navegador ou hospede a raiz do repositório em um servidor estático (como GitHub Pages).

## Estrutura do Repositório

- `index.html`, `styles.css`, `app.js` — Página inicial com os 3 botões de acesso rápido e configuração de URLs locais.
- `apps/` — Páginas dedicadas com endpoints, links para o Swagger UI e instruções de execução de cada aplicação.
- `server.js` — Servidor HTTP local em Node.js sem dependências externas.
- `calculadora-rtc-gerador-danfse-main/` — Código-fonte do Gerador DANFSe.
- `calculadora-rtc-regime-regular-main/` — Código-fonte da Calculadora do Regime Regular.
- `calculadora-rtc-simples-nacional-main/` — Código-fonte da Calculadora do Simples Nacional.
