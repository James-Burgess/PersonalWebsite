# James Burgess (Jimmy)

Software Craftsman · Shipping since 2013 · Cape Town, South Africa · https://jimmyb.co.za

> Software craftsman shipping production systems since 2013 — passionate about conservation technology, machine learning, and computer vision.

I build end-to-end across computer vision and ML pipelines, offline-first mobile apps, regulated backends, and cloud infrastructure. Most of my career has been spent taking messy, high-stakes systems from discovery to quiet, reliable production.

Conservation technology is my passion. Alongside Head of Engineering work at Crossroads Health and running Cloud Intelligence, my free time is dedicated to The Field Company — building open wildlife re-identification models, permissive datasets, and offline-first field tools — and contributing as a maintainer on the Ingwe Research Program leopard tracking app.

## Ventures

- **[The Field Company](https://thefieldco.com)** (Founder) — Conservation technology built for the field, not just a demo — offline-first mobile data collection (Field Log), open wildlife computer vision & individual re-identification, permissive datasets, and bioinformatics tooling.
- **[Ingwe Research Program](https://ingweresearchprogram.org)** (Contributor & Maintainer) — Citizen-science and conservation mobile app tracking and identifying individual leopards across South Africa (Greater Kruger / Hoedspruit). Maintaining the live .NET MAUI / ASP.NET Core / AI coat-pattern-matching stack and architecting the Django + Flutter + Terraform rewrite.
- **[Cloud Intelligence](https://CloudIntelligence.africa)** (Founder / Principal) — Software consultancy shipping clean production systems across healthcare (Right Refund, Crossfire, offline PatientIntake), cloud data engineering, and private/local AI.

## Experience

### Head of Engineering — Crossroads Health (via [Cloud Intelligence](https://CloudIntelligence.africa))
*2020 — Present*

HIPAA-regulated US medical finance for hospitals and health systems. Architected and shipped 4 greenfield platforms from discovery to profitable production while leading a team of 6: Right Refund (digital medical-overpayment disbursement replacing paper checks with instant virtual/debit payouts), Crossfire (credit-balance resolution platform + multi-schema MSSQL-to-PostgreSQL ETL and task orchestration), and the Provider Portal (embedded Metabase analytics).

### Software Craftsman — Prodigy Finance, Analytix Engine, S.A. Taxi, DotModus, Google, Booking.com, Skimlinks, Hout Bay Academy, MTN, Dentsu Aegis
*2013 — 2020*

Built event-driven IFRS9 financial risk engines (CQRS), a Go-based MQTT ingestion pipeline handling 30,000 concurrent streams, a 3PB/day AWS-to-GCP data pipeline migration under deadline, and PCI-conscious verification platforms. Taught A-Level Computer Science at Hout Bay Academy.

## Selected Work

- **[Open Wildlife Re-ID & open-wild](https://thefieldco.com)** `[ml / cv]` — End-to-end computer vision stack for individual animal identification: detection, segmentation masking, embedding model training, ONNX 440px exports, FAISS HNSW/IVF-PQ gallery search, classical Hessian-Affine SIFT + LNBNN + RANSAC pattern matching, a Vue 3 human-in-the-loop verification UI, and a curated CLI over permissive multi-species wildlife datasets.
- **[MiewID ONNX / PyTorch Spaces](https://huggingface.co/james-burgess)** `[ml / hf]` — Public MIT-licensed Gradio Spaces on Hugging Face extracting 2152-dim wildlife re-ID embeddings (EfficientNetV2-M) and benchmarking side-by-side ONNX vs. PyTorch runtime parity (per-dimension diff histograms, cosine similarity, and latency).
- **[Field Log](https://github.com/The-Field-Company/fieldlog-mobile)** `[conservation]` — Offline-first Flutter + PowerSync mobile app for scientific field data collection, paired with a Django ingestion API and admin dashboard. Ships reproducible per-ABI Android APKs built inside F-Droid's build server image alongside Play Store bundles.
- **[biox](https://github.com/The-Field-Company/biox)** `[bioinformatics]` — MIT-licensed Python CLI that reconciles mismatched biological identifiers across FASTA, Newick, and CSV files in layers (exact, normalized, fuzzy, NCBI taxids/assemblies, and GBIF backbone) before pipelines silently break.
- **[benchmark & agent harnesses](https://github.com/James-Burgess/benchmark)** `[ai / tooling]` — Public CI-gated AI harness benchmark suite (100-point rubric, live mock-Ollama smoke gate, file+line audit JSON) alongside deterministic fresh-context specialist harness work (yaah in Go, AgentFlow) — scoring 89.4/100 with 78/78 tests passing.
- **[data-migration](https://CloudIntelligence.africa)** `[data]` — Unified fourteen disparate MSSQL schemas into one PostgreSQL pipeline (Python, SQLAlchemy, Alembic, pandas) live in production. Cut a week-long ETL run down to one minute; untouched for years.
- **[dev-games](https://jimmyb.co.za/dev-games/)** `[games]` — Seven games and tools built for developers — password-cracking servers, competitive code benchmarking, Twitch bots, buzzword bingo, and office foosball scoring.
- **[whereami](https://github.com/James-Burgess/whereami)** `[iot]` — Live satellite tracker via SPOT beacon with HTML5 map rendering, built to track remote fieldwork across the world.
- **[Mountain](https://github.com/James-Burgess/Mountain)** `[ui]` — Minimal JavaScript UI framework exploring lightweight reactivity and zero-bloat DOM updates.
- **[runt](https://github.com/James-Burgess/runt)** `[tooling]` — Small, fast developer utility and runtime experiment built for stripping away unnecessary tooling overhead.
- **[robots](https://jimmyb.co.za/robots/)** `[edge]` — User-Agent-aware endpoint serving plain-text structured notes to crawlers and LLMs while keeping humans out.

## dev-games

- **[guessor](https://github.com/James-Burgess/guessor)** `[Python / Erlang]` — Password-cracking game built for a PyCon talk. Devs compete to brute-force the password while the server architecture evolves underneath them — from a single Bottle server through multiple frameworks and languages, ending at Erlang OTP.
- **[binarycodesearchclash](https://github.com/James-Burgess/binarycodesearchclash)** `[Python]` — Code Clash with a new mode: players solve a programming challenge within 15 minutes, solutions are benchmarked in Docker-isolated runners, and the fastest mean runtime wins.
- **[crack-me](https://github.com/James-Burgess/crack-me)** `[Python]` — Password-cracking challenge built for dev friends and Twitch streams. Deployed on Kubernetes with Bottle, MongoDB, and Redis. Least guesses wins.
- **[BetterCOC](https://github.com/James-Burgess/BetterCOC)** `[Python]` — General-purpose Twitch bot for Clash of Code streamers. Manages game sessions and greets players via Docker Compose.
- **[round-robin](https://github.com/James-Burgess/round-robin)** `[Python]` — Live tournament scoring for office foosball. Add teams, input results, and see standings update in real time.
- **[Backgammon](https://github.com/James-Burgess/Backgammon)** `[Vue]` — Online backgammon weekend project built with Vue 3 and Vite.
- **[ai-buzzword-bingo](https://github.com/James-Burgess/ai-buzzword-bingo)** `[HTML]` — Single-file HTML buzzword bingo built as a joke for an AI conference. Click tiles as you hear the buzzwords; supports light and dark themes.

## Off-Screen

When I'm not writing code, I'm usually underwater. I'm a PADI scuba instructor trading dive instruction for boat time and tank refills somewhere warm. I'm also a qualified butler — strictly reserved for my future wife or an adventure client who needs a mountain butler.

## Contact

- Email: [hello@jimmyb.co.za](mailto:hello@jimmyb.co.za)
- Phone: +27 65 244 2069
- GitHub: [github.com/James-Burgess](https://github.com/James-Burgess)
- Hugging Face: [huggingface.co/james-burgess](https://huggingface.co/james-burgess)
- License: WTFPL
