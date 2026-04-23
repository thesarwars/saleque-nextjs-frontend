// "use client";

// import React, { useState, useRef, useEffect } from "react";
// import Image from "next/image";
// import Attachement from "@/public/assets/saleque-icons/Attachement";
// import SendCircleFill from "@/public/assets/saleque-icons/SendCircleFill";
// import Close from "@/public/assets/saleque-icons/Close";
// import { Lead } from "./LeadsDemoData";

// interface AddCommentModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   lead: Lead | null;
//   onAddComment: (formData: FormData) => void;
// }

// interface FilePreview {
//   file: File;
//   url: string;
// }

// export const AddCommentModal = ({
//   isOpen,
//   onClose,
//   lead,
//   onAddComment,
// }: AddCommentModalProps) => {
//   const [comment, setComment] = useState("");
//   const [files, setFiles] = useState<FilePreview[]>([]);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       files.forEach(f => URL.revokeObjectURL(f.url));
//     };
//   }, [files]);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files) {
//       const newFiles = Array.from(e.target.files).map(file => ({
//         file,
//         url: URL.createObjectURL(file)
//       }));
//       setFiles(prev => [...prev, ...newFiles]);
//     }
//   };

//   const handleRemoveFile = (index: number) => {
//     setFiles(prev => {
//       const newFiles = [...prev];
//       URL.revokeObjectURL(newFiles[index].url);
//       newFiles.splice(index, 1);
//       return newFiles;
//     });
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!comment && files.length === 0) return;

//     const formData = new FormData();
//     formData.append("leadId", lead!.id);
//     formData.append("comment", comment);
//     files.forEach(f => {
//       formData.append("attachments", f.file);
//     });

//     onAddComment(formData);
    
//     // Clear state
//     setComment("");
//     files.forEach(f => URL.revokeObjectURL(f.url));
//     setFiles([]);
//     onClose();
//   };

//   if (!isOpen || !lead) return null;

//   return (
//     <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
//       {/* Backdrop - Simple Dark, no blur */}
//       <div 
//         className="absolute inset-0 bg-black/40 dark:bg-black/60" 
//         onClick={onClose} 
//       />
      
//       {/* Modal Content - Expanded to contain previews */}
//       <div className="relative w-full max-w-xl animate-in zoom-in-95 duration-200">
//         <form 
//           onSubmit={handleSubmit} 
//           className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-white/10 rounded-[28px] shadow-2xl flex flex-col gap-2 overflow-hidden"
//         >
//           {/* Input Row */}
//           <div className="px-3 py-1.5 flex items-center gap-2">
//             {/* Avatar */}
//             <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-white/10 shrink-0 ml-1">
//               <Image
//                 src={lead.image || "/assets/avatar.jpeg"}
//                 alt={lead.name}
//                 fill
//                 className="object-cover"
//               />
//             </div>

//             {/* Input - No Border, No Focus */}
//             <div className="flex-1 min-w-0">
//               <input
//                 type="text"
//                 value={comment}
//                 onChange={(e) => setComment(e.target.value)}
//                 placeholder="Add a comment..."
//                 className="w-full bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-0 py-2 text-sm"
//                 autoFocus
//               />
//             </div>

//             {/* Inline Icons */}
//             <div className="flex items-center gap-1 shrink-0 px-2">
//               <button
//                 type="button"
//                 onClick={() => fileInputRef.current?.click()}
//                 className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-white transition-colors"
//               >
//                 <Attachement className="w-5 h-5 font-bold" />
//               </button>
//               <input
//                 type="file"
//                 ref={fileInputRef}
//                 onChange={handleFileChange}
//                 multiple
//                 className="hidden"
//               />
//               <button
//                 type="button"
//                 className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-white transition-colors text-lg font-bold"
//               >
//                 @
//               </button>
//               <button
//                 type="submit"
//                 disabled={!comment && files.length === 0}
//                 className="ml-1 p-0.5 text-white disabled:opacity-30 disabled:cursor-not-allowed group transition-transform active:scale-90"
//               >
//                 <SendCircleFill className="w-8 h-8 text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-white" />
//               </button>
//             </div>
//           </div>

//           {/* File Previews - Now INSIDE the modal background */}
//           {files.length > 0 && (
//             <div className="flex flex-wrap gap-2 px-6 pb-3 pt-0 animate-in slide-in-from-top-2 duration-300">
//               {files.map((filePreview, index) => (
//                 <div key={index} className="relative group">
//                   <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 shadow-md">
//                     {filePreview.file.type.startsWith("image/") ? (
//                       <Image
//                         src={filePreview.url}
//                         alt="Preview"
//                         fill
//                         className="object-cover"
//                       />
//                     ) : (
//                       <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center font-bold">
//                         <Attachement className="w-3.5 h-3.5 text-gray-400" />
//                         <span className="text-[5px] text-gray-500 truncate w-full px-1">
//                           {filePreview.file.name}
//                         </span>
//                       </div>
//                     )}
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => handleRemoveFile(index)}
//                     className="absolute -top-1.5 -right-1.5 p-0.5 bg-gray-100 dark:bg-white rounded-full text-red-500 hover:bg-gray-200 dark:hover:bg-gray-100 transition-colors shadow-lg border border-gray-200 dark:border-transparent"
//                   >
//                     <Close className="w-2 h-2" color="currentColor" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// };
