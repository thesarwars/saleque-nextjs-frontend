import React, { useState, useRef } from "react";
import Image from "next/image";
import Camera from "@/public/assets/saleque-icons/Camera";
import Close from "@/public/assets/saleque-icons/Close";
import WarningCircle from "@/public/assets/saleque-icons/WarningCircle";


interface ProfilePictureSectionProps {
  currentAvatar?: string;
}

const ProfilePictureSection = ({ currentAvatar }: ProfilePictureSectionProps) => {
  const [preview, setPreview] = useState<string | null>(currentAvatar || null);
  const [prevAvatar, setPrevAvatar] = useState(currentAvatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize state with prop changes during render to avoid cascading useEffect renders
  if (currentAvatar !== prevAvatar) {
    setPrevAvatar(currentAvatar);
    setPreview(currentAvatar || null);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size exceeds 2MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPreview(currentAvatar || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6 pb-6">
      <h3 className="text-[14px] font-bold text-foreground dark:text-white uppercase tracking-widest leading-none">
        Profile Picture
      </h3>
      
      <div className="flex flex-col md:flex-row items-center gap-8 px-0">
        {preview ? (
          <div 
            style={{ 
              width: '136px', 
              height: '136px', 
              minWidth: '136px', 
              minHeight: '136px' 
            }}
            className="relative group shrink-0 rounded-full ring-2 ring-border/30 dark:ring-white/5 p-1 bg-white dark:bg-black overflow-hidden"
          >
            <div 
                style={{ width: '100%', height: '100%' }}
                className="relative rounded-full overflow-hidden bg-muted dark:bg-[#1a1a1a] flex items-center justify-center"
            >
              <Image 
                src={preview} 
                alt="Profile" 
                width={128}
                height={128}
                className="object-cover w-full h-full" 
                unoptimized
                priority
              />
              
              {preview !== (currentAvatar || null) && (
                <button 
                  type="button"
                  onClick={handleRemove}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
                >
                  <Close width={24} height={24} color="white" />
                </button>
              )}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-[#1a1a1a] border border-border/50 dark:border-white/10 text-foreground dark:text-white text-xs rounded-xl hover:bg-muted dark:hover:bg-white/5 transition-all shadow-sm active:scale-95"
            >
              <Camera width={16} height={16} color="currentColor" />
              Select Image
            </button>
            
        
            {preview !== (currentAvatar || null) && (
              <button 
                type="button"
                onClick={handleRemove}
                className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-[#1a1a1a] border border-border/50 dark:border-white/10 text-foreground dark:text-white text-xs rounded-xl hover:bg-muted dark:hover:bg-white/5 transition-all shadow-sm active:scale-95"
              >
                Remove
              </button>
            )}

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/jpeg,image/png,image/gif" 
              className="hidden" 
            />
          </div>
          
          <div className="flex items-center gap-2 text-muted-foreground/60">
            <WarningCircle width={14} height={14} color="currentColor" />
            <p className="text-[11px] font-medium leading-none">
              JPG, PNG or GIF. Max size 2MB. Recommended 400x400px.
            </p>
          </div>
        </div>
      </div>
      
      <hr className="mt-12 border-border/50 dark:border-white/5" />
    </div>
  );
};

export default ProfilePictureSection;