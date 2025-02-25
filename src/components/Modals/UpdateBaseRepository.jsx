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

const UpdateBaseRepository = ({ isOpen, onRequestClose }) => {
  let {
    gitHubRepositoryBranches,
    githubRepositories,
    fetchGithubRepositoryBranches,
    fetchGithubRepositories,
    registerRepository,
    accountRepositories,
    updateRepository,
  } = useRepositoryStore();
  let { organizationId } = useOrganizationStore();

  let { selectedRepoInfo } = useRepositoryStore();

  const [selectedRepository, setSelectedRepository] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  let { id } = useParams();

  useEffect(() => {
    if (selectedRepoInfo && isOpen) {
      fetchGithubRepositoryBranches({
        owner: selectedRepoInfo?.owner,
        repo: selectedRepoInfo?.name,
        organizationId,
      });
    }
  }, [JSON.stringify(selectedRepoInfo), isOpen]);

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
        baseBranch: selectedBranch.name,
      };
      console.log('payload:: ', payload, selectedRepoInfo.id);
      await updateRepository(selectedRepoInfo.id, payload);
      //   await accountRepositories();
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
          Update Your Base Branch
        </div>
        <div className="flex gap-y-2 flex-col">
          <Select
            placeholder="Select Base Branch"
            defaultOptions={filterBranches('')}
            loadOptions={loadBranchesOptions}
            handleAttendees={selectBranch}
          />
        </div>
        <div className="">
          <Button
            text={'Connect Repository'}
            buttonClasses={`w-full py-2 text-white flex justify-center items-center`}
            disabled={
              !selectedBranch || selectedRepoInfo.name == selectedBranch.name
            }
            onClick={handleRegisterRepository}
          />
        </div>
      </div>
    </ReactModal>
  );
};

UpdateBaseRepository.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { UpdateBaseRepository };
