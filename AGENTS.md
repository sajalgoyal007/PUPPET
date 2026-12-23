# KalaVerse contributor guide

Read README.md and docs/ai/L0_repo_card.md. Use the summaries in docs/ai/L1/ for the affected areas. Keep these documents in sync with changes to setup, contracts and workflows.

- Use Node 22 or 24 with pnpm 10.30.3. Run focused tests first, then pnpm run verify for runtime changes.
- Keep camera access optional and processing local. Never persist raw video, landmarks or credentials. Preserve the keyboard and pointer paths.
- Respect the original MIT notices and document adapted and new work separately.
- Use lowercase conventional commits and short feat/, fix/, docs/ or chore/ branch names. No tool names or co-author trailers in commits or pull requests. Keep hooks enabled. Do not change Git identity settings.
