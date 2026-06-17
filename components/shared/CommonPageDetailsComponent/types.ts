"use client";

import React from "react";

/**
 * Canonical activity UI kinds. Mirrors the backend `kind` set; "unknown" is the
 * generic fallback used when the backend introduces a kind the client doesn't yet
 * render — we must never silently coerce an unrecognised kind to "notes".
 */
export type ActivityUIType =
  | "notes"
  | "Email"
  | "Call"
  | "Meeting"
  | "task_completed"
  | "status_change"
  | "Form"
  | "webinar"
  | "system"
  | "unknown";

export interface ActivityActor {
  /** null for inbound / system-generated activities (e.g. an inbound email). */
  id: string | null;
  name: string;
  /** Optional avatar URL; falls back to initials/system avatar when absent. */
  avatarUrl?: string | null;
}

export interface Activity {
  id: string;
  type: ActivityUIType;
  title: string;
  date: string;
  time?: string;
  description: string;
  /** ISO timestamp the activity occurred at (UTC) — drives day grouping. */
  occurredAt?: string;
  /** Who performed the activity; null actor → inbound/system. */
  actor?: ActivityActor | null;
  /** Whether this row may be edited/deleted inline (notes only, by convention). */
  editable?: boolean;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  confidence: number;
  type: "positive" | "neutral" | "negative";
}

export interface Action {
  id: string;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}

export interface Note {
  id: string;
  content: string;
  author: string;
  date: string;
}

export interface Metric {
  id: string;
  label: string;
  value: string | number;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export interface ContactFieldData {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}

export interface Media {
  id: string;
  name: string;
  type: "pdf" | "image" | "doc";
  size: string;
  date: string;
  url: string;
}

export interface Email {
  id: string;
  subject: string;
  preview: string;
  date: string;
  status: "sent" | "received";
  isUnread: boolean;
}

export interface HeaderAction {
  label?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}
