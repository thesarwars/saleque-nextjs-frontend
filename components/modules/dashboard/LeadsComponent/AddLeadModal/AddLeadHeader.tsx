"use client"

import React, { useRef } from "react"
import Image from "next/image"
import { useFormContext, useWatch } from "react-hook-form"
import { Camera, X } from "lucide-react"
import { cn } from "@/lib/utils"

type TAddLeadHeaderProps = {
    imagePreview: string | null;
    setImagePreview: (value: string | null) => void;
}

export const AddLeadHeader = ({
    imagePreview,
    setImagePreview
}: TAddLeadHeaderProps) => {
    const { control } = useFormContext()
    const firstName = useWatch({ control, name: "firstName" })
    const middleName = useWatch({ control, name: "middleName" })
    const lastName = useWatch({ control, name: "lastName" })
    const name = [firstName, middleName, lastName]
        .map((part: string | undefined) => part?.trim())
        .filter(Boolean)
        .join(" ")
    const company = useWatch({ control, name: "company" })
    const position = useWatch({ control, name: "position" })
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const removeImage = () => {
        setImagePreview(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    return (
        <div className="flex items-center gap-6 pb-6 border-b border-border/50 dark:border-white/5">
            {/* Profile Image / Upload Interaction */}
            <div 
                className="relative w-16 h-16 group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
            >
                <div className={cn(
                    "w-full h-full rounded-full flex items-center justify-center overflow-hidden bg-neutral-100 dark:bg-white/10 text-xl font-bold text-muted-foreground transition-all ring-2 ring-transparent group-hover:ring-foreground/10 dark:group-hover:ring-white/10",
                    imagePreview && "ring-0"
                )}>
                    {imagePreview ? (
                        <Image 
                            src={imagePreview} 
                            alt="Preview" 
                            fill
                            className="object-cover rounded-full"
                            unoptimized
                        />
                    ) : (
                        name ? name.substring(0, 2).toUpperCase() : "LN"
                    )}
                </div>

                {/* Hover Camera Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 rounded-full transition-opacity duration-200">
                    <Camera className="w-6 h-6 text-white" />
                </div>

                {/* Remove Image (Only if preview exists) */}
                {imagePreview && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation()
                            removeImage()
                        }}
                        className="absolute -top-1 -right-1 p-1 bg-white dark:bg-[#1c1c1b] border border-border dark:border-white/10 rounded-full shadow-sm text-foreground hover:text-red-500 scale-0 group-hover:scale-100 transition-all z-10"
                    >
                        <X className="w-3 h-3" />
                    </button>
                )}

                {/* Hidden File Input */}
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageChange}
                />
            </div>

            {/* Live Preview Info */}
            <div className="flex flex-col justify-center gap-0.5">
                <h3 className="text-xl font-bold text-foreground dark:text-white">
                    {name || "Lead Name"}
                </h3>
                <p className="text-sm font-medium text-muted-foreground/80">
                    {company && position 
                        ? `${position} at ${company}` 
                        : company || position || "Position at Company"}
                </p>
            </div>
        </div>
    )
}
