# Quickstart Validation Guide: Rename Knowledge Base Service Integration

**Feature**: `009-rename-knowledge-base-service`
**References**: [spec.md](spec.md) | [data-model.md](data-model.md) | [contracts/knowledge-base-routes.md](contracts/knowledge-base-routes.md)

## Prerequisites

- Node.js `v20+` and `npm` available in PATH.
- Dependencies installed (`npm install` in `services/biopatternsg-ui`).

## 1. Static Reference Audit

Verify that zero retired service routes, stage IDs, or service names remain under `src/` and local dev config:

```bash
cd services/biopatternsg-ui

# Must return 0 matches:
grep -rn '"pubmed/' src/
grep -rn 'PUBMED_INTEGRATION' src/
grep -rn 'pubmed-integration' src/
grep -rn '"/pubmed"' vite.config.ts
grep -rn 'VITE_PUBMED_URL' vite.config.ts .env.development
```

Verify that preserved scientific PubMed identifiers remain intact:

```bash
# Must return matches for pubmedIds and SEARCH_PUBMED_IDS:
grep -rn 'SEARCH_PUBMED_IDS' src/
grep -rn 'pubmedIds' src/domain/models/Pathway.ts
```

## 2. Type-Check, Build & Lint Verification

```bash
cd services/biopatternsg-ui
npm run build
npm run lint
```

**Expected Outcome**: Both commands exit with status `0` and zero TypeScript or ESLint errors.

## 3. Runtime & Network Verification (Manual)

1. Start the dev server: `npm run dev`.
2. Open an experiment in `/dashboard/experiments/:networkId/execution/:experimentId`.
3. Open Browser DevTools → **Network** tab and verify:
   - The **Build Knowledge Bases** stage matches backend stage `KNOWLEDGE_BASE_SERVICE` and displays status/steps accurately.
   - Navigating to Aligned Objects, Knowledge Base Configuration, and Biological Objects issues requests to `/knowledge-base/...` (never `/pubmed/...`).
   - Triggering Biological Objects reset posts to `/knowledge-base/biological-objects/{pipelineId}/reset`.
   - Pathway detail modals still display PubMed citation links (`pubmedIds`) and `"Search PubMed IDs"` step labels remain unchanged.
