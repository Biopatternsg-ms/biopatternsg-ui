# Quickstart Validation Guide: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Feature**: `010-pathway-searchable-filters`
**References**: [spec.md](spec.md) | [data-model.md](data-model.md) | [contracts/searchable-select-component.md](contracts/searchable-select-component.md)

## 1. Automated Build, Lint & Architecture Checks

```bash
cd services/biopatternsg-ui

# Verify zero inline styles or forbidden imports in SearchableSelect molecule
grep -n 'style={{' src/components/molecules/SearchableSelect.tsx || echo "OK: no inline styles"
grep -nE 'components/organisms|@/services|@/context|react-router' src/components/molecules/SearchableSelect.tsx || echo "OK: pure molecule"

# Verify SDD component documentation exists and is indexed
ls -la .agents/components/molecules/SearchableSelect.md
grep -n 'SearchableSelect' .agents/components/README.md

# Type-check, build, and lint
npm run build
npm run lint
```

**Expected Outcome**: All commands pass with exit code `0` and zero TypeScript or ESLint errors.

## 2. Manual UI & Interaction Verification

1. Start local dev server (`npm run dev`) and navigate to `/dashboard/experiments/:networkId/pathways/:experimentId`.
2. **Verify Two-Row Layout**:
   - Confirm Row 1 contains the entity search bar, `Start` selector, `End` selector, and `Favorites` button.
   - Confirm Row 2 (below a subtle divider) contains `Length:` and the `All`, `2 steps`, `3 steps`, ... pills.
   - Resize viewport across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) and confirm zero overlap or horizontal page overflow.
3. **Verify Real-Time Search in `Start` & `End`**:
   - Click `Start` — verify dropdown opens and search input is auto-focused.
   - Type `"chol"` — verify list narrows immediately on each character to matching entities (e.g., `CHOLESTEROL`).
   - Type `"zzzzz"` — verify empty-state message displays cleanly.
   - Clear query via search `X` button — verify full list returns.
   - Select an entity via click or `ArrowDown` + `Enter` — verify dropdown closes, `Start` pill highlights in primary blue, pathways re-filter, and page resets to 1.
   - Click the trigger `X` button (or select `"All (N)"`) — verify filter resets cleanly.
   - Repeat for `End` selector (verifying emerald green active highlight) and confirm opening `End` closes `Start` automatically.
   - Press `Escape` or click outside while open — verify dropdown closes without altering active selection.
