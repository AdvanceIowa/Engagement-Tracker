import { PaperclipIcon } from "@/components/shell/icons";
import { AttachmentDropzone } from "./AttachmentDropzone";
import { EngagementFiles } from "@/interfaces/engagement";

export function EngagementAttachments({
  attachments,
  pendingFiles,
  onFilesAdded,
  onRemovePendingFile,
  onRemoveAttachment,
  error,
}: {
  attachments: EngagementFiles[];
  pendingFiles: File[];
  onFilesAdded: (files: File[]) => void;
  onRemovePendingFile: (index: number) => void;
  onRemoveAttachment: (attachmentId: string) => void;
  error?: string;
}) {
  const hasItems = attachments.length > 0 || pendingFiles.length > 0;

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-milestone-line bg-milestone-surface/60 p-4">
      <h3 className="flex items-center gap-1.5 text-[13.5px] font-semibold text-milestone-ink">
        <PaperclipIcon className="h-4 w-4 text-milestone-ink-muted" />
        Attachments
      </h3>

      <AttachmentDropzone onFilesSelected={onFilesAdded} />

      {error ? (
        <p role="alert" className="text-[12.5px] text-milestone-danger">
          {error}
        </p>
      ) : null}

      {hasItems ? (
        <ul className="flex flex-col divide-y divide-milestone-line">
          {attachments.map((attachment) => (
            <li key={attachment.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="truncate text-[13.5px] font-medium text-milestone-ink">
                {attachment.originalFileName}
              </span>
              <div className="flex shrink-0 items-center gap-3 text-[12.5px]">
                <span className="text-milestone-ink-muted">
                  {new Date(attachment.uploadedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(attachment.id)}
                  className="font-medium text-milestone-danger underline decoration-milestone-danger/20 underline-offset-4"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
          {pendingFiles.map((file, index) => (
            <li key={`pending-${file.name}-${index}`} className="flex items-center justify-between gap-3 py-2.5">
              <span className="truncate text-[13.5px] font-medium text-milestone-ink">
                {file.name}
              </span>
              <div className="flex shrink-0 items-center gap-3 text-[12.5px]">
                <span className="text-milestone-ink-muted">Pending upload</span>
                <button
                  type="button"
                  onClick={() => onRemovePendingFile(index)}
                  className="font-medium text-milestone-danger underline decoration-milestone-danger/20 underline-offset-4"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-milestone-ink-muted">No files attached yet.</p>
      )}
    </div>
  );
}
