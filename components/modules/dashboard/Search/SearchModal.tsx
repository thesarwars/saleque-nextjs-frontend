"use client";

import React from "react";
import ReuseableModal from "@/components/shared/CommonPageComponent/ReuseableModal";
import SearchModalContent from "./SearchModalContent";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal = ({ isOpen, onClose }: SearchModalProps) => {
  return (
    <ReuseableModal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title="Search"
      showHeader={false}
      showCloseButton={false}
      maxWidth="600px"
      overlayClassName="bg-black/40 backdrop-blur-sm"
      className="shadow-2xl"
    >
      <SearchModalContent onClose={onClose} />
    </ReuseableModal>
  );
};

export default SearchModal;
