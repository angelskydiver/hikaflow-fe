'use client';

import { Copy, FileCode, X } from 'lucide-react';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { useModalStore } from '../../store/modal';

// Set the app element for accessibility
if (typeof window !== 'undefined') {
  ReactModal.setAppElement('#root');
}

const customStyles = {
  content: {
    top: 'auto',
    left: '50%',
    right: 'auto',
    bottom: '50%',
    transform: 'translate(-50%, 50%)',
    background: '#222E35',
    border: 'none',
    width: '850px',
    maxWidth: '1260px',
    borderRadius: '10px',
  },
  overlay: {
    background: 'rgba(0,0,0,0.2)',
  },
};

const customMobileStyles = {
  content: {
    top: '10%',
    left: '62px',
    right: 'auto',
    bottom: 'auto',
    background: '#191427',
    border: 'none',
    width: 'calc(100% - 62px)',
    height: '90%',
    maxWidth: '1260px',
    borderRadius: '10px',
  },
  overlay: {
    background: 'rgba(0,0,0,0.2)',
  },
};

const DuplicateCodeReference = ({ isOpen, onRequestClose }) => {
  const [copied, setCopied] = useState(false);
  const [screenWidth, setScreenWidth] = useState(0);
  let { duplicateCode: data } = useModalStore();

  // Sample data
  //   const data = {
  //     id: 'efc2d94c-b4e0-40b1-9db8-c7102ce77911',
  //     repositoryId: '89d1c029-1349-41e6-8ed7-f793ea1fafe1',
  //     file: 'src/components/day/Day.jsx',
  //     content:
  //       "const formattedMonthAndYear = useMemo(() => \n    day(new Date(day().year(), currentMonth)).format('MMMM YYYY'), \n    [currentMonth]\n);",
  //     line: 7,
  //     duplicateOf: [
  //       {
  //         file: 'src/components/Sidebar/Sidebar.jsx',
  //         line: 10,
  //       },
  //       {
  //         file: 'src/components/Calendar/MonthView.jsx',
  //         line: 15,
  //       },
  //       {
  //         file: 'src/utils/formatters.js',
  //         line: 23,
  //       },
  //     ],
  //     prId: '78',
  //     type: 'DUPLICATE',
  //     createdAt: '2025-03-12T19:25:13.385Z',
  //     updatedAt: '2025-03-12T19:25:13.385Z',
  //   };

  function getScreenWidth() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  useEffect(() => {
    // Set initial screen width
    setScreenWidth(getScreenWidth());

    // Update screen width on resize
    const handleResize = () => {
      setScreenWidth(getScreenWidth());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!isOpen || !data) return null;

  const { file, content, line, duplicateOf, type } = data;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatFilePath = (path) => {
    const parts = path.split('/');
    if (parts.length <= 2) return path;

    return (
      <span className="flex items-center">
        <span className="text-whatsapp-disabledGray">
          .../{parts[parts.length - 3]}/
        </span>
        <span className="text-whatsapp-disabledGray">
          {parts[parts.length - 2]}/
        </span>
        <span className="font-medium">{parts[parts.length - 1]}</span>
      </span>
    );
  };

  const getScreenStyle = () => {
    if (screenWidth > 768) {
      return customStyles;
    } else {
      return customMobileStyles;
    }
  };

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="Duplicate Code Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <div className="w-full max-h-[90vh] overflow-hidden rounded-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-whatsapp-secondaryGreen">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/10">
              <FileCode className="w-5 h-5 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Duplicate Code</h2>
              <p className="text-sm text-whatsapp-disabledGray">
                Found in {duplicateOf.length} location
                {duplicateOf.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onRequestClose}
            className="p-2 rounded-full hover:bg-whatsapp-secondaryGreen transition-colors"
          >
            <X className="w-5 h-5 text-whatsapp-disabledGray" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-70px)]">
          {/* Original code section */}
          <div className="p-6 border-b border-whatsapp-secondaryGreen">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg font-medium text-white">
                  Original Code
                </span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-whatsapp-secondaryGreen text-whatsapp-disabledGray">
                  Line {line}
                </span>
              </div>
              {/* <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(content)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md bg-whatsapp-secondaryGreen hover:bg-opacity-80 transition-colors"
                >
                  {copied ? 'Copied!' : 'Copy'}
                  <Copy className="w-4 h-4 text-whatsapp-disabledGray" />
                </button>
              </div> */}
            </div>

            <div className="flex items-center gap-2 mb-3 text-sm">
              <span className="text-whatsapp-disabledGray">File:</span>
              <span className="font-medium text-white">{file}</span>
            </div>

            {/* Code block */}
            <div className="relative group">
              <pre className="p-4 rounded-lg bg-whatsapp-inputField overflow-x-auto">
                <code className="text-white font-mono text-sm">{content}</code>
              </pre>
              <button
                onClick={() => copyToClipboard(content)}
                className="absolute top-2 right-2 p-1.5 rounded-md bg-whatsapp-secondaryGreen opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Copy className="w-4 h-4 text-whatsapp-disabledGray" />
              </button>
            </div>
          </div>

          {/* Duplicates table */}
          <div className="p-6">
            <h3 className="mb-4 text-lg font-medium text-white">
              Duplicate Locations
            </h3>

            <div className="overflow-hidden rounded-lg border border-whatsapp-secondaryGreen">
              <table className="w-full">
                <thead className="bg-whatsapp-secondaryGreen">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-whatsapp-disabledGray uppercase tracking-wider">
                      File
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-whatsapp-disabledGray uppercase tracking-wider">
                      Line
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-whatsapp-secondaryGreen bg-whatsapp-inputField">
                  {duplicateOf.map((dup, index) => (
                    <tr
                      key={index}
                      className="hover:bg-whatsapp-secondaryGreen/30 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {formatFilePath(dup.file)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {dup.line}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer with metadata */}
          <div className="px-6 py-4 border-t border-whatsapp-secondaryGreen bg-whatsapp-inputField">
            <div className="flex items-center justify-between text-sm text-whatsapp-disabledGray">
              <div>
                Type:{' '}
                <span className="font-medium text-whatsapp-primaryGreen">
                  {type}
                </span>
              </div>
              <div>
                PR: <span className="font-medium text-white">#{data.prId}</span>
              </div>
              <div>
                Detected: {new Date(data.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ReactModal>
  );
};

DuplicateCodeReference.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { DuplicateCodeReference };
