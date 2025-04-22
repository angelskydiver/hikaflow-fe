'use client';

import { useState } from 'react';

export function useFileExplorer() {
  const [expandedFolders, setExpandedFolders] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentPath, setCurrentPath] = useState([]);

  const toggleFolder = (folderPath) => {
    if (expandedFolders.includes(folderPath)) {
      setExpandedFolders(expandedFolders.filter((path) => path !== folderPath));
    } else {
      setExpandedFolders([...expandedFolders, folderPath]);
    }
  };

  const selectFile = (file, path) => {
    setSelectedFile(file);
    setCurrentPath(path);
  };

  return {
    expandedFolders,
    selectedFile,
    currentPath,
    toggleFolder,
    selectFile,
  };
}
