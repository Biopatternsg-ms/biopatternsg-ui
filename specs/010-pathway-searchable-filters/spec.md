# Feature Specification: Pathway Filters Two-Row Layout and Searchable Entity Selects

**Feature Branch**: `010-pathway-searchable-filters`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "basado en /home/yacson/Proyectos/biopatternsg-ms/SDD/UI/10-pathway-filters-layout-and-searchable-selects"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Two-Row Pathway Filter Bar Layout (Priority: P1)

As a biomedical researcher reviewing inferred biological pathways, I want the filter controls organized into two clean, visually distinct rows—Row 1 containing the entity search box, Start entity filter, End entity filter, and Favorites toggle; Row 2 containing the Length label and all available step-count options—so that every filter remains readable and uncluttered even when many step lengths or long entity names are present.

**Why this priority**: Separating primary entity/favorites filters from step-length pills immediately eliminates horizontal crowding and improves visual scannability on the main pathway analysis screen.

**Independent Test**: Can be fully tested by opening the Inferred Biological Pathways screen with an experiment containing multiple step lengths and verifying that Row 1 displays Search, Start, End, and Favorites while Row 2 displays Length and all step pills without crowding or horizontal page overflow across desktop, tablet, and mobile widths.

**Acceptance Scenarios**:

1. **Given** an authenticated researcher opens the Inferred Biological Pathways screen, **When** the filter panel renders on desktop, **Then** Row 1 displays the entity search field, Start selector, End selector, and Favorites toggle, and Row 2 displays the Length label followed by the "All" option and every available step-count pill (e.g., "2 steps", "3 steps").
2. **Given** an experiment has many distinct pathway lengths or long selected entity names, **When** the researcher views the filter bar on desktop, tablet, or mobile viewports, **Then** both rows wrap or scroll gracefully within the filter panel without overlapping neighboring controls or breaking page layout.

---

### User Story 2 - Real-Time Character-by-Character Search Inside Start and End Selectors (Priority: P1)

As a biomedical researcher filtering pathways across hundreds of biological entities (e.g., 370+ starting objects), I want to type directly inside the Start and End dropdown selectors so that the available entity list narrows in real time with every character I enter, allowing me to locate and pick any entity in seconds.

**Why this priority**: Scrolling manually through hundreds of unsorted or long biological entity names in a plain dropdown is slow and frustrating; instant type-to-filter inside both selectors is a core productivity requirement for pathway exploration.

**Independent Test**: Can be fully tested by opening the Start or End selector, typing partial entity names character-by-character (in any letter case), confirming the list updates immediately on each keystroke, selecting a filtered entity to update pathway results, and clearing the filter back to "All".

**Acceptance Scenarios**:

1. **Given** the researcher opens the Start or End entity selector, **When** the dropdown panel appears, **Then** a search input inside the dropdown is immediately ready for typing and displays all available entities plus the "All (N)" reset option.
2. **Given** the Start or End dropdown is open, **When** the researcher types characters (e.g., `"chol"` or `"NR1"`), **Then** the option list filters immediately on every keystroke using case-insensitive substring matching, showing only matching entities.
3. **Given** the researcher types a query that matches no entities, **When** the filtered list is empty, **Then** the dropdown displays a clear empty-state message indicating no matching entities were found.
4. **Given** the researcher selects a matching entity from the filtered list, **When** the selection is confirmed (by click or Enter key), **Then** the dropdown closes, the selector shows the active entity with its visual accent, the pathway list updates to match the filter, and pagination resets to page 1.
5. **Given** a Start or End entity filter is currently active, **When** the researcher clicks the clear button or selects "All (N)", **Then** the filter resets to unfiltered ("All"), the search query resets, and full pathway results are restored.

---

### User Story 3 - Keyboard Navigation, Dismissal, and Reusable Selector Behavior (Priority: P2)

As a researcher who relies on keyboard workflows and consistent UI patterns across the platform, I want the searchable entity selector to support keyboard navigation, predictable dismissal, and reusable design-system consistency so that it feels native across the application.

**Why this priority**: Keyboard navigation, outside-click dismissal, and building the selector as a reusable design-system unit ensure accessibility and enable future screens to adopt the same searchable selector without duplicating logic.

**Independent Test**: Can be fully tested by navigating the open selector using ArrowDown, ArrowUp, Enter, and Escape keys, clicking outside the dropdown to confirm dismissal, and verifying the selector works identically for both Start and End filters with their distinct active color accents.

**Acceptance Scenarios**:

