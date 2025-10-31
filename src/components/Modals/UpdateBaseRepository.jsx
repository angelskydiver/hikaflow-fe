import { motion } from 'framer-motion';
import {
  Building2,
  GitBranch,
  GitPullRequest,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { useParams } from 'react-router-dom';
import { Error, Success } from '../../config/helpers/toast-helper';
import {
  linkTeamRepository,
  listTeamsByOrganization,
  listTeamsByRepository,
  unlinkTeamRepository,
} from '../../service/team';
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

const UpdateBaseRepository = ({ isOpen, onRequestClose }) => {
  let {
    gitHubRepositoryBranches,
    fetchGithubRepositoryBranches,
    updateRepository,
    selectedRepoInfo,
  } = useRepositoryStore();
  let { organizationId: storeOrganizationId } = useOrganizationStore();
  const { account } = useUserStore();
  // Use organizationId from selectedRepoInfo as fallback if store doesn't have it
  const organizationId =
    storeOrganizationId || selectedRepoInfo?.organizationId;

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentBranch, setCurrentBranch] = useState('');
  const [teams, setTeams] = useState([]);
  const [linkedTeams, setLinkedTeams] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  let { id } = useParams();

  useEffect(() => {
    if (selectedRepoInfo && isOpen) {
      setIsLoading(true);
      setCurrentBranch(selectedRepoInfo?.baseBranch || 'main');
      setSelectedBranch(null); // Reset selected branch when modal opens

      fetchGithubRepositoryBranches({
        owner: selectedRepoInfo?.owner,
        repo: selectedRepoInfo?.name,
        organizationId,
      }).finally(() => {
        setIsLoading(false);
      });

      // Always load teams when modal opens - use selectedRepoInfo.id if id from params is not available
      const repositoryId = id || selectedRepoInfo?.id;
      if (organizationId) {
        const loadTeams = async () => {
          try {
            setLoadingTeams(true);
            console.log(
              'Loading teams for organizationId:',
              organizationId,
              'repositoryId:',
              repositoryId
            );
            const [orgTeamsData, linkedTeamsData] = await Promise.all([
              listTeamsByOrganization(organizationId),
              repositoryId
                ? listTeamsByRepository(repositoryId)
                : Promise.resolve([]),
            ]);

            console.log(
              'Teams data received:',
              orgTeamsData,
              'Linked teams:',
              linkedTeamsData
            );

            const orgTeams = Array.isArray(orgTeamsData)
              ? orgTeamsData
              : orgTeamsData?.teams || [];
            setTeams(orgTeams);
            console.log('Set teams to:', orgTeams.length, orgTeams);

            const linked = Array.isArray(linkedTeamsData)
              ? linkedTeamsData
              : [];
            setLinkedTeams(linked);
            console.log('Set linked teams to:', linked.length, linked);
          } catch (error) {
            console.error('Failed to fetch teams:', error);
            console.error(
              'Error details:',
              error?.response?.data || error?.message
            );
            // On error, set empty arrays but don't hide the section
            setTeams([]);
            setLinkedTeams([]);
          } finally {
            setLoadingTeams(false);
          }
        };
        loadTeams();
      } else {
        // If no organizationId, teams can't be loaded
        console.warn('No organizationId available, cannot load teams');
        setTeams([]);
        setLinkedTeams([]);
        setLoadingTeams(false);
      }
    }
  }, [
    selectedRepoInfo,
    isOpen,
    organizationId,
    fetchGithubRepositoryBranches,
    id,
    selectedRepoInfo?.id,
  ]);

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

  // Helper functions
  const isTeamLinked = (teamId) => {
    return linkedTeams.some((t) => t.id === teamId);
  };

  const availableTeams = teams.filter((t) => !isTeamLinked(t.id));

  const handleSelectTeam = async (selectedOption) => {
    const repositoryId = id || selectedRepoInfo?.id;
    if (!selectedOption?.value || !account?.id || !repositoryId) {
      return;
    }

    const teamId = selectedOption.value;
    // Check if team is already linked
    if (isTeamLinked(teamId)) {
      Error('This team is already linked');
      return;
    }

    try {
      setLoadingTeams(true);
      await linkTeamRepository(teamId, {
        repositoryId: repositoryId,
        requestedByAccountId: account.id,
      });
      Success('Team linked successfully!');
      // Refresh linked teams
      const linked = await listTeamsByRepository(repositoryId);
      setLinkedTeams(Array.isArray(linked) ? linked : []);
    } catch (error) {
      Error(error?.response?.data?.message || 'Failed to link team');
    } finally {
      setLoadingTeams(false);
    }
  };

  const handleUnlinkTeam = async (teamId) => {
    const repositoryId = id || selectedRepoInfo?.id;
    if (!account?.id || !repositoryId) return;
    try {
      await unlinkTeamRepository(teamId, repositoryId, account.id);
      Success('Team unlinked successfully!');
      // Refresh linked teams
      const linked = await listTeamsByRepository(repositoryId);
      setLinkedTeams(Array.isArray(linked) ? linked : []);
    } catch (error) {
      Error(error?.message || 'Failed to unlink team');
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
      contentLabel="Edit Repository Modal"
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
            <h2 className="text-2xl text-white font-bold">Edit Repository</h2>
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

        <div className="flex gap-y-4 flex-col space-y-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm flex items-center gap-2">
              <GitPullRequest className="h-4 w-4 text-whatsapp-primaryGreen" />
              Base Branch
            </label>
            <Select
              placeholder={
                isLoading ? 'Loading branches...' : 'Select Base Branch'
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

          {/* Teams Section */}
          {organizationId && (
            <div className="space-y-3">
              <label className="text-gray-300 text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4 text-whatsapp-primaryGreen" />
                Teams (Optional)
              </label>

              {loadingTeams ? (
                <div className="text-sm text-gray-400">Loading teams...</div>
              ) : (
                <>
                  {/* Linked Teams - Show at top */}
                  {linkedTeams.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs text-gray-400">
                        Linked Teams ({linkedTeams.length}):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {linkedTeams.map((team) => (
                          <div
                            key={team.id}
                            className="flex items-center gap-2 bg-whatsapp-primaryGreen/20 px-3 py-2 rounded-lg border border-whatsapp-primaryGreen/30 hover:border-whatsapp-primaryGreen/50 transition-colors"
                          >
                            <Users className="w-3.5 h-3.5 text-whatsapp-primaryGreen" />
                            <span className="text-sm text-white font-medium">
                              {team.name}
                            </span>
                            <button
                              onClick={() => handleUnlinkTeam(team.id)}
                              className="ml-1 text-gray-400 hover:text-red-400 transition-colors p-0.5 hover:bg-red-500/10 rounded"
                              title="Remove team"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Add Team Dropdown - Single button approach */}
                  {availableTeams.length > 0 ? (
                    <div>
                      <Select
                        placeholder={
                          loadingTeams
                            ? 'Loading...'
                            : 'Select a team to link (optional)'
                        }
                        defaultOptions={availableTeams.map((t) => ({
                          label: t.name,
                          value: t.id,
                        }))}
                        loadOptions={(input, cb) => {
                          const opts = availableTeams
                            .map((t) => ({
                              label: t.name,
                              value: t.id,
                            }))
                            .filter((o) =>
                              o.label
                                .toLowerCase()
                                .includes((input || '').toLowerCase())
                            );
                          cb(opts);
                        }}
                        onChange={handleSelectTeam}
                        value={null} // Always reset after selection
                        isDisabled={loadingTeams}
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
                          placeholder: (provided) => ({
                            ...provided,
                            color: '#9CA3AF',
                          }),
                        }}
                      />
                      <p className="text-xs text-gray-500 mt-1.5">
                        Select a team from the dropdown to automatically link it
                      </p>
                    </div>
                  ) : teams.length > 0 ? (
                    <div className="text-sm text-gray-400 bg-whatsapp-secondaryGreen/30 p-3 rounded-md border border-gray-700">
                      All teams are already linked to this repository
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400 bg-whatsapp-secondaryGreen/30 p-3 rounded-md border border-gray-700">
                      {organizationId
                        ? 'No teams available in your organization. Create teams in Settings to link them here.'
                        : 'Teams feature requires an organization. Please join or create an organization first.'}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="pt-2">
          <Button
            text={isLoading ? 'Saving...' : 'Save Changes'}
            buttonClasses={`w-full py-3 text-white flex justify-center items-center rounded-md bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-700 hover:from-emerald-700 hover:to-whatsapp-primaryGreen transition-all duration-300 ${
              isLoading ||
              !selectedBranch ||
              (selectedRepoInfo &&
                selectedBranch &&
                selectedRepoInfo.baseBranch === selectedBranch.name)
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:shadow-lg'
            }`}
            disabled={
              isLoading ||
              !selectedBranch ||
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
