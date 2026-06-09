"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface AttachedImage {
  id: string;
  file: File;
  previewUrl: string;
}

const CATEGORIES = [
  { value: "bug", label: "🐛  Bug Report" },
  { value: "feature", label: "💡  Feature Request" },
  { value: "billing", label: "💳  Billing & Plans" },
  { value: "general", label: "💬  General Inquiry" },
  { value: "account", label: "🔒  Account & Security" },
];

interface ContactSupportFormProps {
  onSuccess: () => void;
}

export const ContactSupportForm = ({ onSuccess }: ContactSupportFormProps) => {
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<AttachedImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;

    setErrors((prev) => ({ ...prev, attachments: "" }));
    const next: AttachedImage[] = [];

    for (const file of Array.from(selected)) {
      if (images.length + next.length >= MAX_FILES) {
        setErrors((prev) => ({
          ...prev,
          attachments: `You can attach up to ${MAX_FILES} images.`,
        }));
        break;
      }
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          attachments: "Only image files are allowed.",
        }));
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setErrors((prev) => ({
          ...prev,
          attachments: "Each image must be 5MB or smaller.",
        }));
        continue;
      }
      next.push({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (next.length > 0) {
      setImages((prev) => [...prev, ...next]);
    }
    // Reset so selecting the same file again re-triggers onChange
    e.target.value = "";
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.id !== id);
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!category) e.category = "Please select a category.";
    if (!subject.trim()) e.subject = "Subject is required.";
    if (!message.trim() || message.trim().length < 20)
      e.message = "Please provide at least 20 characters.";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setImages([]);
      onSuccess();
    }, 1200);
  };

  return (
    <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
      {/* Category */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-foreground">
          Category <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-1 gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => {
                setCategory(cat.value);
                setErrors((prev) => ({ ...prev, category: "" }));
              }}
              className={cn(
                "flex items-center px-3 py-2 rounded-lg border text-xs font-medium text-left transition-all cursor-pointer",
                category === cat.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                  : "border-border/60 dark:border-border/40 text-muted-foreground hover:border-blue-400/50 hover:bg-muted/40 dark:hover:bg-white/5"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
        {errors.category && (
          <p className="text-[11px] text-red-500">{errors.category}</p>
        )}
      </div>

      {/* Subject */}
      <div className="space-y-1.5">
        <label htmlFor="support-subject" className="text-xs font-semibold text-foreground">
          Subject <span className="text-red-500">*</span>
        </label>
        <input
          id="support-subject"
          type="text"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setErrors((prev) => ({ ...prev, subject: "" }));
          }}
          placeholder="Brief description of your issue..."
          maxLength={120}
          className={cn(
            "w-full px-3 py-2 text-sm rounded-lg border bg-muted/30 dark:bg-white/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all",
            errors.subject
              ? "border-red-400 dark:border-red-700"
              : "border-border/60 dark:border-border/40"
          )}
        />
        {errors.subject && (
          <p className="text-[11px] text-red-500">{errors.subject}</p>
        )}
      </div>

      {/* Message */}
      <div className="space-y-1.5">
        <label htmlFor="support-message" className="text-xs font-semibold text-foreground">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          id="support-message"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setErrors((prev) => ({ ...prev, message: "" }));
          }}
          placeholder="Describe the issue in detail. Include any steps to reproduce or screenshots if relevant..."
          rows={5}
          maxLength={2000}
          className={cn(
            "w-full px-3 py-2 text-sm rounded-lg border bg-muted/30 dark:bg-white/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all resize-none",
            errors.message
              ? "border-red-400 dark:border-red-700"
              : "border-border/60 dark:border-border/40"
          )}
        />
        <div className="flex items-center justify-between">
          {errors.message ? (
            <p className="text-[11px] text-red-500">{errors.message}</p>
          ) : (
            <span />
          )}
          <span className="text-[10px] text-muted-foreground">
            {message.length}/2000
          </span>
        </div>
      </div>

      {/* Image previews */}
      {images.length > 0 && (
        <div className="space-y-1.5">
          <div className="grid grid-cols-4 gap-2">
            {images.map((img) => (
              <div
                key={img.id}
                className="relative group aspect-square rounded-lg overflow-hidden border border-border/60 dark:border-border/40 bg-muted/30"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.previewUrl}
                  alt={img.file.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(img.id)}
                  aria-label={`Remove ${img.file.name}`}
                  className="absolute top-1 right-1 flex items-center justify-center w-5 h-5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-opacity cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {errors.attachments && (
        <p className="text-[11px] text-red-500">{errors.attachments}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={images.length >= MAX_FILES}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Paperclip size={13} />
          {images.length > 0 ? `Attach file (${images.length}/${MAX_FILES})` : "Attach file"}
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          {isSubmitting ? (
            <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <Send size={13} />
          )}
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
};

export default ContactSupportForm;
