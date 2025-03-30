import { create } from 'zustand';
import {
  FetchDocumentation,
  FetchFileStructure,
  ScanFile,
  scanStatus,
} from '../service/documentation';

export const useDocumentationStore = create((set, get) => ({
  fileStructure: null,
  documentation: {},
  selectedPath: '',
  repoScanStatus: '',

  async fetchDocumentation(scanId, path) {
    set({ selectedPath: path });
    if (!get().documentation[`${scanId}-${path}`]) {
      let fileSummary = await FetchDocumentation({ scanId, path });
      set({ documentation: { [`${scanId}-${path}`]: fileSummary } });
    }
  },

  async fetchFileStructure(scanId) {
    set({ fileStructure: null });
    let projectStructure = await FetchFileStructure(scanId);
    set({ fileStructure: JSON.parse(JSON.stringify(projectStructure)) });
  },

  async scanFile(repositoryName) {
    await ScanFile(repositoryName);
    set({ repoScanStatus: 'PENDING' });
    // Scan the file and return the result
    return 'file scanned';
  },

  async scanStatus(repositoryName) {
    let scanStatusResponse = await scanStatus(repositoryName);
    set({ repoScanStatus: scanStatusResponse.status });
  },
}));
