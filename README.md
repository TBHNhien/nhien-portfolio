# Thái Bảo Hạo Nhiên — Personal Developer Portfolio

Bilingual (**Vietnamese / English**) dark-editorial portfolio built with **React 19, TypeScript, Vite, Tailwind CSS v4, GSAP ScrollTrigger, Lenis Smooth Scroll**, and **Phosphor Icons**, guided by the **UI/UX Pro Max** design system (`design-system/thai-bao-hao-nhien-portfolio/MASTER.md`).

## Highlights
- **Scroll-Driven Choreography:** Lenis smooth inertial scrolling synced with GSAP `ScrollTrigger` (hero parallax, animated metrics counters, sticky crossfading 4-project visual stage, scroll-drawn glowing career timeline spine, and animated skill bars — with full `prefers-reduced-motion` support).
- **Bilingual (`VI / EN`) + Instant CV Downloads:** Complete Vietnamese & English content derived from real CVs plus direct PDF downloads (`/cv/CV-ThaiBaoHaoNhien-VI.pdf` & `/cv/CV-ThaiBaoHaoNhien-EN.pdf`).
- **Automated CI/CD to Self-Hosted Ubuntu VPS (Zero Open Ports):**
  1. Every push to `main` triggers [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) to typecheck, build, and publish a fresh Nginx Docker image to `ghcr.io/tbhnhien/nhien-portfolio:latest`.
  2. On `nhien-home-vps` (Ubuntu 24.04), `docker compose up -d` runs the container on `127.0.0.1:3080` alongside **Watchtower**, which automatically pulls the new image within 60 seconds — served globally over HTTPS via **Cloudflare Tunnel (`nhien-home`)** with zero open router ports.

## Local Development
```bash
npm install
npm run dev
```

## Deploy on `nhien-home-vps` (Ubuntu Server)
```bash
git clone https://github.com/TBHNhien/nhien-portfolio.git
cd nhien-portfolio
docker compose up -d --build
```
Then on Cloudflare Dashboard → Tunnel `nhien-home` → **Routes** → **Add route**: point your domain (e.g. `portfolio.kienvietcons.cloud`) to `http://localhost:3080`.
