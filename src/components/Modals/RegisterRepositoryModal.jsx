import { motion } from 'framer-motion';
import { GitBranch, GitMerge, GitPullRequest, Github } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { GitProvider } from '../../config/constants/gitProviders';
import {
  linkTeamRepository,
  listTeamsByOrganization,
} from '../../service/team';
import { RefreshTaskProgress } from '../../service/user';
import { useOrganizationStore } from '../../store/organization';
import { useRepositoryStore } from '../../store/repository';
import { useUserStore } from '../../store/user';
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

const RegisterRepositoryModal = ({ isOpen, onRequestClose }) => {
  const { organizationId } = useOrganizationStore();
  const { account } = useUserStore();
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
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRepositories, setIsLoadingRepositories] = useState(false);
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const loadRepositories = async () => {
        setIsLoadingRepositories(true);
        try {
          await fetchGithubRepositories({ organizationId });
        } finally {
          setIsLoadingRepositories(false);
        }
      };
      if (githubRepositories.length === 0) {
        loadRepositories();
      }

      // Always refetch teams every time modal opens
      (async () => {
        try {
          const t = await listTeamsByOrganization(organizationId);
          // Handle response - can be object { teams, organizationRoles } or array (legacy)
          const teamsArray = Array.isArray(t) ? t : t?.teams || [];
          setTeams(teamsArray.map((tm) => ({ label: tm.name, value: tm.id })));
        } catch (error) {
          console.error('Failed to load teams:', error);
          setTeams([]);
        }
      })();
    } else {
      // Reset state when modal closes
      setSelectedTeam(null);
    }
  }, [
    isOpen,
    organizationId,
    fetchGithubRepositories,
    githubRepositories.length,
  ]);

  const filterRepositories = (inputValue = '') => {
    if (!inputValue.length) {
      return githubRepositories;
    }
    return githubRepositories.filter((data) =>
      data.label.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const loadOptions = (inputValue, callback) => {
    callback(filterRepositories(inputValue));
  };

  const selectRepository = async (selectedRepo) => {
    setSelectedRepository(selectedRepo);
    setIsLoading(true);

    try {
      await fetchGithubRepositoryBranches({
        owner: selectedRepo.owner,
        repo: selectedRepo.name,
        organizationId,
      });
    } finally {
      setIsLoading(false);
    }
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
    callback(filterBranches(inputValue));
  };

  const selectBranch = async (selectedRepo) => {
    setSelectedBranch(selectedRepo);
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
    callback(filterOrganizations(inputValue));
  };

  const selectOrganization = async (selectedRepo) => {
    setSelectedOrganization(selectedRepo);
  };

  const filterTeams = (inputValue = '') => {
    if (!inputValue.length) return teams;
    return teams.filter((d) =>
      d.label.toLowerCase().includes(inputValue.toLowerCase())
    );
  };
  const loadTeamOptions = (inputValue, callback) =>
    callback(filterTeams(inputValue));
  const selectTeam = async (option) => setSelectedTeam(option);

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
      setIsLoading(true);

      let payload = {
        provider: GitProvider.GITHUB,
        repositoryId: selectedRepository.repositoryId,
        organizationId: selectedOrganization.value,
        name: selectedRepository.name,
        private: selectedRepository.private,
        description: selectedRepository.description || '',
        language: selectedRepository.language,
        baseBranch: selectedBranch.value,
        owner: selectedRepository.owner,
      };

      const newRepo = await registerRepository(payload);
      // Optionally link team access - use the newly created repository ID
      if (selectedTeam?.value && account?.id && newRepo) {
        // The backend returns the repository object with 'id' field
        const repositoryId = newRepo.id || newRepo.repositoryId;
        if (repositoryId) {
          try {
            await linkTeamRepository(selectedTeam.value, {
              repositoryId: repositoryId,
              requestedByAccountId: account.id,
            });
          } catch (teamError) {
            console.error('Failed to link team:', teamError);
            // Don't fail the whole operation if team linking fails
          }
        }
      }
      await accountRepositories();

      // Dispatch event to notify components about repository addition
      window.dispatchEvent(
        new CustomEvent('repositoryAdded', {
          detail: { repositoryName: selectedRepository.name },
        })
      );

      // Refresh task progress after successful repository connection
      try {
        await RefreshTaskProgress();
        console.log('Task progress updated after repository connection');
      } catch (taskError) {
        console.error('Failed to update task progress:', taskError);
        // Don't fail the whole operation if task progress update fails
      }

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
      contentLabel="Connect Repository Modal"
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
            <Github className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <h2 className="text-2xl text-white font-bold">Connect Repository</h2>
        </div>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm flex items-center gap-2">
            Team (optional)
          </label>
          <Select
            placeholder="Select Team (optional)"
            defaultOptions={filterTeams('')}
            loadOptions={loadTeamOptions}
            onChange={selectTeam}
            value={selectedTeam}
            customStyles={{
              control: (provided) => ({
                ...provided,
                backgroundColor: '#192229',
                borderColor: '#2D3748',
                boxShadow: 'none',
                '&:hover': { borderColor: '#00A884' },
              }),
            }}
          />
        </div>

        <div className="flex gap-y-4 flex-col">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm flex items-center gap-2">
              <GitPullRequest className="h-4 w-4 text-whatsapp-primaryGreen" />
              Repository
            </label>
            <Select
              placeholder={
                isLoadingRepositories
                  ? 'Loading repositories...'
                  : 'Select Repository'
              }
              defaultOptions={filterRepositories('')}
              loadOptions={loadOptions}
              onChange={selectRepository}
              value={selectedRepository}
              disabled={isLoadingRepositories}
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

          <div className="space-y-2">
            <label className="text-gray-300 text-sm flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-whatsapp-primaryGreen" />
              Base Branch
            </label>
            <Select
              placeholder={
                isLoading ? 'Loading branches...' : 'Select Base Branch'
              }
              disabled={!selectedRepository || isLoading}
              defaultOptions={filterBranches('')}
              loadOptions={loadBranchesOptions}
              onChange={selectBranch}
              value={selectedBranch}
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

          <div className="space-y-2">
            <label className="text-gray-300 text-sm flex items-center gap-2">
              <GitMerge className="h-4 w-4 text-whatsapp-primaryGreen" />
              Organization
            </label>
            <Select
              placeholder="Select Organization"
              defaultOptions={filterOrganizations('')}
              loadOptions={loadOrganizationOptions}
              onChange={selectOrganization}
              value={selectedOrganization}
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
            text={isLoading ? 'Connecting...' : 'Connect Repository'}
            buttonClasses={`w-full py-3 text-white flex justify-center items-center rounded-md bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-700 hover:from-emerald-700 hover:to-whatsapp-primaryGreen transition-all duration-300 ${
              !selectedBranch ||
              !selectedRepository ||
              !selectedOrganization ||
              isLoading
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:shadow-lg'
            }`}
            disabled={
              !selectedBranch ||
              !selectedRepository ||
              !selectedOrganization ||
              isLoading
            }
            onClick={handleRegisterRepository}
          />
        </div>
      </motion.div>
    </ReactModal>
  );
};

RegisterRepositoryModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export { RegisterRepositoryModal };
