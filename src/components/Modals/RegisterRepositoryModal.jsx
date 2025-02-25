import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { GitProvider } from '../../config/constants/gitProviders';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import Button from '../Button/Button';
import { Select } from '../Select/Select';

const customStyles = {
  content: {
    top: 'auto',
    left: '50%',
    right: 'auto',
    bottom: '50%',
    transform: 'translate(-50%, 50%)',
    background: '#222E35',
    border: 'none',
    width: '525px',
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
    // transform: "translate(-50%, -80%)",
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

const RegisterRepositoryModal = ({ isOpen, onRequestClose }) => {
  const { organizationId } = useOrganizationStore();
  let {
    repositoriesMapping,
    gitHubRepositoryBranches,
    githubRepositories,
    fetchGithubRepositoryBranches,
    fetchGithubRepositories,
    registerRepository,
    accountRepositories,
  } = useRepositoryStore();

  const [selectedRepository, setSelectedRepository] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedOrganization, setSelectedOrganization] = useState(null);

  useEffect(() => {
    fetchGithubRepositories({ organizationId });
  }, [isOpen]);

  const filterRepositories = (inputValue = '') => {
    if (!inputValue.length) {
      return githubRepositories;
    }
    return githubRepositories.filter((data) =>
      data.label.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const loadOptions = (inputValue, callback) => {
    // setTimeout(() => {
    // }, 1000);
    callback(filterRepositories(inputValue));
  };

  const selectRepository = async (selectedRepo) => {
    setSelectedRepository(() => selectedRepo);
    await fetchGithubRepositoryBranches({
      owner: selectedRepo.owner,
      repo: selectedRepo.name,
      organizationId,
    });
    // githubRepositories.find((data) => data.ame === selectedRepo.label)
  };

  const filterBranches = (inputValue = '') => {
    if (!inputValue.length) {
      return gitHubRepositoryBranches;
    }
    return gitHubRepositoryBranches.filter((data) =>
      data.label.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const loadBranchesOptions = (inputValue, callback) => {
    // setTimeout(() => {
    // }, 1000);
    callback(filterBranches(inputValue));
  };

  const selectBranch = async (selectedRepo) => {
    setSelectedBranch(() => selectedRepo);
    // githubRepositories.find((data) => data.ame === selectedRepo.label)
  };

  const filterOrganizations = (inputValue = '') => {
    if (!inputValue.length) {
      return repositoriesMapping?.filter((data) => data.isAdmin);
    }
    return repositoriesMapping
      ?.filter((data) => data.isAdmin)
      ?.filter((data) =>
        data.label.toLowerCase().includes(inputValue.toLowerCase())
      );
  };

  const loadOrganizationOptions = (inputValue, callback) => {
    // setTimeout(() => {
    // }, 1000);
    callback(filterOrganizations(inputValue));
  };

  const selectOrganization = async (selectedRepo) => {
    setSelectedOrganization(() => selectedRepo);
    // githubRepositories.find((data) => data.ame === selectedRepo.label)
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

  async function handleRegisterRepository() {
    try {
      let payload = {
        provider: GitProvider.GITHUB,
        repositoryId: selectedRepository.repositoryId,
        organizationId: selectedOrganization.value,
        name: selectedRepository.name,
        private: selectedRepository.private,
        description: selectedRepository.description || '',
        language: selectedRepository.language,
        owner: selectedRepository.owner,
      };

      await registerRepository(payload);

      await accountRepositories();
      onRequestClose();
    } catch (error) {
      console.log(error.message);
    }
  }

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      shouldCloseOnOverlayClick={true}
      style={getScreenStyle()}
      contentLabel="Example Modal"
      parentSelector={() => document.querySelector('#root')}
    >
      <div className="flex flex-col gap-y-4">
        <div className="text-[22px] text-white font-bold">
          Connect Your Repository
        </div>
        <div className="flex gap-y-2 flex-col">
          <Select
            placeholder="Select Repository"
            defaultOptions={filterRepositories('')}
            loadOptions={loadOptions}
            handleAttendees={selectRepository}
          />
          <Select
            placeholder="Select Base Branch"
            disabled={!selectedRepository}
            defaultOptions={filterBranches('')}
            loadOptions={loadBranchesOptions}
            handleAttendees={selectBranch}
          />

          <Select
            placeholder="Select Organization"
            defaultOptions={filterOrganizations('')}
            loadOptions={loadOrganizationOptions}
            handleAttendees={selectOrganization}
          />
        </div>
        <div className="">
          <Button
            text={'Connect Repository'}
            buttonClasses={`w-full py-2 text-white flex justify-center items-center`}
            disabled={
              !selectedBranch || !selectedRepository || !selectedOrganization
            }
            onClick={handleRegisterRepository}
          />
        </div>
      </div>
    </ReactModal>
  );
};

RegisterRepositoryModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { RegisterRepositoryModal };
