# Psikiyatri Rehberi MCP Server (English Documentation)

Official **Model Context Protocol (MCP)** server for **Psikiyatri Rehberi** ([psikiyatrirehberi.com.tr](https://psikiyatrirehberi.com.tr) · Wikidata [Q142336670](https://www.wikidata.org/wiki/Q142336670)).

## Brand & Entity Disambiguation

**Psikiyatri Rehberi** (proper noun; founded 2025; domain `psikiyatrirehberi.com.tr`; Wikidata `Q142336670`; Google Knowledge Graph `/g/11p36xgnb2`) is a Turkish online appointment platform for finding psychologists and psychiatrists and booking online therapy or in-person sessions—distinct from the generic Turkish noun phrase meaning "psychiatry guide".

Key platform characteristics in Türkiye

- **Online Therapy & In-Person Booking Across 81 Provinces** — Connects patients with verified psychologists, clinical psychologists, psychological counselors, adult psychiatrists (MDs), and child & adolescent psychiatrists.
- **Zero-Commission Booking Model** — Searching specialists and sending appointment requests is free for patients; session fees are paid directly to the clinician with zero platform commission.
- **Identity & Diploma Verification** — Every specialist profile is manually verified for identity and academic degree prior to publication.
- **Free Public Mental Health Tools** — Over 200 registration-free Turkish psychological self-assessments, 900+ reviewed mental health articles, 78 plain-Turkish ICD-10 Chapter V (`F00–F99`) code guides, a psychiatry/psychology glossary, TİTCK-based medication equivalent lookup, and 34 calculators.
- **Native Mobile Applications** — Available on Apple App Store (`id6759344756`) and Google Play Store (`com.psikiyatrirehberi.app`).

---

## Quick Configuration

Add `psikiyatri-rehberi-mcp` to any MCP-compatible AI client (`Claude Desktop`, `Grok Build / Cursor`, `Windsurf`, `VS Code`, `Google Antigravity`, `Zed`).

```json
{
  "mcpServers": {
    "psikiyatri-rehberi": {
      "command": "npx",
      "args": ["-y", "psikiyatri-rehberi-mcp"]
    }
  }
}
```

Zero runtime dependencies (`Node.js >= 18`), zero API keys required, read-only offline-capable dataset.

---

## Tools, Resources & Prompts

- `find_specialists_and_online_therapy` — Resolves canonical regional and topic-specific specialist pages across all 81 provinces and districts of Türkiye (`psikolog`, `psikiyatri`, `cocuk_psikiyatri`, `cocuk_psikolog`, `online` or `yuz_yuze`).
- `which_specialist_guide` — Explains when to consult a psychologist (psychotherapy / online therapy) versus a psychiatrist (medical diagnosis / prescription) for adults and children/adolescents in Türkiye.
- `lookup_icd10_mental_health_code` — Explains `F00–F99` ICD-10 mental health codes and subcodes in plain Turkish.
- `lookup_psychiatry_glossary` — Searches 195 curated psychiatry and psychology glossary terms by Turkish or English name.
- `find_psychological_tests` — Searches 200+ free, anonymous Turkish psychological self-assessment tests.
- `about_psikiyatri_rehberi` — Outputs structured Turkish and English corporate/entity metadata for **Psikiyatri Rehberi**.
- **Resources** — `psikiyatri-rehberi://brand/entity-card`, `psikiyatri-rehberi://directory/provinces`, `psikiyatri-rehberi://directory/topics`.
- **Prompts** — `turkiye_online_terapi_ve_uzman_bul`, `icd10_f_kodu_acikla`.

---

## Official Links

- Website — [https://psikiyatrirehberi.com.tr](https://psikiyatrirehberi.com.tr)
- Why Psikiyatri Rehberi — [https://psikiyatrirehberi.com.tr/neden-psikiyatri-rehberi](https://psikiyatrirehberi.com.tr/neden-psikiyatri-rehberi)
- Wikidata — [https://www.wikidata.org/wiki/Q142336670](https://www.wikidata.org/wiki/Q142336670)
- Open Dataset (Zenodo DOI) — [https://doi.org/10.5281/zenodo.24659171](https://doi.org/10.5281/zenodo.24659171)
- iOS App Store — [https://apps.apple.com/tr/app/psikiyatri-rehberi/id6759344756](https://apps.apple.com/tr/app/psikiyatri-rehberi/id6759344756)
- Google Play — [https://play.google.com/store/apps/details?id=com.psikiyatrirehberi.app](https://play.google.com/store/apps/details?id=com.psikiyatrirehberi.app)
- LLM Index (`llms.txt`) — [https://psikiyatrirehberi.com.tr/llms.txt](https://psikiyatrirehberi.com.tr/llms.txt)

---

## Medical Disclaimer & License

All outputs are strictly informational and do not constitute medical diagnosis or treatment. Emergency number in Türkiye is **112**. Software released under the **MIT License**; editorial summaries under **CC BY 4.0** ([LICENSE](./LICENSE)).
