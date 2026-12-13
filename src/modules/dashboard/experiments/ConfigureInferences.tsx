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

import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  inferenceConfigSchema,
  type InferenceConfigFormValues,
} from "@/schemas/experiments/inferenceConfigSchema";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  X,
  Loader2,
  Check,
  Sparkles,
  Lock,
  Dna,
  Layers,
  GitBranch,
  Target,
  Workflow,
} from "lucide-react";
import { LoadingSpinner } from "@/components/atoms/LoadingSpinner";
import { Button } from "@/components/atoms/Button";
import { Breadcrumb } from "@/components/molecules/Breadcrumb";
import { Badge } from "@/components/atoms/Badge";
import { Input } from "@/components/atoms/Input";
import { experimentService } from "@/services/experimentService";
import { toInferenceConfigPayload } from "@/adapters/experimentAdapter";
import type { ExperimentExecution } from "@/domain/models/Experiment";
import { SuccessModal } from "@/components/molecules/SuccessModal";
import { ErrorModal } from "@/components/molecules/ErrorModal";
import { CATEGORIES_LIST, CATEGORY_STYLES } from "@/config/biologicalCategories";
import { cn } from "@/lib/utils";

export default function ConfigureInferences() {
  const { networkId, experimentId } = useParams<{ networkId: string; experimentId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [experimentData, setExperimentData] = useState<ExperimentExecution | null>(null);

  // React Hook Form & Zod Schema Validation
  const form = useForm<InferenceConfigFormValues>({
    resolver: zodResolver(inferenceConfigSchema) as unknown as Resolver<InferenceConfigFormValues>,
    mode: "onTouched",
    defaultValues: {
      summarizeKb: true,
      maxDepth: 10,
      startFirstRoles: ["LIGAND"],
      startSecondRoles: ["PROTEIN"],
      intermediateFirstRoles: ["PROTEIN"],
      intermediateSecondRoles: ["PROTEIN"],
      endFirstRoles: ["PROTEIN"],
      endSecondRoles: ["PROTEIN"],
    },
  });

  const summarizeKb = useWatch({ control: form.control, name: "summarizeKb" });
  const maxDepth = useWatch({ control: form.control, name: "maxDepth" }) ?? 10;
  const startFirstRoles = useWatch({ control: form.control, name: "startFirstRoles" }) || [];
  const startSecondRoles = useWatch({ control: form.control, name: "startSecondRoles" }) || [];
  const intermediateFirstRoles = useWatch({ control: form.control, name: "intermediateFirstRoles" }) || [];
  const intermediateSecondRoles = useWatch({ control: form.control, name: "intermediateSecondRoles" }) || [];
  const endFirstRoles = useWatch({ control: form.control, name: "endFirstRoles" }) || [];
  const endSecondRoles = useWatch({ control: form.control, name: "endSecondRoles" }) || [];

  const setMaxDepth = (depth: number) => {
    form.setValue("maxDepth", depth, { shouldValidate: true });
  };
  const setStartFirstRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("startFirstRoles")) : updater;
    form.setValue("startFirstRoles", next, { shouldValidate: true });
  };
  const setStartSecondRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("startSecondRoles")) : updater;
    form.setValue("startSecondRoles", next, { shouldValidate: true });
  };
  const setIntermediateFirstRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("intermediateFirstRoles")) : updater;
    form.setValue("intermediateFirstRoles", next, { shouldValidate: true });
  };
  const setIntermediateSecondRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("intermediateSecondRoles")) : updater;
    form.setValue("intermediateSecondRoles", next, { shouldValidate: true });
  };
  const setEndFirstRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("endFirstRoles")) : updater;
    form.setValue("endFirstRoles", next, { shouldValidate: true });
  };
  const setEndSecondRoles = (updater: React.SetStateAction<string[]>) => {
    const next = typeof updater === "function" ? updater(form.getValues("endSecondRoles")) : updater;
    form.setValue("endSecondRoles", next, { shouldValidate: true });
  };

  const toggleRole = (
    roleKey: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) => {
      if (prev.includes(roleKey)) {
        if (prev.length <= 1) return prev; // Keep at least 1 role selected
        return prev.filter((r) => r !== roleKey);
      }
      return [...prev, roleKey];
    });
  };

  const formatPrologPreview = (roles: string[], varName: string) => {
    const preds = roles.map((r) => r.toLowerCase());
    if (preds.length === 1) return `${preds[0]}(${varName})`;
    return `(${preds.map((p) => `${p}(${varName})`).join(" ; ")})`;
  };

  // Modals and Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmCompleteModalOpen, setIsConfirmCompleteModalOpen] = useState(false);
  const [successModalData, setSuccessModalData] = useState<{ title: string; message: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Initial Load: Experiment Execution Details
  useEffect(() => {
    const expId = experimentId;
    if (!expId) return;

    let ignore = false;
    async function loadInitialData(id: string) {
      try {
        setLoading(true);
        const [execData, savedInference] = await Promise.all([
          experimentService.getExperimentExecution(id),
          experimentService.getInferenceByPipelineId(id),
        ]);
        if (!ignore) {
          if (execData) {
            setExperimentData(execData);
          }
          const stepMetrics = execData?.steps?.find((s) => s.id === "step-configure_inferences")?.metrics as
            | Record<string, string>
            | undefined;

          if (typeof savedInference?.maxDepth === "number" && savedInference.maxDepth > 0) {
            setMaxDepth(Math.max(1, Math.min(20, savedInference.maxDepth)));
          } else if (stepMetrics?.["Max Depth"]) {
            const parsedDepth = Number(stepMetrics["Max Depth"]);
            if (!Number.isNaN(parsedDepth) && parsedDepth > 0) {
              setMaxDepth(Math.max(1, Math.min(20, parsedDepth)));
            } else {
              setMaxDepth(10);
            }
          } else {
            setMaxDepth(10);
          }

          if (Array.isArray(savedInference?.startFirstRoles) && savedInference.startFirstRoles.length > 0) {
            setStartFirstRoles(savedInference.startFirstRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["Start First Roles"]) {
            const parsedFirst = stepMetrics["Start First Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsedFirst.length > 0) setStartFirstRoles(parsedFirst);
          }

          if (Array.isArray(savedInference?.startSecondRoles) && savedInference.startSecondRoles.length > 0) {
            setStartSecondRoles(savedInference.startSecondRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["Start Second Roles"]) {
            const parsedSecond = stepMetrics["Start Second Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsedSecond.length > 0) setStartSecondRoles(parsedSecond);
          }

          if (Array.isArray(savedInference?.intermediateFirstRoles) && savedInference.intermediateFirstRoles.length > 0) {
            setIntermediateFirstRoles(savedInference.intermediateFirstRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["Intermediate First Roles"]) {
            const parsed = stepMetrics["Intermediate First Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsed.length > 0) setIntermediateFirstRoles(parsed);
          }

          if (Array.isArray(savedInference?.intermediateSecondRoles) && savedInference.intermediateSecondRoles.length > 0) {
            setIntermediateSecondRoles(savedInference.intermediateSecondRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["Intermediate Second Roles"]) {
            const parsed = stepMetrics["Intermediate Second Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsed.length > 0) setIntermediateSecondRoles(parsed);
          }

          if (Array.isArray(savedInference?.endFirstRoles) && savedInference.endFirstRoles.length > 0) {
            setEndFirstRoles(savedInference.endFirstRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["End First Roles"]) {
            const parsed = stepMetrics["End First Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsed.length > 0) setEndFirstRoles(parsed);
          }

          if (Array.isArray(savedInference?.endSecondRoles) && savedInference.endSecondRoles.length > 0) {
            setEndSecondRoles(savedInference.endSecondRoles.map((r) => r.toUpperCase()));
          } else if (stepMetrics?.["End Second Roles"]) {
            const parsed = stepMetrics["End Second Roles"]
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean);
            if (parsed.length > 0) setEndSecondRoles(parsed);
          }
        }
      } catch (err) {
        console.warn("Failed loading experiment execution for inferences config", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInitialData(expId);

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experimentId]);

  // Check if prerequisite step "Verify Biological Roles" (UPDATE_BIOLOGICAL_OBJECTS) is completed
  const isVerifyRolesCompleted = useMemo(() => {
    if (!experimentData || !experimentData.steps || experimentData.steps.length === 0) return true;
    const verifyStep = experimentData.steps.find((s) => {
      const sId = String(s.id || "").toLowerCase();
      const sName = String(s.name || "").toLowerCase();
      const sStep = String((s as { step?: string }).step || "").toLowerCase();
      return (
        sId === "step-update_biological_objects" ||
        sId === "update_biological_objects" ||
        sId === "step-update_object_roles" ||
        sId === "update_object_roles" ||
        sName === "verify biological roles" ||
        sName === "update biological objects" ||
        sName === "update object roles" ||
        sStep === "update_biological_objects" ||
        sStep === "update_object_roles"
      );
    });
    if (verifyStep) {
      return verifyStep.status === "COMPLETED";
    }
    return true;
  }, [experimentData]);

  // Handle Save and Complete Action
  const handleConfirmSaveAndComplete = async () => {
    setIsConfirmCompleteModalOpen(false);
    if (!isVerifyRolesCompleted) return;

    const valid = await form.trigger();
    if (!valid) {
      setErrorMessage("Please ensure all role selections and depth parameters are valid.");
      return;
    }
    setIsSubmitting(true);
    try {
      const pipeId = experimentId || "pipeline-demo-123";

      // Save Inference Configuration via adapter (without restrictionLevel per ADR-001)
      await experimentService.saveInferenceConfig(pipeId, toInferenceConfigPayload({
        summarizeKb,
        maxDepth,
        startFirstRoles,
        startSecondRoles,
        intermediateFirstRoles,
        intermediateSecondRoles,
        endFirstRoles,
        endSecondRoles,
      }));

      // Delete prior pathways to prevent stale results (best-effort)
      try {
        await experimentService.deletePathways(pipeId);
      } catch (pathwayErr) {
        console.warn("Could not delete prior pathways (might not exist yet):", pathwayErr);
      }

      // Reset ONLY INFER_PATHWAYS to PENDING (never reset UPDATE_BIOLOGICAL_OBJECTS or trigger FIND_ROLES)
      try {
        await experimentService.updatePipelineStep(pipeId, "INFER_PATHWAYS", "PENDING", {
          statusMessage: "Awaiting pathway inference",
        });
      } catch (stepResetErr) {
        console.warn("Infer pathways step reset warning:", stepResetErr);
      }

      setIsSubmitting(false);
      setSuccessModalData({
        title: "Inferences Configured Successfully",
        message: `Pathway search parameters saved (Summarize KB: ${summarizeKb ? "Yes" : "No"}, Max Depth: ${maxDepth}). Verified biological roles remain preserved and pathway inference is ready to run.`,
      });
    } catch (err) {
      console.error("Error saving inference configuration:", err);
      setIsSubmitting(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Error saving inference configuration. Please check backend connection."
      );
    }
  };

  const handleSuccessClose = () => {
    setSuccessModalData(null);
    navigate(`/dashboard/experiments/${networkId || experimentData?.networkId}/execution/${experimentId}`);
  };

  if (loading) {
    return (
      <LoadingSpinner
        backdrop
        size="lg"
        variant="primary"
        label="Loading inference configuration..."
        sublabel="Fetching pipeline and stage details"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Navigation Breadcrumb */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Breadcrumb
          onNavigate={navigate}
          items={
            networkId
              ? [
                  { label: "Networks", href: "/dashboard/network" },
                  { label: "Experiments", href: `/dashboard/experiments/${networkId}` },
                  {
                    label: experimentData?.experimentName || "Experiment",
                    href: `/dashboard/experiments/${networkId}/execution/${experimentId}`,
                  },
                  { label: "Configure Inferences" },
                ]
              : [
                  { label: "Experiments" },
                  { label: experimentData?.experimentName || "Experiment" },
                  { label: "Configure Inferences" },
                ]
          }
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            navigate(
              `/dashboard/experiments/${networkId || experimentData?.networkId}/execution/${experimentId}`
            )
          }
          className="gap-2 hover:bg-surface-container-high text-on-surface-variant font-medium text-xs rounded-lg border border-outline-variant/15"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Execution Monitor
        </Button>
      </div>

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-card p-6 rounded-3xl border border-outline-variant/15 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-primary/10 text-primary rounded-2xl shrink-0 shadow-sm">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline text-2xl font-black text-on-surface tracking-tighter">
                Configure Inferences
              </h1>
              <Badge variant="inProgress" className="text-[9px] px-2 py-0.5 font-bold">
                Manual Execution Step
              </Badge>
            </div>
            <p className="text-on-surface-variant font-body text-xs max-w-2xl mt-1 leading-relaxed">
              Configure pathway search parameters and Prolog inference rules for the upcoming pathway inference launch.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="ghost"
            size="md"
            onClick={() =>
              navigate(
                `/dashboard/experiments/${networkId || experimentData?.networkId}/execution/${experimentId}`
              )
            }
            className="gap-2 hover:bg-surface-container-high text-on-surface-variant font-medium text-xs rounded-xl border border-outline-variant/20"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsConfirmCompleteModalOpen(true)}
            disabled={isSubmitting || !isVerifyRolesCompleted}
            title={!isVerifyRolesCompleted ? "The 'Verify Biological Roles' step must be completed first" : undefined}
            className={cn(
              "gap-2 font-bold",
              !isVerifyRolesCompleted ? "cursor-not-allowed opacity-60" : "shadow-primary-glow"
            )}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : !isVerifyRolesCompleted ? (
              <Lock className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            Save and Complete
          </Button>
        </div>
      </div>

      {/* Prerequisite Alert Banner if Verify Biological Roles not completed */}
      {!isVerifyRolesCompleted && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-headline text-sm font-bold text-amber-700 dark:text-amber-300">
                Prerequisite Step Required
              </h4>
              <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                The <strong>Verify Biological Roles</strong> step must be completed before you can save this inference configuration.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              navigate(
                `/dashboard/experiments/${networkId || experimentData?.networkId}/biological-objects/${experimentId}`
              )
            }
            className="gap-2 font-bold text-xs shrink-0 border-amber-500/30 hover:bg-amber-500/10 text-amber-700 dark:text-amber-300"
          >
            <Dna className="w-3.5 h-3.5" />
            Go to Verify Biological Roles
          </Button>
        </div>
      )}

      {/* Pathway Inference Engine Parameters & Prolog Rules Wrapper (locked when prerequisite unmet) */}
      <div
        className={cn(
          "flex flex-col gap-6",
          !isVerifyRolesCompleted && "opacity-60 pointer-events-none select-none"
        )}
        aria-disabled={!isVerifyRolesCompleted}
      >
      {/* Step 1: Pathway Inference Engine Parameters (summarizeKb & effectiveMaxDepth) */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/15 shadow-md flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-base font-bold text-on-surface">
              Pathway Search & Knowledge Base Parameters
            </h2>
          </div>
          <span className="text-xs text-on-surface-variant font-medium">
            Summarize KB: <strong className="text-primary">Always Enabled</strong> | Max Depth: <strong className="text-primary">{maxDepth}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Parameter 1: Summarize Knowledge Base */}
          <div className="p-5 rounded-2xl border bg-primary/10 border-primary/30 shadow-xs flex items-start justify-between gap-4 cursor-default select-none">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-primary/10 text-primary rounded-xl shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Summarize Knowledge Base
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    ALWAYS ON
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Normalize and deduplicate equivalent biological relations (e.g. <em>stimulate</em>, <em>activate</em> &rarr; <em>positive_correlation</em>) before SWI-Prolog evaluation to reduce redundant pathways.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={true}
              disabled
              readOnly
              className="w-5 h-5 mt-1 rounded text-primary border-outline-variant cursor-not-allowed opacity-80 shrink-0 accent-primary"
              title="Summarize Knowledge Base is permanently enabled"
            />
          </div>

          {/* Parameter 2: Effective Maximum Depth */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-primary/10 text-primary rounded-xl shrink-0">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Effective Maximum Depth
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: 10
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Maximum number of intermediate causal transitions allowed during recursive DFS pathway chaining (1 to 20). Lower values prevent combinatorial explosion on large networks.
                </p>
              </div>
            </div>
            <div className="w-24 shrink-0">
              <Input
                type="number"
                min={1}
                max={20}
                value={maxDepth}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMaxDepth(Number.isNaN(val) ? 10 : Math.max(1, Math.min(20, val)));
                }}
                className="text-right font-mono font-bold text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Step 3: Pathway Start Rule Roles (inicio_rule) */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/15 shadow-md flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-base font-bold text-on-surface">
              Start Rule Biological Roles
            </h2>
          </div>
          <span className="text-xs text-on-surface-variant font-medium">
            Prolog Rule: <code className="text-primary font-mono font-bold">inicio_rule(A, E, B)</code>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Parameter 1: Start Event - First Element (A) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Start Rule — First Element (A) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: LIGAND
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the initial molecule <code>A</code> in <code>inicio_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = startFirstRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`first-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setStartFirstRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(startFirstRoles, "A")}
            </div>
          </div>

          {/* Parameter 2: Start Event - Second Element (B) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Start Rule — Second Element (B) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: PROTEIN
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the receiving molecule <code>B</code> in <code>inicio_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = startSecondRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`second-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setStartSecondRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(startSecondRoles, "B")}
            </div>
          </div>
        </div>
      </div>

      {/* Step 4: Pathway Intermediate Rule Roles (intermedios_rule) */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/15 shadow-md flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Workflow className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-base font-bold text-on-surface">
              Intermediate Rule Biological Roles
            </h2>
          </div>
          <span className="text-xs text-on-surface-variant font-medium">
            Prolog Rule: <code className="text-primary font-mono font-bold">intermedios_rule(A, E, B)</code>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Parameter 1: Intermediate Event - First Element (A) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Intermediate Rule — First Element (A) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: PROTEIN
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the source molecule <code>A</code> in <code>intermedios_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = intermediateFirstRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`mid-first-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setIntermediateFirstRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(intermediateFirstRoles, "A")}
            </div>
          </div>

          {/* Parameter 2: Intermediate Event - Second Element (B) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    Intermediate Rule — Second Element (B) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: PROTEIN
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the target molecule <code>B</code> in <code>intermedios_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = intermediateSecondRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`mid-second-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setIntermediateSecondRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(intermediateSecondRoles, "B")}
            </div>
          </div>
        </div>
      </div>

      {/* Step 5: Pathway End Rule Roles (final_rule) */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/15 shadow-md flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-base font-bold text-on-surface">
              End Rule Biological Roles
            </h2>
          </div>
          <span className="text-xs text-on-surface-variant font-medium">
            Prolog Rule: <code className="text-primary font-mono font-bold">final_rule(A, E, B)</code>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Parameter 1: End Event - First Element (A) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    End Rule — First Element (A) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: PROTEIN
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the source molecule <code>A</code> in <code>final_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = endFirstRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`end-first-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setEndFirstRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(endFirstRoles, "A")}
            </div>
          </div>

          {/* Parameter 2: End Event - Second Element (B) Allowed Roles */}
          <div className="p-5 rounded-2xl border bg-surface-card border-outline-variant/20 flex flex-col justify-between gap-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    End Rule — Second Element (B) Roles
                  </h3>
                  <Badge variant="completed" className="text-[9px] font-bold">
                    DEFAULT: PROTEIN
                  </Badge>
                </div>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Select biological roles allowed as the terminal molecule <code>B</code> in <code>final_rule(A, E, B)</code>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = endSecondRoles.includes(cat.key);
                const style = CATEGORY_STYLES[cat.key];
                return (
                  <button
                    key={`end-second-${cat.key}`}
                    type="button"
                    onClick={() => toggleRole(cat.key, setEndSecondRoles)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? `${style.bg} ${style.text} ${style.border} ring-1 ring-current/25 shadow-2xs`
                        : "bg-surface-container-low text-on-surface-variant/60 border-outline-variant/15 hover:border-outline-variant/40"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/15 font-mono text-[11px] text-primary truncate">
              {formatPrologPreview(endSecondRoles, "B")}
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Confirmation Modal */}
      {isConfirmCompleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-surface-card p-6 rounded-3xl border border-outline-variant/20 shadow-2xl max-w-md w-full flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface">
                  Confirm Inferences Configuration
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Review your settings before completing this manual step.
                </p>
              </div>
            </div>

            <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/10 text-xs flex flex-col gap-2.5">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Summarize Knowledge Base:</span>
                <strong className="text-primary font-mono">{summarizeKb ? "Enabled (Yes)" : "Disabled (No)"}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Effective Maximum Depth:</span>
                <strong className="text-primary font-mono">{maxDepth}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant shrink-0">Start Roles (A &rarr; B):</span>
                <strong className="text-primary font-mono text-right">{startFirstRoles.join(", ")} &rarr; {startSecondRoles.join(", ")}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant shrink-0">Intermediate Roles (A &rarr; B):</span>
                <strong className="text-primary font-mono text-right">{intermediateFirstRoles.join(", ")} &rarr; {intermediateSecondRoles.join(", ")}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant shrink-0">End Roles (A &rarr; B):</span>
                <strong className="text-primary font-mono text-right">{endFirstRoles.join(", ")} &rarr; {endSecondRoles.join(", ")}</strong>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsConfirmCompleteModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmSaveAndComplete}
                className="text-xs font-bold shadow-primary-glow"
              >
                Confirm & Complete Step
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      <SuccessModal
        open={!!successModalData}
        title={successModalData?.title || "Step Completed"}
        message={successModalData?.message || "Inferences configuration completed successfully."}
        onClose={handleSuccessClose}
      />

      {/* Error Modal */}
      <ErrorModal
        open={!!errorMessage}
        title="Configuration Error"
        message={errorMessage || "Error saving inference configuration. Please check backend connection."}
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
}
