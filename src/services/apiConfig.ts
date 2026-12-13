/*
 * Copyright © 2026 biopatternsg (biopatternsg@gmail.com)
 *
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * API Configuration.
 *
 * URL strategy:
 *   - In DEV  → CONFIG_AND_CONTROL is "" (empty string).
 *     The browser issues requests to the SAME origin (e.g. http://localhost:5173).
 *     Vite's dev proxy (see `vite.config.ts → server.proxy`) forwards them
 *     transparently to the backend at http://localhost:8081.
 *     This avoids CORS preflight entirely during development.
 *
 *   - In PROD → reads VITE_API_URL from the environment (e.g. https://api.biopatternsg.com).
 */

const prodApiUrl: string =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "/api";

export const CONFIG_AND_CONTROL: string = import.meta.env.DEV
  ? ""
  : prodApiUrl;

/** Endpoint path for users (do NOT include a leading slash — it's added below). */
export const REGISTER_PATH = "config-and-control/users";
export const USERS_ENDPOINT = `${CONFIG_AND_CONTROL}/${REGISTER_PATH}`;

/** Endpoint path for admin users list. */
export const ADMIN_USERS_PATH = "config-and-control/admin/users";
export const ADMIN_USERS_ENDPOINT = `${CONFIG_AND_CONTROL}/${ADMIN_USERS_PATH}`;

/** Endpoint path for creating admin user. */
export const CREATE_ADMIN_USER_PATH = "config-and-control/admin/users";
export const CREATE_ADMIN_USER_ENDPOINT = `${CONFIG_AND_CONTROL}/${CREATE_ADMIN_USER_PATH}`;

/** Endpoint path for toggling an admin user's enabled status (dynamic userId). */
export const adminUserStatusEndpoint = (userId: string) =>
  `${CONFIG_AND_CONTROL}/config-and-control/admin/user/${userId}/status`;

export const LOGIN_PATH = "config-and-control/users/login";
export const LOGIN_ENDPOINT = `${CONFIG_AND_CONTROL}/${LOGIN_PATH}`;

/** Endpoint path for refreshing the access token. */
export const REFRESH_PATH = "config-and-control/users/refresh-token";
export const REFRESH_ENDPOINT = `${CONFIG_AND_CONTROL}/${REFRESH_PATH}`;

/** Endpoint path for requesting a password recovery email. */
export const RECOVERY_PASSWORD_PATH = "config-and-control/users/recovery-password";
export const RECOVERY_PASSWORD_ENDPOINT = `${CONFIG_AND_CONTROL}/${RECOVERY_PASSWORD_PATH}`;

/** Endpoint path for networks. */
export const NETWORKS_PATH = "config-and-control/networks";
export const NETWORKS_ENDPOINT = `${CONFIG_AND_CONTROL}/${NETWORKS_PATH}`;

/** Endpoint path for pipelines (experiments). */
export const PIPELINES_PATH = "config-and-control/pipelines";
export const PIPELINES_ENDPOINT = `${CONFIG_AND_CONTROL}/${PIPELINES_PATH}`;

/** Sub-endpoints for updating specific sections of a pipeline. */
export const PIPELINES_DESCRIPTION_ENDPOINT = `${PIPELINES_ENDPOINT}/description`;
export const PIPELINES_TRANSCRIPTION_FACTOR_ENDPOINT = `${PIPELINES_ENDPOINT}/transcription-factor`;
export const PIPELINES_EXPERT_OBJECTS_ENDPOINT = `${PIPELINES_ENDPOINT}/expert-objects`;
export const PIPELINES_ALIGNED_EXPERT_OBJECTS_ENDPOINT = `${PIPELINES_ENDPOINT}/aligned-expert-objects`;
export const INFERENCES_PATH = "inferences";
export const PIPELINES_INFERENCE_CONFIG_ENDPOINT = `${CONFIG_AND_CONTROL}/${INFERENCES_PATH}`;
export const INFERENCES_CLOSING_OBJECTS_PATH = "inferences/closing-objects";
export const closingObjectsEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/${INFERENCES_CLOSING_OBJECTS_PATH}/${pipelineId}`;

/** Pathways Inference endpoints */
export const PATHWAYS_RUN_PATH = "inferences/pathways/run";
export const PATHWAYS_RUN_ENDPOINT = `${CONFIG_AND_CONTROL}/${PATHWAYS_RUN_PATH}`;
export const pathwaysGraphEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/inferences/pathway-graphs/${pipelineId}`;
export const pathwaysListEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/inferences/pathways/${pipelineId}`;
export const groupedPathwaysEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/inferences/pathways/${pipelineId}/grouped`;
export const groupedPathwayFavoriteEndpoint = (pipelineId: string, groupId: string) =>
  `${CONFIG_AND_CONTROL}/inferences/pathways/${pipelineId}/grouped/${encodeURIComponent(groupId)}/favorite`;
export const deletePathwaysEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/inferences/pathways/${pipelineId}`;
export const PIPELINES_SEARCH_CONFIG_ENDPOINT = `${PIPELINES_ENDPOINT}/search-config`;
export const PIPELINES_LAUNCH_ENDPOINT = `${PIPELINES_ENDPOINT}/launch`;

/** Endpoint path for pubmed aligned-results. */
export const PUBMED_ALIGNED_RESULTS_PATH = "pubmed/aligned-results";
export const PUBMED_ALIGNED_RESULTS_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_ALIGNED_RESULTS_PATH}`;

/** Endpoint path for pubmed synonyms search by name. */
export const PUBMED_SYNONYMS_BY_NAME_PATH = "pubmed/synonyms";
export const PUBMED_SYNONYMS_BY_NAME_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_SYNONYMS_BY_NAME_PATH}`;

/** Endpoint path for pubmed kb-events search by term. */
export const PUBMED_KB_EVENTS_BY_TERM_PATH = "pubmed/kb-events";
export const PUBMED_KB_EVENTS_BY_TERM_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_KB_EVENTS_BY_TERM_PATH}`;

/** Endpoint path for pubmed kb-events filtered by restriction. */
export const PUBMED_KB_EVENTS_BY_RESTRICTION_PATH = "pubmed/kb-events";
export const PUBMED_KB_EVENTS_BY_RESTRICTION_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_KB_EVENTS_BY_RESTRICTION_PATH}`;

/** Endpoint path for pubmed generate-kb. */
export const PUBMED_GENERATE_KB_PATH = "pubmed/generate-kb";
export const PUBMED_GENERATE_KB_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_GENERATE_KB_PATH}`;

/** Endpoint path for pubmed knowledge base configuration (ADR-001). */
export const PUBMED_KB_CONFIG_PATH = "pubmed/kb-config";
export const PUBMED_KB_CONFIG_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_KB_CONFIG_PATH}`;

/** Endpoint path for pubmed automatic biological role discovery (MeSH). */
export const PUBMED_FIND_ROLES_PATH = "pubmed/find-roles";
export const PUBMED_FIND_ROLES_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_FIND_ROLES_PATH}`;

/** Endpoint paths for pubmed biological objects & role verification. */
export const PUBMED_BIOLOGICAL_OBJECTS_PATH = "pubmed/biological-objects";
export const PUBMED_BIOLOGICAL_OBJECTS_ENDPOINT = `${CONFIG_AND_CONTROL}/${PUBMED_BIOLOGICAL_OBJECTS_PATH}`;
export const pubmedBiologicalObjectsResetEndpoint = (pipelineId: string) =>
  `${CONFIG_AND_CONTROL}/${PUBMED_BIOLOGICAL_OBJECTS_PATH}/${pipelineId}/reset`;
