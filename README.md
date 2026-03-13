# Aurora Agentic Co-Founder — Meet Your Agentic AI Co-Founder

Frontend for **Aurora Agentic Co-Founder**: dark theme, green accent, 100% aligned with the provided designs.

## Run locally

```bash
npm install
npm run dev
```

Then open **http://localhost:5173**

## Build

```bash
npm run build
npm run preview   # preview production build
```

## Stack

- **React 18** + **TypeScript**
- **Vite 5**
- CSS Modules (no UI library)

## Structure

- `src/data/project.ts` — Copy, FAQ, sections, pricing, testimonials
- `src/components/` — Header, Hero, SectionsOverview, HowItWorks, DemoSection, Testimonials, Pricing, FAQ, CtaBlock, Footer
- `src/index.css` — Design tokens (dark theme, `--accent: #17c964`)

## Design

- Dark background (`#0d0d0d`), white/gray text, green CTA
- Header: logo + PRO badge, Features / Pricing / FAQ, Explore Demo, START FREE
- Hero: key features pills, Trusted By regions, headline with “Connected” in green
- Sections: horizontal scroll cards (5 sections, tool counts, key tools as tags)
- How It Works: 3 steps
- Demo: Readiness Score mock + “LAUNCH INTERACTIVE DEMO”
- Testimonials, Pricing (Free / Solo Annual / Lifetime), FAQ accordion, Footer

## Responsive (جميع الشاشات)

- التصميم متجاوب بالكامل: موبايل، تابلت، ديسكتوب.
- استخدم في CSS المتغيرات: `--container-padding`, `--section-padding-y`, `--touch-min` (44px لأزرار اللمس).
- نقاط التكسير: `640px`, `768px`, `900px`, `1024px`, `1100px`.
- صفحة Command Center (`/demo`): على الموبايل/تابلت السايدبار يتحول لقائمة جانبية (زر همبرجر).
- أي مكون أو صفحة جديدة يجب أن تكون متجاوبة: استخدم `clamp()` للنصوص، `min-width: 0` للـ flex/grid، ومساحات لمس ≥ 44px.
