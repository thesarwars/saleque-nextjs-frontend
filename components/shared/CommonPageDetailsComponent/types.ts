"use client";

import React from "react";

export interface Activity {
  id: string;
  type: "webinar" | "Email" | "Form" | "Meeting" | "Call" | "notes";
  title: string;
  date: string;
  time?: string;
  description: string;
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
