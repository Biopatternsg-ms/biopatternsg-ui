# Feature Specification: Rename Knowledge Base Service Integration

**Feature Branch**: `009-rename-knowledge-base-service`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "basado en /home/yacson/Proyectos/biopatternsg-ms/SDD/UI/09-rename-pubmed-to-knowledge-base-service"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Seamless Knowledge Base Operations After Service Rename (Priority: P1)

As a biomedical researcher using BioPatternSG, I want all Knowledge Base workflows—viewing aligned results, searching synonyms, querying knowledge base events, generating and configuring the knowledge base, discovering MeSH biological roles, and updating or resetting biological objects—to continue working seamlessly once the backend service is renamed from `pubmed-integration` to `knowledge-base-service`.

**Why this priority**: All Knowledge Base interactions will immediately fail with routing errors if the user interface continues addressing the retired service path after the coordinated ecosystem deployment.

**Independent Test**: Can be fully tested by executing each Knowledge Base action inside an experiment (aligned results, synonym lookup, event queries by term and restriction, KB generation, KB configuration, role discovery, biological object updates, and biological object reset) and verifying every request reaches the renamed Knowledge Base service path and returns valid data.

**Acceptance Scenarios**:

1. **Given** an authenticated researcher opens an experiment's Knowledge Base configuration, aligned objects, or biological objects views, **When** the interface loads or submits Knowledge Base data, **Then** all requests are routed to the `/knowledge-base/...` gateway prefix and complete without routing errors.
2. **Given** a researcher triggers biological object reset for an active pipeline, **When** the reset action is confirmed, **Then** the request targets the renamed biological-objects reset path for that pipeline and updates the view accurately.
3. **Given** a developer runs the application in local development mode, **When** any Knowledge Base action is triggered, **Then** local request forwarding routes `/knowledge-base/...` traffic transparently without broken proxy paths.

---

### User Story 2 - Accurate Experiment Execution Stage Tracking (Priority: P1)

As a biomedical researcher monitoring an experiment pipeline, I want the "Build Knowledge Bases" stage in the Experiment Execution view to accurately reflect real-time status, progress, and step states emitted under the new `KNOWLEDGE_BASE_SERVICE` stage identifier.

**Why this priority**: If the UI continues matching only the retired `PUBMED_INTEGRATION` stage identifier, the entire "Build Knowledge Bases" pipeline stage will appear disconnected, unstarted, or out of sync with live backend execution state.

**Independent Test**: Can be fully tested by opening an experiment execution whose backend reports stage identifier `KNOWLEDGE_BASE_SERVICE` and confirming the "Build Knowledge Bases" stage displays active, completed, or failed status and unlocks its manual steps accurately.

**Acceptance Scenarios**:

