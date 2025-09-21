import { motion } from 'framer-motion';
import { GitBranch, GitPullRequest, RefreshCw } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { useParams } from 'react-router-dom';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import Button from '../Button/Button';
import { Select } from '../Select/Select';

const customStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: 'linear-gradient(to bottom right, #222E35, #1c262d)',
    border: 'none',
    width: '525px',
    maxWidth: '90vw',
    borderRadius: '10px',
    padding: '24px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
    zIndex: 9999,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 9998,
  },
};

const customMobileStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    transform: 'translate(-50%, -50%)',
    background: 'linear-gradient(to bottom right, #222E35, #1c262d)',
    border: 'none',
    width: 'calc(100% - 40px)',
    maxHeight: '90vh',
    maxWidth: '525px',
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
    zIndex: 9999,
  },
  overlay: {
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 9998,
  },
};

const UpdateBaseRepository = ({ isOpen, onRequestClose }) => {
  let {
    gitHubRepositoryBranches,
    fetchGithubRepositoryBranches,
    updateRepository,
    selectedRepoInfo,
  } = useRepositoryStore();
  let { organizationId } = useOrganizationStore();

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentBranch, setCurrentBranch] = useState('');

  let { id } = useParams();

  useEffect(() => {
    if (selectedRepoInfo && isOpen) {
      setIsLoading(true);
      setCurrentBranch(selectedRepoInfo?.baseBranch || 'main');

      fetchGithubRepositoryBranches({
        owner: selectedRepoInfo?.owner,
        repo: selectedRepoInfo?.name,
        organizationId,
      }).finally(() => {
        setIsLoading(false);
      });
    }
  }, [selectedRepoInfo, isOpen, organizationId, fetchGithubRepositoryBranches]);

  const filterBranches = (inputValue = '') => {
    if (!inputValue.length) {
      return gitHubRepositoryBranches;
    }
    return gitHubRepositoryBranches.filter((data) =>
      data.label.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const loadBranchesOptions = (inputValue, callback) => {
    callback(filterBranches(inputValue));
  };

  const selectBranch = (selectedRepo) => {
    setSelectedBranch(selectedRepo);
  };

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

  async function handleUpdateRepository() {
    try {
      setIsLoading(true);

      let payload = {
        baseBranch: selectedBranch.name,
      };

      await updateRepository(selectedRepoInfo.id, payload);
      onRequestClose();
    } catch (error) {
      console.log(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="Update Base Branch Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <motion.div
        className="flex flex-col gap-y-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
            <RefreshCw className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <div>
            <h2 className="text-2xl text-white font-bold">
              Update Base Branch
            </h2>
            {selectedRepoInfo && (
              <p className="text-gray-400 text-sm mt-1">
                Repository: {selectedRepoInfo.name}
              </p>
            )}
          </div>
        </div>

        {currentBranch && (
          <div className="bg-whatsapp-secondaryGreen/50 p-3 rounded-md border border-whatsapp-secondaryGreen">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-whatsapp-primaryGreen" />
              <span className="text-sm text-gray-300">Current branch:</span>
              <span className="text-sm text-white font-semibold bg-whatsapp-primaryGreen/20 px-2 py-0.5 rounded-md">
                {currentBranch}
              </span>
            </div>
          </div>
        )}

        <div className="flex gap-y-4 flex-col">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm flex items-center gap-2">
              <GitPullRequest className="h-4 w-4 text-whatsapp-primaryGreen" />
              New Base Branch
            </label>
            <Select
              placeholder={
                isLoading ? 'Loading branches...' : 'Select New Base Branch'
              }
              defaultOptions={filterBranches('')}
              loadOptions={loadBranchesOptions}
              onChange={selectBranch}
              value={selectedBranch}
              isDisabled={isLoading}
              customStyles={{
                control: (provided) => ({
                  ...provided,
                  backgroundColor: '#192229',
                  borderColor: '#2D3748',
                  boxShadow: 'none',
                  '&:hover': {
                    borderColor: '#00A884',
                  },
                }),
              }}
            />
          </div>
        </div>

        <div className="pt-2">
          <Button
            text={isLoading ? 'Updating...' : 'Update Base Branch'}
            buttonClasses={`w-full py-3 text-white flex justify-center items-center rounded-md bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-700 hover:from-emerald-700 hover:to-whatsapp-primaryGreen transition-all duration-300 ${
              !selectedBranch ||
              isLoading ||
              (selectedRepoInfo &&
                selectedBranch &&
                selectedRepoInfo.baseBranch === selectedBranch.name)
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:shadow-lg'
            }`}
            disabled={
              !selectedBranch ||
              isLoading ||
              (selectedRepoInfo &&
                selectedBranch &&
                selectedRepoInfo.baseBranch === selectedBranch.name)
            }
            onClick={handleUpdateRepository}
          />
        </div>
      </motion.div>
    </ReactModal>
  );
};

UpdateBaseRepository.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { UpdateBaseRepository };
