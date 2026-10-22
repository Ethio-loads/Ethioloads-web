"use client";

import { useId, type ChangeEvent } from "react";

type FileUploadProps = {
  label?: string;
  /** e.g. "image/*" for load images, ".pdf,image/*" for documents */
  accept?: string;
  multiple?: boolean;
  /** Max size per file in megabytes */
  maxSizeMb?: number;
  disabled?: boolean;
  error?: string;
  onFilesSelected: (files: File[]) => void;
  onError?: (message: string) => void;
};

export function FileUpload({
  label = "Upload file",
  accept,
  multiple = false,
  maxSizeMb,
  disabled = false,
  error,
  onFilesSelected,
  onError,
}: FileUploadProps) {
  const inputId = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // allow re-selecting the same file

    if (maxSizeMb) {
      const tooLarge = files.find((file) => file.size > maxSizeMb * 1024 * 1024);
      if (tooLarge) {
        onError?.(`${tooLarge.name} is larger than ${maxSizeMb} MB`);
        return;
      }
    }

    if (files.length > 0) onFilesSelected(files);
  }

  return (
    <fieldset className="fieldset">
      <label className="fieldset-legend" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        type="file"
        className={`file-input w-full ${error ? "file-input-error" : ""}`}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
      />
      {maxSizeMb && <p className="label">Max {maxSizeMb} MB</p>}
      {error && <p className="label text-error">{error}</p>}
    </fieldset>
  );
}
