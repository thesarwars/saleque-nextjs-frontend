/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";


import { FieldValues, SubmitHandler } from "react-hook-form";

import Copy from "@/public/assets/saleque-icons/Copy";

import "react-international-phone/style.css";
import { toast } from "sonner"; 
import ReuseableShadcnInput from "@/components/shared/Form/ReuseableShadcnInput";
import ReuseableShadcnTextarea from "@/components/shared/Form/ReuseableShadcnTextarea";
import ReuseableForm from "@/components/shared/Form/ReuseableForm";
import ReuseableShadcnPhoneInput from "@/components/shared/Form/ReuseableShadcnPhoneInput";


const ProfileForm = ({ defaultValues }: { defaultValues: any }) => {
  const onSubmit: SubmitHandler<FieldValues> = (data) => {
    // console.log("Profile Data:", data);
    toast.success("Profile updated successfully!");
  };

  const handleCopy = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="space-y-12 ">
      <ReuseableForm onSubmit={onSubmit} defaultValues={defaultValues}>
        {/* Personal Information */}
        <section className="space-y-8 pb-6">
          <div className="flex flex-col gap-1">
            <h3 className="text-[14px] font-bold text-foreground dark:text-white uppercase tracking-widest leading-none">
                Personal Information
            </h3>
          </div>
          
          <div className="flex flex-col gap-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <ReuseableShadcnInput 
                type="text" 
                name="fullName" 
                label="Full Name *" 
                placeholder="Enter full name" 
                
              />
              <ReuseableShadcnInput 
                type="text" 
                name="username" 
                label="Username *" 
                placeholder="Enter username" 
                
              />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ReuseableShadcnInput 
                type="email" 
                name="email" 
                label="Email *" 
                placeholder="Enter email" 
                
              />

              <div className="space-y-3">
                <ReuseableShadcnPhoneInput
              name="phoneNumber"
             label="Phone Number"
             defaultCountry="bd"
             />
                {/* <label className="text-sm font-medium text-foreground dark:text-white leading-none">Phone Number</label>
                <div className="phone-input-container">
                  <PhoneInput
                    defaultCountry="af"
                    value={defaultValues.phoneNumber}
                    onChange={(phone) => console.log(phone)}
                    inputClassName="!flex-1 !bg-white !dark:bg-[#111111] !border-border/50 !dark:border-white/10 !rounded-r-xl !h-9 !text-sm !w-full !text-foreground !dark:text-white"
                    countrySelectorStyleProps={{
                      buttonClassName: "!bg-white !dark:bg-[#111111] !border-border/50 !dark:border-white/10 !rounded-l-xl !h-9 !px-3"
                    }}
                  />
                </div> */}
              </div>

              </div>
          </div>
        </section>

        <hr className="mt-12 border-border/50 dark:border-white/5" />

        {/* Professional Information */}
        <section className="space-y-8 py-6">
            <div className="flex flex-col gap-1 ">
                <h3 className="text-[14px] font-bold text-foreground dark:text-white uppercase tracking-widest leading-none">
                    Professional Information
                </h3>
            </div>
            
            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ReuseableShadcnInput
                        type="text" 
                        name="company" 
                        label="Company" 
                        placeholder="Enter company name" 
                        
                    />
                    <ReuseableShadcnInput 
                        type="text" 
                        name="jobTitle" 
                        label="Job Title" 
                        placeholder="Enter job title" 
                        
                    />
                </div>

                <ReuseableShadcnTextarea
                    name="bio" 
                    label="Bio" 
                    placeholder="Tell us about yourself" 
                 
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ReuseableShadcnInput 
                        type="url" 
                        name="website" 
                        label="Website" 
                        placeholder="https://example.com" 
                        suffix={
                            <button 
                                type="button"
                                onClick={() => handleCopy(defaultValues.website)}
                                className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
                            >
                                <Copy width={18} height={18} color="currentColor" />
                            </button>
                        }
                    />

                    <ReuseableShadcnInput 
                        type="url" 
                        name="linkedin" 
                        label="LinkedIn Profile" 
                        placeholder="https://linkedin.com/in/username" 
                        suffix={
                                <button 
                                    type="button"
                                    onClick={() => handleCopy(defaultValues.linkedin)}
                                    className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
                                >
                                    <Copy width={18} height={18} color="currentColor" />
                                </button>
                        }
                    />
                </div>
            </div>
        </section>

        <div className="flex justify-end mt-12 mb-6">
          <button 
            type="submit"
            style={{ backgroundColor: "#f8a982" }}
            className="px-8 py-3 text-black text-sm font-bold rounded-xl hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-black/10"
          >
            Update
          </button>
        </div>

         <hr className="mt-12 border-border/50 dark:border-white/5" />
      </ReuseableForm>

      <style jsx global>{`
        .phone-input-container .react-international-phone-input {
          flex: 1;
        }
        .phone-input-container .react-international-phone-country-selector {
          background-color: transparent !important;
        }
      `}</style>
    </div>
  );
};

export default ProfileForm;
