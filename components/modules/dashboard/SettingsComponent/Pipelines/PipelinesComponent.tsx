"use client";

import React, { useState, useCallback } from "react";
import { DetailsTabs } from "@/components/shared/CommonPageDetailsComponent/DetailsTabs";
import { DEAL_PIPELINES, TASK_PIPELINES, Pipeline, PipelineStatus } from "./PipelinesDemoData";
import { DealContent, TaskContent } from "./CategoryContent";
import AddPipelineModal from "./AddPipelineModal";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { toast } from "sonner";

const PipelinesComponent = () => {
  const [activeTab, setActiveTab] = useState("Deal");
  const [dealPipelines, setDealPipelines] = useState<Pipeline[]>(DEAL_PIPELINES);
  const [taskPipelines, setTaskPipelines] = useState<Pipeline[]>(TASK_PIPELINES);

  const [activeDealPipelineId, setActiveDealPipelineId] = useState(DEAL_PIPELINES[0].id);
  const [activeTaskPipelineId, setActiveTaskPipelineId] = useState(TASK_PIPELINES[0].id);

  // Current working set of pipelines and active id based on tab
  const currentPipelines = activeTab === "Deal" ? dealPipelines : taskPipelines;
  const activeId = activeTab === "Deal" ? activeDealPipelineId : activeTaskPipelineId;

  // Local state for the current statuses being edited (optimistic UI)
  const [localStatuses, setLocalStatuses] = useState<PipelineStatus[]>(() => {
    const initialPipeline = currentPipelines.find(p => p.id === activeId);
    return initialPipeline ? [...initialPipeline.statuses] : [];
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [prevActiveId, setPrevActiveId] = useState(activeId);

  // Reset local statuses when pipeline changes (Adjusting state during render to avoid cascading renders)
  if (prevActiveId !== activeId) {
    setPrevActiveId(activeId);
    const pipeline = currentPipelines.find((p) => p.id === activeId);
    if (pipeline) {
      setLocalStatuses([...pipeline.statuses]);
      setHasChanges(false);
    }
  }

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; statusId: string | null }>({
    isOpen: false,
    statusId: null,
  });


  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  const handleReorder = (newItems: PipelineStatus[]) => {
    // Update order numbers
    const updatedItems = newItems.map((item, index) => ({
      ...item,
      order: index + 1,
    }));
    setLocalStatuses(updatedItems);
    setHasChanges(true);
  };

  const handleUpdateStatus = (id: string, updates: Partial<PipelineStatus>) => {
    setLocalStatuses((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    // Inline edits count as changes? User says reorder enables Update/Cancel.
    // I'll enable them for any change.
    setHasChanges(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteModal({ isOpen: true, statusId: id });
  };

  const confirmDelete = () => {
    if (deleteModal.statusId) {
      setLocalStatuses((prev) => prev.filter((s) => s.id !== deleteModal.statusId));
      setHasChanges(true);
      setDeleteModal({ isOpen: false, statusId: null });
      toast.success("Status removed locally. Click Update to save.");
    }
  };

  const handleAddStatus = (status: { name: string; color: string }) => {
    const newStatus: PipelineStatus = {
      id: `new-${Date.now()}`,
      name: status.name,
      color: status.color,
      order: localStatuses.length + 1,
    };
    setLocalStatuses((prev) => [...prev, newStatus]);
    setHasChanges(true);
  };

  const handleSave = () => {
    console.log(`[PIPELINES UPDATE] Tab: ${activeTab}, Pipeline: ${activeId}`);
    console.log("Updated Statuses:", localStatuses);
    
    // Update the main state (optimistically)
    const updateFnc = activeTab === "Deal" ? setDealPipelines : setTaskPipelines;
    updateFnc((prev) =>
      prev.map((p) => (p.id === activeId ? { ...p, statuses: localStatuses } : p))
    );
    
    setHasChanges(false);
    toast.success("Pipelines updated successfully!");
  };

  const handleCancelReorder = () => {
    const pipeline = currentPipelines.find((p) => p.id === activeId);
    if (pipeline) {
      setLocalStatuses([...pipeline.statuses]);
      setHasChanges(false);
      toast.info("Changes reverted.");
    }
  };

  const handleAddPipeline = (data: { name: string }) => {
    const newPipeline: Pipeline = {
      id: `pipe-${Date.now()}`,
      name: data.name,
      statuses: [],
    };
    const setter = activeTab === "Deal" ? setDealPipelines : setTaskPipelines;
    setter((prev) => [...prev, newPipeline]);
    
    // Switch to the new pipeline
    if (activeTab === "Deal") setActiveDealPipelineId(newPipeline.id);
    else setActiveTaskPipelineId(newPipeline.id);
    
    console.log("Created new pipeline:", newPipeline);
    toast.success(`Pipeline "${data.name}" created.`);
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
          <DealContent
            pipelines={dealPipelines}
            activePipelineId={activeDealPipelineId}
            statuses={localStatuses}
            hasChanges={hasChanges}
            isDefault={activeDealPipelineId.includes("default")}
            onPipelineChange={setActiveDealPipelineId}
            onAddPipeline={() => setIsAddModalOpen(true)}
            onReorder={handleReorder}
            onUpdateStatus={handleUpdateStatus}
            onDeleteStatus={handleDeleteClick}
            onAddStatus={handleAddStatus}
            onSave={handleSave}
            onCancel={handleCancelReorder}
          />
        ) : (
          <TaskContent
            pipelines={taskPipelines}
            activePipelineId={activeTaskPipelineId}
            statuses={localStatuses}
            hasChanges={hasChanges}
            isDefault={activeTaskPipelineId.includes("default")}
            onPipelineChange={setActiveTaskPipelineId}
            onAddPipeline={() => setIsAddModalOpen(true)}
            onReorder={handleReorder}
            onUpdateStatus={handleUpdateStatus}
            onDeleteStatus={handleDeleteClick}
            onAddStatus={handleAddStatus}
            onSave={handleSave}
            onCancel={handleCancelReorder}
          />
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
