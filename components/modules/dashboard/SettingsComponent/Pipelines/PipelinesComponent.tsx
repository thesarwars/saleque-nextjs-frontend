"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DetailsTabs } from "@/components/shared/CommonPageDetailsComponent/DetailsTabs";
import type { Pipeline, PipelineStatus } from "@/lib/pipeline/types";
import {
  createPipeline,
  createStage,
  deleteStage,
  listPipelines,
  reorderStages,
  updateStage,
} from "@/lib/pipeline/api";
import { DealContent, TaskContent } from "./CategoryContent";
import AddPipelineModal from "./AddPipelineModal";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { toast } from "sonner";

const PipelinesComponent = () => {
  const [activeTab, setActiveTab] = useState("Deal");
  const [dealPipelines, setDealPipelines] = useState<Pipeline[]>([]);
  const [taskPipelines, setTaskPipelines] = useState<Pipeline[]>([]);

  const [activeDealPipelineId, setActiveDealPipelineId] = useState("");
  const [activeTaskPipelineId, setActiveTaskPipelineId] = useState("");

  const [saving, setSaving] = useState(false);

  // Current working set of pipelines and active id based on tab
  const currentPipelines = activeTab === "Deal" ? dealPipelines : taskPipelines;
  const activeId = activeTab === "Deal" ? activeDealPipelineId : activeTaskPipelineId;

  // Edit buffer: null = no local edits, statuses derive straight from server data
  const [editBuffer, setEditBuffer] = useState<PipelineStatus[] | null>(null);
  const [prevActiveId, setPrevActiveId] = useState(activeId);

  // Discard edits when switching pipelines (adjusting state during render, per React docs)
  if (prevActiveId !== activeId) {
    setPrevActiveId(activeId);
    setEditBuffer(null);
  }

  const serverStatuses = useMemo(
    () => currentPipelines.find((p) => p.id === activeId)?.statuses ?? [],
    [currentPipelines, activeId]
  );
  const localStatuses = editBuffer ?? serverStatuses;
  const hasChanges = editBuffer !== null;

  const applyPipelines = useCallback((kind: "deal" | "task", items: Pipeline[]) => {
    if (kind === "deal") {
      setDealPipelines(items);
      setActiveDealPipelineId((prev) =>
        prev && items.some((p) => p.id === prev) ? prev : items[0]?.id ?? ""
      );
    } else {
      setTaskPipelines(items);
      setActiveTaskPipelineId((prev) =>
        prev && items.some((p) => p.id === prev) ? prev : items[0]?.id ?? ""
      );
    }
  }, []);

  const fetchPipelines = useCallback(
    (kind: "deal" | "task") =>
      listPipelines(kind)
        .then((items) => applyPipelines(kind, items))
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "Failed to load pipelines");
        }),
    [applyPipelines]
  );

  useEffect(() => {
    listPipelines("deal").then((items) => applyPipelines("deal", items)).catch(() => {});
    listPipelines("task").then((items) => applyPipelines("task", items)).catch(() => {});
  }, [applyPipelines]);

  // Reload pipelines when the active workspace changes
  useEffect(() => {
    const reload = () => {
      fetchPipelines("deal");
      fetchPipelines("task");
    };
    window.addEventListener("workspace-switched", reload);
    window.addEventListener("data-refresh", reload);
    return () => {
      window.removeEventListener("workspace-switched", reload);
      window.removeEventListener("data-refresh", reload);
    };
  }, [fetchPipelines]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; statusId: string | null }>({
    isOpen: false,
    statusId: null,
  });

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  const handleReorder = (newItems: PipelineStatus[]) => {
    setEditBuffer(newItems.map((item, index) => ({ ...item, order: index + 1 })));
  };

  const handleUpdateStatus = (id: string, updates: Partial<PipelineStatus>) => {
    setEditBuffer(localStatuses.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const handleDeleteClick = (id: string) => {
    setDeleteModal({ isOpen: true, statusId: id });
  };

  const confirmDelete = () => {
    if (deleteModal.statusId) {
      setEditBuffer(localStatuses.filter((s) => s.id !== deleteModal.statusId));
      setDeleteModal({ isOpen: false, statusId: null });
      toast.success("Status removed locally. Click Update to save.");
    }
  };

  const handleAddStatus = (status: { name: string; color: string }) => {
    const newStatus: PipelineStatus = {
      id: `new-${localStatuses.length}-${Math.random().toString(36).slice(2, 8)}`,
      name: status.name,
      color: status.color,
      order: localStatuses.length + 1,
    };
    setEditBuffer([...localStatuses, newStatus]);
  };

  const handleSave = async () => {
    const kind = activeTab === "Deal" ? "deal" : "task";
    const serverPipeline = currentPipelines.find((p) => p.id === activeId);
    if (!serverPipeline) return;
    setSaving(true);
    try {
      const localIds = new Set(localStatuses.filter((s) => !s.id.startsWith("new-")).map((s) => s.id));

      // 1. Delete stages removed locally
      for (const stage of serverPipeline.statuses) {
        if (!localIds.has(stage.id)) {
          await deleteStage(activeId, stage.id);
        }
      }

      // 2. Create new stages, remembering their real ids for the reorder pass
      const realIds = new Map<string, string>();
      for (const status of localStatuses) {
        if (status.id.startsWith("new-")) {
          const created = await createStage(activeId, {
            name: status.name,
            color: status.color,
            position: status.order - 1,
          });
          realIds.set(status.id, created.id);
        }
      }

      // 3. Update renamed/recolored stages
      for (const status of localStatuses) {
        if (status.id.startsWith("new-")) continue;
        const original = serverPipeline.statuses.find((s) => s.id === status.id);
        if (original && (original.name !== status.name || original.color !== status.color)) {
          await updateStage(activeId, status.id, { name: status.name, color: status.color });
        }
      }

      // 4. Persist the final order
      await reorderStages(
        activeId,
        localStatuses.map((s, i) => ({ id: realIds.get(s.id) ?? s.id, position: i }))
      );

      await fetchPipelines(kind);
      setEditBuffer(null);
      toast.success("Pipelines updated successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save pipeline");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelReorder = () => {
    setEditBuffer(null);
    toast.info("Changes reverted.");
  };

  const handleAddPipeline = async (data: { name: string }) => {
    const kind = activeTab === "Deal" ? "deal" : "task";
    try {
      const created = await createPipeline(kind, data.name);
      await fetchPipelines(kind);
      if (activeTab === "Deal") setActiveDealPipelineId(created.id);
      else setActiveTaskPipelineId(created.id);
      toast.success(`Pipeline "${data.name}" created.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create pipeline");
    }
  };

  const activePipeline = currentPipelines.find((p) => p.id === activeId);
  const isDefaultPipeline = activePipeline?.isDefault ?? false;

  const contentProps = {
    pipelines: currentPipelines,
    activePipelineId: activeId,
    statuses: localStatuses,
    hasChanges: hasChanges && !saving,
    isDefault: isDefaultPipeline,
    onAddPipeline: () => setIsAddModalOpen(true),
    onReorder: handleReorder,
    onUpdateStatus: handleUpdateStatus,
    onDeleteStatus: handleDeleteClick,
    onAddStatus: handleAddStatus,
    onSave: handleSave,
    onCancel: handleCancelReorder,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl  font-bold text-foreground dark:text-white">Pipelines</h2>
      </div>

      <DetailsTabs
        tabs={["Deal", "Task"]}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        className="mx-0 mt-2 mb-6"
      />

      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === "Deal" ? (
          <DealContent {...contentProps} onPipelineChange={setActiveDealPipelineId} />
        ) : (
          <TaskContent {...contentProps} onPipelineChange={setActiveTaskPipelineId} />
        )}
      </div>

      <AddPipelineModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddPipeline}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, statusId: null })}
        onConfirm={confirmDelete}
        message="Are you sure you want to remove this status? You will need to click 'Update' to save this change permanently."
      />
    </div>
  );
};

export default PipelinesComponent;
