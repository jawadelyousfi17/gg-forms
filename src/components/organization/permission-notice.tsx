"use client";

import ErrorCard from "@/components/organization/error-card";

type PermissionNoticeProps = {
  message: string;
  onClose: () => void;
};

export default function PermissionNotice({
  message,
  onClose,
}: PermissionNoticeProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4"
      onClick={onClose}
    >
      <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <ErrorCard message={message} />
      </div>
    </div>
  );
}
