"use client";

import { useState, useCallback, type DragEvent } from "react";

interface UseDropZoneReturn {
  isDragging: boolean;
  handleDragOver: (e: DragEvent) => void;
  handleDragLeave: (e: DragEvent) => void;
  handleDrop: (e: DragEvent, onFile: (file: File) => void) => void;
}

export function useDropZone(): UseDropZoneReturn {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent, onFile: (file: File) => void) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const zipFile = files.find((f) => f.name.endsWith(".zip"));

      if (zipFile) {
        onFile(zipFile);
      }
    },
    []
  );

  return { isDragging, handleDragOver, handleDragLeave, handleDrop };
}
