import { useRef, useState, type DragEvent } from "react";
import { PaperclipIcon } from "@/components/shell/icons";

const ACCEPTED_EXTENSIONS = [".pdf", ".csv", ".xls", ".xlsx", ".doc", ".docx"];

export function AttachmentDropzone({
  onFilesSelected,
}: {
  onFilesSelected: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragActive(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFilesSelected(files);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openFilePicker}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") openFilePicker();
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragActive(true);
      }}
      onDragLeave={() => setIsDragActive(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-sm border border-dashed px-4 py-8 text-center transition-colors ${
        isDragActive
          ? "border-milestone-purple bg-milestone-purple/5"
          : "border-milestone-line"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          if (files.length > 0) onFilesSelected(files);
          event.target.value = "";
        }}
      />
      <PaperclipIcon className="h-5 w-5 text-milestone-ink-muted" />
      <p className="text-[13px] text-milestone-ink-muted">
        Drag files here, or
      </p>
      <span className="inline-flex items-center rounded-sm bg-milestone-purple px-4 py-2 text-[13px] font-semibold text-white transition-colors">
        Choose files
      </span>
      <p className="text-[11.5px] text-milestone-ink-muted">
        PDF, CSV, Excel, or Word · up to 15 MB each
      </p>
    </div>
  );
}