# Docs

| Artifact | Purpose |
|----------|---------|
| [Template-API-Usage-Guide.pdf](./Template-API-Usage-Guide.pdf) | Designed usage handbook (PDF) — linked from root README |
| [usage-guide.html](./usage-guide.html) | Source for the PDF |
| [assets/shftr-logo.webp](./assets/shftr-logo.webp) | SHFTR logo (GitHub README cover) |
| [AGENTS.md](./AGENTS.md) | Token-efficient AI handoff |
| [../README.md](../README.md) | Project cover + developer guide |
| [../deploy/RUNBOOK.md](../deploy/RUNBOOK.md) | Deploy & backups |

## Regenerate PDF

```bash
python3 -m venv .venv-docs
.venv-docs/bin/pip install weasyprint
.venv-docs/bin/weasyprint docs/usage-guide.html docs/Template-API-Usage-Guide.pdf
```