1. **Given** the backend reports pipeline progress under stage identifier `KNOWLEDGE_BASE_SERVICE`, **When** the researcher views the Experiment Execution dashboard, **Then** the "Build Knowledge Bases" stage correctly matches the incoming status and displays the current progress and sub-steps.
2. **Given** the Knowledge Base stage includes PubMed-specific sub-steps (such as `SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, and `BUILD_KNOWLEDGE_BASE`), **When** those sub-steps execute or complete, **Then** their display labels and status badges continue to render unchanged.

---

### User Story 3 - Preserved PubMed Scientific Domain Semantics & Updated Documentation (Priority: P2)

As a researcher and contributor, I want scientific PubMed references (citation IDs, PubMed search step labels, and literature links) to remain intact across the UI while all internal service references and documentation consistently reflect `knowledge-base-service`.

**Why this priority**: Renaming the service must not accidentally corrupt scientific literature terminology (`PubMed IDs`, `Search PubMed IDs`) that researchers rely on, while removing stale service identifiers prevents confusion during maintenance and onboarding.

**Independent Test**: Can be fully tested by inspecting pathway citations, experiment status badges, and project documentation to confirm scientific PubMed labels/data remain intact while zero stale service identifiers (`pubmed-integration`, `PUBMED_INTEGRATION`, or `/pubmed/` service routes) remain.

**Acceptance Scenarios**:

1. **Given** a researcher inspects pathway details or pipeline status indicators, **When** PubMed citations or the "Search PubMed IDs" step are displayed, **Then** all citation identifiers (`pubmedIds`) and user-facing PubMed labels remain unchanged.
2. **Given** a contributor searches project source files and documentation for the retired service name, **When** auditing internal service references, **Then** no stale references to `pubmed-integration`, `PUBMED_INTEGRATION`, or `/pubmed/` service endpoints remain.

---

### Edge Cases

- What happens if an automated rename accidentally touches scientific domain terms? The system MUST distinguish between the *service identifier/route* (`pubmed-integration`, `PUBMED_INTEGRATION`, `pubmed/...`) and *scientific PubMed concepts* (`pubmedIds` fields, `SEARCH_PUBMED_IDS` step IDs, PubMed citation links, and `"Search PubMed IDs"` labels), preserving all scientific terms untouched.
- What happens if local development proxy configuration is missed during the route rename? Local development requests to `/knowledge-base/...` would fail with 404; therefore, local development routing configuration MUST be updated alongside the client endpoint paths.
- What happens if the UI is deployed before or after the coordinated backend/gateway release? Because this is a lockstep ecosystem rename (`REQ-KBS-RENAME-01`, `REQ-KRAKEND-RENAME-01`, `REQ-CC-RENAME-01`), both the gateway routes and pipeline stage identifier MUST be deployed simultaneously to avoid transient mismatches.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST route all Knowledge Base operations (aligned results, synonym lookup, KB events by term, KB events by restriction, KB generation, KB configuration, MeSH role discovery, biological objects retrieval/update, and biological objects reset) through the `knowledge-base/...` route prefix instead of `pubmed/...`.
- **FR-002**: The application MUST rename all internal Knowledge Base endpoint path constants, exported endpoint constants, and helper functions from `PUBMED_*` / `pubmed*` naming to `KB_*` / `kb*` naming consistently across endpoint configuration and service consumers.
- **FR-003**: The Experiment Execution view MUST identify the "Build Knowledge Bases" pipeline stage using stage identifier `KNOWLEDGE_BASE_SERVICE` instead of `PUBMED_INTEGRATION`.
- **FR-004**: The application MUST preserve all existing pipeline sub-step identifiers (`SEARCH_PUBMED_IDS`, `SEARCH_PUBTATOR`, `COMBINATIONS`, `BUILD_KNOWLEDGE_BASE`, etc.) and user-facing stage/step display labels (`"Build Knowledge Bases"`, `"Search PubMed IDs"`).
- **FR-005**: The application MUST preserve all scientific PubMed data fields (`pubmedIds`) and external literature citation links (PubMed / PubTator publication URLs) without modification.
- **FR-006**: The local development routing configuration MUST forward `/knowledge-base` requests to the configured Knowledge Base backend target so local development parity is maintained.
- **FR-007**: All inline comments, service documentation, and project documentation referencing the retired `pubmed-integration` service name MUST be updated to reference `knowledge-base-service`.
- **FR-008**: All visual layouts, styles, and unaffected service routes (`config-and-control`, `inferences`, `biological-objects`) MUST remain completely unchanged.

### Key Entities *(include if feature involves data)*

- **Knowledge Base Endpoint Route**: Logical route path under the unified API gateway prefix `knowledge-base/...` serving aligned results, synonyms, knowledge base events, configuration, role discovery, and biological objects.
- **Pipeline Stage (`KNOWLEDGE_BASE_SERVICE`)**: Execution stage identifier emitted by the orchestration backend representing the "Build Knowledge Bases" phase of an experiment pipeline.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of Knowledge Base client operations (all 9 endpoint paths including biological objects reset) target the `knowledge-base/...` route prefix with zero requests sent to `/pubmed/...`.
- **SC-002**: 100% of experiment pipeline status updates reporting stage `KNOWLEDGE_BASE_SERVICE` accurately map to and render the "Build Knowledge Bases" stage without UI errors or missing step states.
- **SC-003**: Zero stale occurrences of `"pubmed/"`, `"PUBMED_INTEGRATION"`, or `pubmed-integration` remain in application source files or updated project documentation.
- **SC-004**: 100% of scientific PubMed domain identifiers (`pubmedIds`, `SEARCH_PUBMED_IDS`) and external PubMed/PubTator citation links continue functioning without regression.
- **SC-005**: Project static type verification, linting, and production bundle generation complete with zero errors.

## Assumptions

- This change is deployed simultaneously with coordinated ecosystem updates (`REQ-KBS-RENAME-01` in `knowledge-base-service`, `REQ-KRAKEND-RENAME-01` in `krakend-gateway`, and `REQ-CC-RENAME-01` in `config-and-control`); backward-compatible dual-routing to `/pubmed/...` is not required.
- No visual redesign, layout changes, or new UI components are introduced; therefore, no new Atomic Design component documentation files are created unless an existing documented component is modified.
- External scientific database URLs (such as `https://pubmed.ncbi.nlm.nih.gov/...` and `https://www.ncbi.nlm.nih.gov/research/pubtator3/...`) are external public literature resources and are strictly out of scope for renaming.