1. **Given** the Start or End dropdown is open, **When** the researcher presses `ArrowDown` or `ArrowUp` and then `Enter`, **Then** focus moves through the filtered options and selects the highlighted option.
2. **Given** the Start or End dropdown is open, **When** the researcher presses `Escape` or clicks anywhere outside the dropdown, **Then** the dropdown closes without altering the currently selected entity.
3. **Given** the researcher opens the Start selector and then clicks the End selector, **When** focus shifts to End, **Then** the Start dropdown closes cleanly so only one selector menu is open at a time.

---

### Edge Cases

- What happens when an experiment has 0 available Start or End objects? The selector remains functional, displays `"All (0)"`, and shows a clean empty-state message when opened.
- What happens when a selected entity name is very long (e.g., `"URINARY BLADDER NEOPLASMS"`)? The trigger truncates cleanly with an ellipsis (`truncate`) while preserving full name visibility on hover (tooltip/title) and inside the dropdown option list.
- What happens when the researcher types leading or trailing spaces in the dropdown search box? The search trims whitespace before matching so accidental spaces do not produce false empty results.
- What happens when the researcher closes the dropdown after typing a partial search query without selecting an option? Re-opening the dropdown starts with a clean empty search input showing all available options again.
- What happens when the researcher combines Start filter, End filter, main entity search, Favorites toggle, and Length pill simultaneously? All active filters compose seamlessly and reset pagination to page 1 on any filter change, matching existing backend filtering behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Inferred Biological Pathways filter panel MUST be structured into at least two distinct rows: Row 1 containing the entity search input, Start selector, End selector, and Favorites toggle; Row 2 containing the Length label and all available step-count filter pills ("All", "2 steps", "3 steps", etc.).
- **FR-002**: Both the Start and End selectors MUST provide an embedded search input inside the dropdown that filters the option list in real time on every character typed using case-insensitive substring matching.
- **FR-003**: Opening a searchable selector MUST automatically focus its internal search input so the user can begin typing immediately without an extra click.
- **FR-004**: Both Start and End selectors MUST include an `"All (N)"` option (where `N` is the total count of available entities) and a quick clear action (`X`) when a specific entity is selected.
- **FR-005**: The searchable selector MUST display a clear empty-state message when the typed query matches zero entities, and provide a quick clear button inside the search input to reset the typed query.
- **FR-006**: The searchable selector MUST support keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter` to select, `Escape` to close) and close automatically on outside click or option selection.
- **FR-007**: The searchable selector MUST be built as a reusable, domain-agnostic UI component supporting customizable leading icons, prefix labels (`Start:`, `End:`), active semantic accent styles (primary for Start, emerald for End), and accessible listbox semantics.
- **FR-008**: Changing any filter (search term, Start entity, End entity, Favorites, or Length) MUST preserve existing filtering behavior, compose with all other active filters, and reset the displayed page to page 1.
- **FR-009**: Component documentation MUST be created for the new reusable searchable selector and registered in the component catalog in accordance with project SDD governance.

### Key Entities *(include if feature involves data)*

- **SearchableSelectOption**: Represents a selectable item with a unique `value` and display `label` (plus optional metadata such as active/selected state).
- **Pathway Filter State**: The combined set of active filter criteria on the Inferred Biological Pathways view (`searchTerm`, `startObjectFilter`, `endObjectFilter`, `onlyFavorites`, `lengthFilter`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can locate and select any specific entity from a list of 350+ Start or End options in under 5 seconds by typing 3–4 characters, with zero scrolling required.
- **SC-002**: 100% of filter controls render cleanly across two distinct rows without horizontal page overflow or overlapping text on desktop (`>= 1024px`), tablet (`640px–1023px`), and mobile (`< 640px`) viewports.
- **SC-003**: Every keystroke in the Start or End search input filters the displayed option list instantaneously (under 50ms perceived response time for 500+ options).
- **SC-004**: 100% of keyboard interactions (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`) and outside-click dismissals operate reliably without leaving orphaned open dropdowns.
- **SC-005**: All static type checks, linting, and production build checks pass with zero errors, and the component catalog documentation is fully synchronized.

## Assumptions

- Available Start and End entity lists are already loaded in memory from the existing pathway summary metadata (`availableStartObjects`, `availableEndObjects`), so character-by-character filtering inside the dropdowns runs client-side with zero additional backend API calls.
- Selecting an option in Start or End continues triggering the existing server-side filtered pathway query and resetting pagination to page 0 (displayed as page 1).
- No changes are needed to backend endpoints, pathway result cards, `PathwayDetailModal`, or `PathwayGraphView`.
