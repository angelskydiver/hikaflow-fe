import {
  ChevronDown,
  ChevronRight,
  File,
  FileCode,
  FileX,
  Folder,
  Loader,
  Menu,
  Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import { useFileExplorer } from '../../hooks/useFileExplorer';
import { RefreshTaskProgress } from '../../service/user';
import { useDocumentationStore } from '../../store/documentation';
import { useRepositoryStore } from '../../store/repository';
import { RepositoryScan } from '../Dashboard/RepositoryScan';
import Breadcrumb from './BreadCrumb';

// Sample file structure
// const fileStructure = [
//   {
//     name: '.eslintrc.js',
//     type: 'file',
//     data: '259de13c733a7284a352a5cba1e9fd57e97e431d',
//   },
//   {
//     name: '.gitignore',
//     type: 'file',
//     data: '826fabb53db56346fe477251e3e1dfc814bc2e36',
//   },
//   {
//     name: '.prettierrc',
//     type: 'file',
//     data: 'dcb72794f5300a3e0ccd2ad0669d802b62f3d370',
//   },
//   {
//     name: 'README.md',
//     type: 'file',
//     data: '00a13b112ad2bb1058f0581d956e7605f0b8bda0',
//   },
//   {
//     name: 'nest-cli.json',
//     type: 'file',
//     data: 'f9aa683b1ad5cffc76da9ad4b77c562ac4c2b399',
//   },
//   {
//     name: 'package-lock.json',
//     type: 'file',
//     data: '5cdf5490fe7f3802629364ea2d6e9b2dcb7ac917',
//   },
//   {
//     name: 'package.json',
//     type: 'file',
//     data: 'e8c3f9b1b67d33fac871f5b09197f14f57a82578',
//   },
//   {
//     name: 'prisma',
//     type: 'folder',
//     children: [
//       {
//         name: 'migrations',
//         type: 'folder',
//         children: [
//           {
//             name: '20230513203843_user',
//             type: 'folder',
//             children: [
//               {
//                 name: 'migration.sql',
//                 type: 'file',
//                 data: '9eb95267d6fbf482f8c73b6faf71006beddc8b4b',
//               },
//             ],
//           },
//           {
//             name: 'migration_lock.toml',
//             type: 'file',
//             data: 'fbffa92c2bb7c748d6fc78f9f9dcac604dabb87d',
//           },
//         ],
//       },
//       {
//         name: 'schema.prisma',
//         type: 'file',
//         data: '6f0b813fd04b62e75e715815b195af6fa2c97e13',
//       },
//     ],
//   },
//   {
//     name: 'src',
//     type: 'folder',
//     children: [
//       {
//         name: 'app.controller.spec.ts',
//         type: 'file',
//         data: 'd22f3890a380cea30641cfecc329b5c794ef5fb2',
//       },
//       {
//         name: 'app.controller.ts',
//         type: 'file',
//         data: 'cce879ee622146012901c9adb47ef40c0fd3a555',
//       },
//       {
//         name: 'app.module.ts',
//         type: 'file',
//         data: 'e623931cbfd31a48f425cf76f58638a37bae3c20',
//       },
//       {
//         name: 'app.service.ts',
//         type: 'file',
//         data: '927d7cca0badb13577152bf8753ce3552358f53b',
//       },
//       {
//         name: 'database',
//         type: 'folder',
//         children: [
//           {
//             name: 'database.module.ts',
//             type: 'file',
//             data: '3af68d1bcab081eb229b6c1944a2b97c1c7899fd',
//           },
//           {
//             name: 'database.service.ts',
//             type: 'file',
//             data: '7990e2cada9a59301af829ae6c1ded9206bc7d98',
//           },
//         ],
//       },
//       {
//         name: 'main.ts',
//         type: 'file',
//         data: '38978794c01dc0535385002921ed6966d45d7eb1',
//       },
//       {
//         name: 'modules',
//         type: 'folder',
//         children: [
//           {
//             name: 'user',
//             type: 'folder',
//             children: [
//               {
//                 name: 'dto',
//                 type: 'folder',
//                 children: [
//                   {
//                     name: 'user.request.ts',
//                     type: 'file',
//                     data: 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391',
//                   },
//                   {
//                     name: 'user.response.ts',
//                     type: 'file',
//                     data: 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391',
//                   },
//                 ],
//               },
//               {
//                 name: 'user.controller.ts',
//                 type: 'file',
//                 data: '4ec42748f8ef0db5fc8daccaeb32cfa08e59b383',
//               },
//               {
//                 name: 'user.module.ts',
//                 type: 'file',
//                 data: '42277bae52243d20eec152a7331afa9ad402604d',
//               },
//               {
//                 name: 'user.service.ts',
//                 type: 'file',
//                 data: '471501959f4401bb8b01c08580e9a90cf88bef86',
//               },
//             ],
//           },
//         ],
//       },
//       {
//         name: 'orm',
//         type: 'folder',
//         children: [
//           {
//             name: 'orm.module.ts',
//             type: 'file',
//             data: 'ecc1b719b00dde6a6cc0e89237fb2b4be41d4f2e',
//           },
//           {
//             name: 'orm.service.ts',
//             type: 'file',
//             data: '74c157438ece62ff42d317e602c965247751ca94',
//           },
//         ],
//       },
//     ],
//   },
//   {
//     name: 'test',
//     type: 'folder',
//     children: [
//       {
//         name: 'app.e2e-spec.ts',
//         type: 'file',
//         data: '50cda62332e9474925e819ff946358a9c40d1bf2',
//       },
//       {
//         name: 'jest-e2e.json',
//         type: 'file',
//         data: 'e9d912f3e3cefc18505d3cd19b3a5a9f567f5de0',
//       },
//     ],
//   },
//   {
//     name: 'tsconfig.build.json',
//     type: 'file',
//     data: '64f86c6bd2bb30e3d22e752295eb7c7923fc191e',
//   },
//   {
//     name: 'tsconfig.json',
//     type: 'file',
//     data: 'adb614cab7d04d6f2391c7663b833b296ed334e1',
//   },
// ];

// Add enhanced skeleton components
function SidebarSkeleton() {
  return (
    <div className="hidden md:block w-64 transition-all duration-300 ease-in-out border-r border-whatsapp-secondaryGreen bg-whatsapp-gray overflow-hidden">
      <div className="h-full flex flex-col">
        {/* Sidebar Header Skeleton */}
        <div className="bg-whatsapp-gray text-white p-4 border-b border-whatsapp-secondaryGreen">
          <div className="flex items-center gap-2 animate-pulse">
            <div className="h-5 w-5 bg-whatsapp-primaryGreen/30 rounded"></div>
            <div className="h-5 w-32 bg-whatsapp-secondaryGreen/40 rounded"></div>
          </div>
          <div className="relative mt-4 animate-pulse">
            <div className="w-full h-10 bg-whatsapp-inputField rounded"></div>
          </div>
        </div>

        {/* Sidebar Content Skeleton */}
        <div className="flex-1 overflow-auto p-2">
          <div className="space-y-3 animate-pulse">
            {/* Folders and files skeleton */}
            {[...Array(5)].map((_, folderIndex) => (
              <div key={folderIndex} className="space-y-2">
                <div className="flex items-center py-1 px-2">
                  <div className="h-4 w-4 mr-1 bg-whatsapp-secondaryGreen/30 rounded"></div>
                  <div className="h-4 w-4 mr-2 bg-whatsapp-primaryGreen/30 rounded"></div>
                  <div className="h-4 w-24 bg-whatsapp-secondaryGreen/40 rounded"></div>
                </div>
                <div className="ml-4 space-y-2">
                  {[...Array(3)].map((_, fileIndex) => (
                    <div
                      key={fileIndex}
                      className="flex items-center py-1 px-2"
                    >
                      <div className="h-4 w-4 mr-2 bg-whatsapp-disabledGray/30 rounded"></div>
                      <div className="h-4 w-20 bg-whatsapp-secondaryGreen/30 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MainContentSkeleton() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header Skeleton */}
      <header className="h-14 flex items-center gap-2 border-b border-whatsapp-secondaryGreen px-4 animate-pulse">
        <div className="h-5 w-5 bg-whatsapp-secondaryGreen/40 rounded"></div>
        <div className="h-4 w-px bg-whatsapp-secondaryGreen mx-2"></div>
        <div className="h-5 w-48 bg-whatsapp-secondaryGreen/40 rounded"></div>
      </header>

      {/* Content Skeleton */}
      <div className="flex-1 overflow-auto p-6 space-y-8 animate-pulse">
        <div className="h-10 bg-whatsapp-secondaryGreen/40 rounded w-1/3"></div>

        <div className="bg-whatsapp-secondaryGreen/20 border border-whatsapp-secondaryGreen/30 rounded-lg p-6 space-y-3">
          <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-full"></div>
          <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-5/6"></div>
          <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-4/6"></div>
          <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-full"></div>
          <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-3/4"></div>
        </div>

        <div className="space-y-4">
          <div className="h-6 bg-whatsapp-secondaryGreen/40 rounded w-40"></div>
          <div className="bg-whatsapp-secondaryGreen/20 border border-whatsapp-secondaryGreen/30 rounded-lg p-6 space-y-3">
            <div className="h-5 bg-whatsapp-secondaryGreen/30 rounded w-1/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-full"></div>
              <div className="h-4 bg-whatsapp-secondaryGreen/30 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Enhance the LoadingDocumentation component
function LoadingDocumentation({ fileName }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-white">
      <div className="bg-whatsapp-secondaryGreen rounded-lg p-8 max-w-md w-full text-center shadow-xl border border-gray-800">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-whatsapp-gray rounded-full">
            <Loader className="h-14 w-14 text-whatsapp-primaryGreen animate-spin" />
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
          Loading Content
        </h2>

        <p className="text-lg mb-6">
          {fileName
            ? `Fetching documentation for "${fileName}"...`
            : 'Retrieving file documentation...'}
        </p>

        <div className="bg-whatsapp-gray p-4 rounded-md text-gray-400 text-sm mb-4">
          <p>
            This might take a moment as we analyze and format the documentation.
          </p>
        </div>

        <div className="flex justify-center space-x-2 mt-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-whatsapp-primaryGreen"
              style={{
                animation: 'bounce 1.5s infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DocumentationLayout() {
  let { selectedRepoInfo } = useRepositoryStore();
  let {
    fileStructure,
    fetchFileStructure,
    repoScanStatus,
    scanFile,
    fetchDocumentation,
    scanStatus,
  } = useDocumentationStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [disabledScanButton, setDisabledScanButton] = useState(false);
  const [loadingFileContent, setLoadingFileContent] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Add state for initial loading

  let { id } = useParams();

  const {
    expandedFolders,
    selectedFile,
    currentPath,
    toggleFolder,
    selectFile,
  } = useFileExplorer();

  // Add a useEffect to handle the initial loading state
  useEffect(() => {
    // Set a timeout to ensure smooth transition for the initial load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Function to scan the file

    const scanInterval = setInterval(async () => {
      if (
        (repoScanStatus === 'PENDING' ||
          repoScanStatus === 'IN_PROGRESS' ||
          repoScanStatus === '') &&
        selectedRepoInfo
      ) {
        await scanStatus(selectedRepoInfo.id);
      } else if (
        repoScanStatus === 'COMPLETED' ||
        repoScanStatus === 'CANCELLED' ||
        repoScanStatus === 'NOT_FOUND'
      ) {
        clearInterval(scanInterval); // Stop the interval once the status is completed or cancelled
      }
    }, 10000); // 10 seconds interval

    // Cleanup function to clear the interval if the component unmounts
    return () => clearInterval(scanInterval);
  }, [repoScanStatus, selectedRepoInfo]);

  useEffect(() => {
    (async () => {
      console.log('repoScanStatus: ', repoScanStatus);

      if (repoScanStatus == '') {
        setLoadingFileContent(true);
      }
      await scanStatus(id);
      if (repoScanStatus == 'COMPLETED') {
        await fetchFileStructure(id);

        // Refresh task progress when repository scan completes
        try {
          await RefreshTaskProgress();
          console.log(
            'Task progress updated after repository scan completion in DocumentationLayout'
          );
        } catch (taskError) {
          console.error(
            'Failed to update task progress after scan completion:',
            taskError
          );
          // Don't fail the whole operation if task progress update fails
        }
      }
    })();
  }, [id, repoScanStatus]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const selectFileForSummary = async (filePath) => {
    setLoadingFileContent(true);
    await fetchDocumentation(selectedRepoInfo.id, filePath);
    setLoadingFileContent(false);
  };

  const renderFileTree = (items, parentPath = []) => {
    return items.map((item) => {
      const currentItemPath = [...parentPath, item.name];
      const pathKey = currentItemPath.join('/');

      if (item.type === 'folder') {
        const isExpanded = expandedFolders.includes(pathKey);

        return (
          <li key={pathKey} className="pl-2">
            <div
              className="flex items-center py-1 px-2 hover:bg-whatsapp-secondaryGreen rounded cursor-pointer"
              onClick={() => toggleFolder(pathKey)}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 mr-1" />
              ) : (
                <ChevronRight className="h-4 w-4 mr-1" />
              )}
              <Folder className="h-4 w-4 text-whatsapp-primaryGreen mr-2" />
              <span>{item.name}</span>
            </div>
            {isExpanded && item.children && (
              <ul className="ml-2 border-l border-whatsapp-secondaryGreen">
                {renderFileTree(item.children, currentItemPath)}
              </ul>
            )}
          </li>
        );
      } else {
        const isActive =
          selectedFile &&
          selectedFile.name === item.name &&
          JSON.stringify(currentPath) === JSON.stringify(currentItemPath);

        return (
          <li
            onClick={() => selectFileForSummary(item.path)}
            key={pathKey}
            className="pl-2"
          >
            <div
              className={`flex items-center py-1 px-2 hover:bg-whatsapp-secondaryGreen rounded cursor-pointer ${
                isActive
                  ? 'bg-whatsapp-secondaryGreen text-whatsapp-primaryGreen'
                  : ''
              }`}
              onClick={() => selectFile(item, currentItemPath)}
            >
              <File className="h-4 w-4 text-whatsapp-disabledGray mr-2" />
              <span>{item.name}</span>
            </div>
          </li>
        );
      }
    });
  };

  const onScanClick = async () => {
    setDisabledScanButton(true);
    await scanFile(selectedRepoInfo.name);
    setDisabledScanButton(false);
  };

  const scanPosition = Math.abs(Math.sin(animationStep * 0.1) * 100);

  return (
    <div className="w-[calc(100vw-366px)]">
      {console.log('fileStructure: ', fileStructure?.length)}
      {isLoading ? (
        <div className="flex h-screen bg-whatsapp-gray text-white">
          <SidebarSkeleton />
          <MainContentSkeleton />
        </div>
      ) : fileStructure?.length && repoScanStatus === 'COMPLETED' ? (
        <div className="flex h-screen bg-whatsapp-gray text-white">
          {/* Mobile menu button */}
          <div className="md:hidden fixed top-0 left-0 z-20 p-4">
            <button
              onClick={toggleMobileMenu}
              className="text-white p-2 rounded-md bg-whatsapp-secondaryGreen"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>

          {/* Sidebar for mobile */}
          <div
            className={`fixed inset-0 z-10 transform ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            } 
                      transition-transform duration-300 ease-in-out md:hidden`}
          >
            <div className="relative h-full w-64 bg-whatsapp-gray border-r border-whatsapp-secondaryGreen overflow-hidden">
              <div className="h-full flex flex-col">
                {/* Sidebar Header */}
                <div className="bg-whatsapp-gray text-white p-4 border-b border-whatsapp-secondaryGreen">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-5 w-5 text-whatsapp-primaryGreen" />
                    <h1 className="text-lg font-semibold">
                      Repository Explorer
                    </h1>
                  </div>
                  <div className="relative mt-4">
                    <input
                      type="text"
                      placeholder="Search files..."
                      className="w-full bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen rounded p-2 pl-8"
                    />
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-whatsapp-disabledGray" />
                  </div>
                </div>

                {/* Sidebar Content */}
                <div className="flex-1 overflow-auto p-2">
                  <ul className="space-y-1">{renderFileTree(fileStructure)}</ul>
                </div>
              </div>

              {/* Close button */}
              <button
                onClick={toggleMobileMenu}
                className="absolute top-4 right-4 text-white"
              >
                &times;
              </button>
            </div>

            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black bg-opacity-50 -z-10"
              onClick={toggleMobileMenu}
            ></div>
          </div>

          {/* Sidebar for desktop */}
          <div
            className={`hidden md:block ${sidebarOpen ? 'w-64' : 'w-0'} 
                      transition-all duration-300 ease-in-out 
                      border-r border-whatsapp-secondaryGreen bg-whatsapp-gray overflow-hidden`}
          >
            <div className="h-full flex flex-col">
              {/* Sidebar Header */}
              <div className="bg-whatsapp-gray text-white p-4 border-b border-whatsapp-secondaryGreen">
                <div className="flex items-center gap-2">
                  <FileCode className="h-5 w-5 text-whatsapp-primaryGreen" />
                  <h1 className="text-lg font-semibold">Repository Explorer</h1>
                </div>
                <div className="relative mt-4">
                  <input
                    type="text"
                    placeholder="Search files..."
                    className="w-full bg-whatsapp-inputField text-white border border-whatsapp-secondaryGreen rounded p-2 pl-8"
                  />
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-whatsapp-disabledGray" />
                </div>
              </div>

              {/* Sidebar Content */}
              <div className="flex-1 overflow-auto p-2">
                <ul className="space-y-1">{renderFileTree(fileStructure)}</ul>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-14 flex items-center gap-2 border-b border-whatsapp-secondaryGreen px-4">
              <button
                onClick={toggleSidebar}
                className="hidden md:block text-white p-1 rounded hover:bg-whatsapp-secondaryGreen"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="h-4 mx-2 w-px bg-whatsapp-secondaryGreen hidden md:block"></div>

              <div className="text-white">
                {selectedFile ? (
                  <Breadcrumb path={currentPath} />
                ) : (
                  <h2 className="text-lg font-semibold">
                    Select a file to view documentation
                  </h2>
                )}
              </div>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-auto">
              {selectedFile ? (
                <FileDocumentation
                  fileData={selectedFile.data}
                  loadingContent={loadingFileContent}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-whatsapp-disabledGray">
                  <div className="text-center">
                    <FileCode className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">
                      Select a file from the sidebar to view its documentation
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <RepositoryScan
          onceCompleted={() => fetchFileStructure(id)}
          loading={loadingFileContent}
        />
      )}
    </div>
  );
}

// File Documentation Component
function FileDocumentation({ fileData, loadingContent }) {
  let { selectedRepoInfo } = useRepositoryStore();
  let { documentation, selectedPath: path } = useDocumentationStore();

  const [fileSummary, setFileSummary] = useState(null);
  const [activeComponentTab, setActiveComponentTab] = useState('props');

  useEffect(() => {
    setFileSummary(documentation[`${selectedRepoInfo.id}-${path}`]);
  }, [path, documentation]);

  const [activeTab, setActiveTab] = useState('properties');

  return (
    <>
      {loadingContent ? (
        <LoadingDocumentation />
      ) : fileSummary ? (
        <div className="p-6 text-white">
          {/* Summary Section */}
          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
              Summary
            </h2>
            <div className="bg-whatsapp-secondaryGreen border border-whatsapp-secondaryGreen rounded-lg p-6">
              <ReactMarkdown
                className="text-white w-full prose prose-invert"
                children={fileSummary.summary}
              />
            </div>
          </section>

          {/* Imports & Dependencies Section */}
          {(fileSummary.imports?.length > 0 ||
            fileSummary.exports?.length > 0) && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Imports & Dependencies
              </h2>
              <div className="bg-whatsapp-secondaryGreen border border-whatsapp-secondaryGreen rounded-lg overflow-hidden">
                {fileSummary.imports?.length > 0 && (
                  <>
                    <div className="p-4 border-b border-whatsapp-secondaryGreen">
                      <h3 className="text-lg font-semibold">Imports</h3>
                    </div>
                    <div className="p-4">
                      <ul className="list-disc pl-5 space-y-1">
                        {fileSummary.imports.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {fileSummary.exports?.length > 0 && (
                  <div className="p-4 border-t border-whatsapp-secondaryGreen">
                    <h3 className="text-lg font-semibold mb-2">Exports</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {fileSummary.exports.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Tags Section */}
          {fileSummary.fileType?.length > 0 && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {fileSummary.fileType.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreenDarkShade text-white px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Components Section */}
          {fileSummary.components?.length > 0 && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Components
              </h2>
              {fileSummary.components.map((component, index) => (
                <div
                  key={index}
                  className="mb-6 bg-whatsapp-secondaryGreen border border-whatsapp-secondaryGreen rounded-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-whatsapp-secondaryGreen">
                    <h3 className="text-lg font-semibold">{component.name}</h3>
                    <p className="text-white/80 mt-1">
                      {component.description}
                    </p>
                  </div>
                  <div className="p-4">
                    <div className="flex border-b border-whatsapp-secondaryGreen">
                      {component.props?.length > 0 && (
                        <button
                          className={`px-4 py-2 ${
                            activeComponentTab === 'props'
                              ? 'bg-whatsapp-primaryGreen text-white'
                              : 'text-white'
                          }`}
                          onClick={() => setActiveComponentTab('props')}
                        >
                          Props
                        </button>
                      )}
                      {component.state?.length > 0 && (
                        <button
                          className={`px-4 py-2 ${
                            activeComponentTab === 'state'
                              ? 'bg-whatsapp-primaryGreen text-white'
                              : 'text-white'
                          }`}
                          onClick={() => setActiveComponentTab('state')}
                        >
                          State
                        </button>
                      )}
                      {component.eventHandlers?.length > 0 && (
                        <button
                          className={`px-4 py-2 ${
                            activeComponentTab === 'events'
                              ? 'bg-whatsapp-primaryGreen text-white'
                              : 'text-white'
                          }`}
                          onClick={() => setActiveComponentTab('events')}
                        >
                          Events
                        </button>
                      )}
                      {component.renders?.length > 0 && (
                        <button
                          className={`px-4 py-2 ${
                            activeComponentTab === 'renders'
                              ? 'bg-whatsapp-primaryGreen text-white'
                              : 'text-white'
                          }`}
                          onClick={() => setActiveComponentTab('renders')}
                        >
                          Renders
                        </button>
                      )}
                    </div>

                    <div className="mt-4">
                      {activeComponentTab === 'props' &&
                        component.props?.length > 0 && (
                          <div>
                            {component.props.map((prop, propIndex) => (
                              <div
                                key={propIndex}
                                className="mb-4 p-3 border border-whatsapp-secondaryGreen rounded-md bg-whatsapp-gray"
                              >
                                <div className="flex justify-between">
                                  <h4 className="font-medium text-whatsapp-primaryGreen">
                                    {prop.name}
                                  </h4>
                                  <span className="text-sm text-whatsapp-disabledGray">
                                    {prop.type}
                                  </span>
                                </div>
                                <p className="mt-1 text-sm">
                                  {prop.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                      {activeComponentTab === 'state' &&
                        component.state?.length > 0 && (
                          <div>
                            {component.state.map((stateItem, stateIndex) => (
                              <div
                                key={stateIndex}
                                className="mb-4 p-3 border border-whatsapp-secondaryGreen rounded-md bg-whatsapp-gray"
                              >
                                <div className="flex justify-between">
                                  <h4 className="font-medium text-whatsapp-primaryGreen">
                                    {stateItem.name}
                                  </h4>
                                  <span className="text-sm text-whatsapp-disabledGray">
                                    {stateItem.type}
                                  </span>
                                </div>
                                <p className="mt-1 text-sm">
                                  {stateItem.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                      {activeComponentTab === 'events' &&
                        component.eventHandlers?.length > 0 && (
                          <div>
                            {component.eventHandlers.map(
                              (event, eventIndex) => (
                                <div
                                  key={eventIndex}
                                  className="mb-4 p-3 border border-whatsapp-secondaryGreen rounded-md bg-whatsapp-gray"
                                >
                                  <h4 className="font-medium text-whatsapp-primaryGreen">
                                    {event.name}
                                  </h4>
                                  <p className="mt-1 text-sm">
                                    {event.description}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        )}

                      {activeComponentTab === 'renders' &&
                        component.renders?.length > 0 && (
                          <div>
                            <ul className="list-disc pl-5 space-y-1">
                              {component.renders.map((item, index) => (
                                <li key={index} className="text-white">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Classes Section - Only show if there are classes */}
          {fileSummary.classes?.length > 0 && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Classes
              </h2>
              {fileSummary.classes.map((classItem, index) => (
                <div
                  key={index}
                  className="mb-6 bg-whatsapp-secondaryGreen border border-whatsapp-secondaryGreen rounded-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-whatsapp-secondaryGreen">
                    <h3 className="text-lg font-semibold">{classItem.name}</h3>
                    <p className="text-white/80 mt-1">
                      {classItem.description}
                    </p>
                  </div>
                  <div className="p-4">
                    <div className="flex border-b border-whatsapp-secondaryGreen">
                      <button
                        className={`px-4 py-2 ${
                          activeTab === 'properties'
                            ? 'bg-whatsapp-primaryGreen text-white'
                            : 'text-white'
                        }`}
                        onClick={() => setActiveTab('properties')}
                      >
                        Properties
                      </button>
                      <button
                        className={`px-4 py-2 ${
                          activeTab === 'methods'
                            ? 'bg-whatsapp-primaryGreen text-white'
                            : 'text-white'
                        }`}
                        onClick={() => setActiveTab('methods')}
                      >
                        Methods
                      </button>
                    </div>

                    <div className="mt-4">
                      {activeTab === 'properties' && (
                        <div>
                          {classItem.properties?.map((prop, propIndex) => (
                            <div
                              key={propIndex}
                              className="mb-4 p-3 border border-whatsapp-secondaryGreen rounded-md bg-whatsapp-gray"
                            >
                              <div className="flex justify-between">
                                <h4 className="font-medium text-whatsapp-primaryGreen">
                                  {prop.name}
                                </h4>
                                <span className="text-sm text-whatsapp-disabledGray">
                                  {prop.type}
                                </span>
                              </div>
                              <p className="mt-1 text-sm">{prop.description}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === 'methods' && (
                        <div>
                          {classItem.methods?.map((method, methodIndex) => (
                            <div
                              key={methodIndex}
                              className="mb-4 p-3 border border-whatsapp-secondaryGreen rounded-md bg-whatsapp-gray"
                            >
                              <h4 className="font-medium text-whatsapp-primaryGreen">
                                {method.name}
                              </h4>
                              <p className="mt-1 text-sm">
                                {method.description}
                              </p>
                              <div className="mt-2">
                                <h5 className="text-sm font-medium text-whatsapp-disabledGray">
                                  Parameters:
                                </h5>
                                {method.parameters?.length > 0 ? (
                                  <ul className="mt-1 space-y-1">
                                    {method.parameters.map(
                                      (param, paramIndex) => (
                                        <li
                                          key={paramIndex}
                                          className="text-sm"
                                        >
                                          <span className="text-whatsapp-primaryGreen">
                                            {param.name}
                                          </span>
                                          <span className="text-whatsapp-disabledGray">
                                            {' '}
                                            ({param.type})
                                          </span>
                                          : {param.description}
                                        </li>
                                      )
                                    )}
                                  </ul>
                                ) : (
                                  <p className="text-sm">None</p>
                                )}
                              </div>
                              <div className="mt-2">
                                <h5 className="text-sm font-medium text-whatsapp-disabledGray">
                                  Returns:
                                </h5>
                                <p className="text-sm">{method.returnType}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Functions Section - Only show if there are functions */}
          {fileSummary.functions?.length > 0 && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
                Functions
              </h2>
              {fileSummary.functions.map((func, index) => (
                <div
                  key={index}
                  className="mb-6 bg-whatsapp-secondaryGreen border border-whatsapp-secondaryGreen rounded-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-whatsapp-secondaryGreen">
                    <h3 className="text-lg font-semibold">{func.name}</h3>
                    <p className="text-white/80 mt-1">{func.description}</p>
                  </div>
                  <div className="p-4">
                    <div className="mt-2">
                      <h5 className="text-sm font-medium text-whatsapp-disabledGray">
                        Parameters:
                      </h5>
                      {func.parameters?.length > 0 ? (
                        <ul className="mt-1 space-y-1">
                          {func.parameters.map((param, paramIndex) => (
                            <li key={paramIndex} className="text-sm">
                              <span className="text-whatsapp-primaryGreen">
                                {param.name}
                              </span>
                              <span className="text-whatsapp-disabledGray">
                                {' '}
                                ({param.type})
                              </span>
                              : {param.description}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm">None</p>
                      )}
                    </div>
                    <div className="mt-4">
                      <h5 className="text-sm font-medium text-whatsapp-disabledGray">
                        Returns:
                      </h5>
                      <p className="text-sm">{func.returnType}</p>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      ) : (
        <NoDocumentationFound />
      )}
    </>
  );
}

function NoDocumentationFound({ fileName }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-white">
      <div className="bg-whatsapp-secondaryGreen rounded-lg p-8 max-w-md w-full text-center shadow-lg">
        <FileX className="h-16 w-16 mx-auto mb-4 text-whatsapp-disabledGray" />

        <h2 className="text-2xl font-bold mb-4 text-whatsapp-primaryGreen">
          No Documentation Found
        </h2>

        <p className="text-lg mb-6">
          {fileName
            ? `No documentation is available for "${fileName}".`
            : 'No documentation found for this file.'}
        </p>

        <div className="p-4 bg-whatsapp-gray rounded-md text-whatsapp-disabledGray text-sm">
          <p>This file doesn't contain traceable code elements.</p>
          <p className="mt-2">Try selecting another file.</p>
        </div>
      </div>
    </div>
  );
}

export default DocumentationLayout;
