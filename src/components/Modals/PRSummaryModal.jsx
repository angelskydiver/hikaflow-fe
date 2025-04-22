import { Loader } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import ReactModal from 'react-modal';
import { useModalStore } from '../../store/modal';
import { useOrganizationStore } from '../../store/organization';

const customStyles = {
  content: {
    top: 'auto',
    left: '50%',
    right: 'auto',
    bottom: '50%',
    transform: 'translate(-50%, 50%)',
    background: '#222E35', // secondaryGreen
    border: 'none',
    width: '725px',
    maxWidth: '1260px',
    borderRadius: '10px',
    padding: '20px',
    color: '#ffffff', // white text
    fontFamily: 'Poppins, sans-serif',
    zIndex: 9999,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.2)',
    zIndex: 9998,
  },
};

const customMobileStyles = {
  content: {
    top: '10%',
    left: '10%',
    right: '10%',
    bottom: 'auto',
    background: '#191427', // black theme
    border: 'none',
    width: 'calc(100% - 20%)',
    height: 'auto',
    maxWidth: '1260px',
    borderRadius: '10px',
    padding: '20px',
    color: '#ffffff',
    fontFamily: 'Poppins, sans-serif',
    zIndex: 9999,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.2)',
    zIndex: 9998,
  },
};

const PrSummaryModal = ({ isOpen, onRequestClose }) => {
  let { prSummary } = useModalStore();
  const { createOrganization } = useOrganizationStore();
  const [organization, setOrganization] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  function getScreenWidth() {
    return (
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth
    );
  }

  let getScreenStyle = () => {
    if (getScreenWidth() > 768) {
      return customStyles;
    } else {
      return customMobileStyles;
    }
  };

  const LoadingSkeleton = () => (
    <div className="flex flex-col gap-y-4 animate-pulse">
      <div className="h-8 bg-whatsapp-gray/30 rounded-md w-3/4 mb-6"></div>

      <div className="space-y-3">
        <div className="h-4 bg-whatsapp-gray/30 rounded w-full"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-5/6"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-4/5"></div>
      </div>

      <div className="space-y-3 mt-6">
        <div className="h-4 bg-whatsapp-gray/30 rounded w-full"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-3/4"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-5/6"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-2/3"></div>
      </div>

      <div className="space-y-3 mt-6">
        <div className="h-4 bg-whatsapp-gray/30 rounded w-4/5"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-full"></div>
        <div className="h-4 bg-whatsapp-gray/30 rounded w-3/4"></div>
      </div>
    </div>
  );

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="PR Summary Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <div className="flex flex-col gap-y-4">
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <div className="max-h-[70vh] overflow-y-auto scroll-bar text-gray-200">
            <ReactMarkdown
              className="prose prose-invert text-white"
              children={prSummary}
            />
          </div>
        )}

        <button
          onClick={onRequestClose}
          style={{
            alignSelf: 'flex-end',
            background: '#00A884', // primaryGreen
            color: '#ffffff',
            borderRadius: '6px',
            padding: '10px 15px',
            fontWeight: 'bold',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader className="h-4 w-4 animate-spin" />
              <span>Loading...</span>
            </div>
          ) : (
            'Close'
          )}
        </button>
      </div>
    </ReactModal>
  );
};

PrSummaryModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
  //   summary: PropTypes.string.isRequired,
};

export { PrSummaryModal };
