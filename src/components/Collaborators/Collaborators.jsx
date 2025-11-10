import { motion } from 'framer-motion';
import { Building2, RefreshCw, UserPlus, Users, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ReactModal from 'react-modal';
import { Error, Success } from '../../config/helpers/toast-helper';
import { InviteUserToOrganization } from '../../service/organization';
import { listTeamsByOrganization } from '../../service/team';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';
import { NoRecordFound } from '../NotFound/NotFound';
import { Select } from '../Select/Select';
import Table from '../Table/Table';

const Collaborators = ({ title = 'Project Collaborators' }) => {
  const { organizationId, invitations, getOrganizationInvitations } =
    useOrganizationStore();
  const { account } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviteTeamId, setInviteTeamId] = useState('');
  const [inviteOrganizationRoleId, setInviteOrganizationRoleId] = useState('');
  const [hasRepoAccess, setHasRepoAccess] = useState(false);
  const [teams, setTeams] = useState([]);
  const [organizationRoles, setOrganizationRoles] = useState([]);
  const [hasTeamsAndHierarchy, setHasTeamsAndHierarchy] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchOrganizations();
    fetchTeamsAndRoles();
  }, [organizationId]);

  const fetchTeamsAndRoles = async () => {
    if (!organizationId) return;
    try {
      const data = await listTeamsByOrganization(organizationId);
      const teamsArray = Array.isArray(data) ? data : data?.teams || [];
      const roles = data?.organizationRoles || [];

      setTeams(teamsArray);
      setOrganizationRoles(roles);
      setHasTeamsAndHierarchy(teamsArray.length > 0 && roles.length > 0);
    } catch (error) {
      console.error('Error fetching teams/roles:', error);
    }
  };

  async function fetchOrganizations() {
    try {
      setIsLoading(true);
      if (!organizationId) return;
      await getOrganizationInvitations(organizationId);
    } catch (error) {
      console.error('Error fetching organization invitations:', error);
    } finally {
      setIsLoading(false);
    }
  }

  // Get status badge styling
  const getStatusBadge = (status) => {
    if (!status)
      return {
        bgColor: 'bg-gray-800/40',
        textColor: 'text-gray-400',
        borderColor: 'border-gray-700/30',
      };

    switch (status.toLowerCase()) {
      case 'accepted':
        return {
          bgColor: 'bg-emerald-900/20',
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-700/30',
        };
      case 'pending':
        return {
          bgColor: 'bg-amber-900/20',
          textColor: 'text-amber-400',
          borderColor: 'border-amber-700/30',
        };
      case 'rejected':
        return {
          bgColor: 'bg-red-900/20',
          textColor: 'text-red-400',
          borderColor: 'border-red-700/30',
        };
      default:
        return {
          bgColor: 'bg-gray-800/40',
          textColor: 'text-gray-400',
          borderColor: 'border-gray-700/30',
        };
    }
  };

  const handleInviteCollaborator = async () => {
    if (!inviteEmail || !inviteName || !organizationId || !account?.id) {
      return Error('Email, name, and organization are required');
    }

    // If hasRepoAccess is true, set role to MANAGER, else MEMBER
    const finalRole = hasRepoAccess ? 'MANAGER' : 'MEMBER';

    try {
      setIsSubmitting(true);
      const payload = {
        organizationId,
        users: [
          {
            email: inviteEmail,
            name: inviteName,
            role: finalRole,
            ...(hasTeamsAndHierarchy &&
              inviteTeamId && { teamId: inviteTeamId }),
            ...(hasTeamsAndHierarchy &&
              inviteOrganizationRoleId && {
                organizationRoleId: inviteOrganizationRoleId,
              }),
          },
        ],
      };

      await InviteUserToOrganization(payload);
      Success('Invitation sent successfully!');
      setIsInviteModalOpen(false);
      setInviteEmail('');
      setInviteName('');
      setInviteTeamId('');
      setInviteOrganizationRoleId('');
      setHasRepoAccess(false);
      setInviteRole('MEMBER'); // Reset for fallback case
      await fetchOrganizations();
    } catch (error) {
      Error(error?.response?.data?.message || 'Failed to send invitation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Collaborator',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/20 flex items-center justify-center">
            <span className="text-sm font-semibold text-whatsapp-primaryGreen">
              {row.original.name?.charAt(0) || 'A'}
            </span>
          </div>
          <div>
            <div className="font-medium text-white">
              {row.original.name || '-'}
            </div>
            <div className="text-xs text-gray-400">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: ({ row }) => (
        <div className="capitalize px-2.5 py-1.5 text-xs font-medium rounded-full bg-whatsapp-primaryGreen/10 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/20 inline-block">
          {(row.original.role && row.original.role.toLowerCase()) || '-'}
        </div>
      ),
    },
    {
      header: 'Team',
      accessorKey: 'team',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.team ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-full bg-blue-900/20 text-blue-400 border border-blue-700/30">
              <Building2 className="w-3 h-3" />
              {row.original.team.name}
            </div>
          ) : (
            <div className="text-gray-400 text-sm">-</div>
          )}
        </div>
      ),
    },
    {
      header: 'Team Role',
      accessorKey: 'organizationRole',
      cell: ({ row }) => (
        <div>
          {row.original.organizationRole ? (
            <div className="px-2.5 py-1.5 text-xs font-medium rounded-full bg-purple-900/20 text-purple-400 border border-purple-700/30 inline-block">
              {row.original.organizationRole.name} (Rank{' '}
              {row.original.organizationRole.rank})
            </div>
          ) : (
            <div className="text-gray-400 text-sm">-</div>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        if (!row.original.status) {
          return <div className="text-gray-400">-</div>;
        }

        const { bgColor, textColor, borderColor } = getStatusBadge(
          row.original.status
        );

        return (
          <div
            className={`capitalize px-2.5 py-1.5 text-xs font-medium rounded-full ${bgColor} ${textColor} border ${borderColor} inline-block`}
          >
            {row.original.status}
          </div>
        );
      },
    },
    {
      header: 'Joined',
      accessorKey: 'createdAt',
      cell: ({ row }) => {
        if (!row.original.createdAt) {
          return <div className="text-gray-400">-</div>;
        }

        try {
          const date = new Date(row.original.createdAt);
          return (
            <div className="text-gray-300 text-sm">
              {date.toLocaleDateString()}{' '}
              <span className="text-gray-500">
                {date.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          );
        } catch (error) {
          return <div className="text-gray-400">Invalid date</div>;
        }
      },
    },
  ];

  // Calculate pagination
  const invitationsList = invitations || [];
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = invitationsList.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(
    1,
    Math.ceil(invitationsList.length / itemsPerPage)
  );

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const darkTheme = {
    tableWrapper: '',
    tableStyle: 'min-w-full',
    headerStyle: '',
    bodyStyle: '',
    rowStyle: '',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-sm text-white',
  };

  return (
    <div className="w-full min-h-[calc(100vh-120px)] flex flex-col py-6">
      <div className="w-full max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-3"
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
              <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{title}</h1>
              <p className="text-gray-400 text-sm">
                Manage your team members and their roles
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="flex items-center gap-2"
          >
            <button
              onClick={fetchOrganizations}
              className="flex items-center gap-2 px-3 py-2 bg-whatsapp-gray/30 hover:bg-whatsapp-gray/50 rounded-md text-gray-300 text-sm transition-colors"
            >
              <RefreshCw
                size={14}
                className={isLoading ? 'animate-spin' : ''}
              />
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 hover:from-whatsapp-primaryGreen/90 hover:to-emerald-600/90 rounded-md text-white text-sm font-medium transition-all shadow-lg hover:shadow-xl"
            >
              <UserPlus size={16} />
              Invite Collaborator
            </button>
          </motion.div>
        </div>

        {/* Table Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full"
        >
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
            <h2 className="text-lg font-semibold text-white">
              All Collaborators
            </h2>
          </div>

          {invitationsList && invitationsList.length > 0 ? (
            <div className="w-full">
              <Table
                columns={columns}
                data={currentItems}
                theme={darkTheme}
                footer={true}
                totalPages={totalPages}
                currentPage={currentPage}
                handleNextPage={handleNextPage}
                handlePreviousPage={handlePreviousPage}
                searchable={false}
              />

              <div className="text-gray-400 text-sm mt-4">
                Showing {currentItems.length} of {invitationsList.length}{' '}
                collaborators
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <NoRecordFound
                title={isLoading ? 'Loading...' : 'No Collaborators Found'}
              />
            </div>
          )}
        </motion.div>
      </div>

      {/* Invite Collaborator Modal */}
      <ReactModal
        isOpen={isInviteModalOpen}
        onRequestClose={() => setIsInviteModalOpen(false)}
        className="fixed inset-0 flex items-center justify-center z-[9999]"
        overlayClassName="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9998]"
        contentLabel="Invite Collaborator"
      >
        <div className="bg-whatsapp-gray rounded-xl shadow-2xl border border-gray-700 w-full max-w-md mx-4">
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                <UserPlus className="w-5 h-5 text-whatsapp-primaryGreen" />
              </div>
              <h2 className="text-xl font-bold text-white">
                Invite Collaborator
              </h2>
            </div>
            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Name *
              </label>
              <input
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Enter full name"
                className="w-full bg-whatsapp-gray border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full bg-whatsapp-gray border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
              />
            </div>

            {hasTeamsAndHierarchy && organizationRoles.length > 0 ? (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Organization Role *
                </label>
                <Select
                  placeholder="Select Organization Role"
                  defaultOptions={organizationRoles
                    .sort((a, b) => a.rank - b.rank)
                    .map((r) => ({
                      label: `${r.name} (Rank ${r.rank})`,
                      value: r.id,
                    }))}
                  loadOptions={(input, cb) => {
                    const opts = organizationRoles
                      .sort((a, b) => a.rank - b.rank)
                      .map((r) => ({
                        label: `${r.name} (Rank ${r.rank})`,
                        value: r.id,
                      }))
                      .filter((o) =>
                        o.label
                          .toLowerCase()
                          .includes((input || '').toLowerCase())
                      );
                    cb(opts);
                  }}
                  onChange={(opt) =>
                    setInviteOrganizationRoleId(opt?.value || '')
                  }
                  value={
                    inviteOrganizationRoleId
                      ? organizationRoles.find(
                          (r) => r.id === inviteOrganizationRoleId
                        )
                        ? {
                            label: `${
                              organizationRoles.find(
                                (r) => r.id === inviteOrganizationRoleId
                              ).name
                            } (Rank ${
                              organizationRoles.find(
                                (r) => r.id === inviteOrganizationRoleId
                              ).rank
                            })`,
                            value: inviteOrganizationRoleId,
                          }
                        : null
                      : null
                  }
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
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Organization Role *
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full bg-whatsapp-gray border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
                >
                  <option value="MEMBER">Member</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Repository Add/Delete Access *
              </label>
              <div className="flex items-center gap-3 p-3 bg-whatsapp-gray/30 rounded-lg border border-gray-700">
                <label className="flex items-center gap-2 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={hasRepoAccess}
                    onChange={(e) => setHasRepoAccess(e.target.checked)}
                    className="w-4 h-4 rounded bg-whatsapp-gray border-gray-600 text-whatsapp-primaryGreen focus:ring-whatsapp-primaryGreen focus:ring-2"
                  />
                  <span className="text-sm text-white">
                    Yes, allow adding/removing repositories
                  </span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1.5">
                {hasRepoAccess
                  ? 'Will be assigned MANAGER role'
                  : 'Will be assigned MEMBER role'}
              </p>
            </div>

            {hasTeamsAndHierarchy && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Team (Optional)
                  </label>
                  <Select
                    placeholder="Select Team"
                    defaultOptions={teams.map((t) => ({
                      label: t.name,
                      value: t.id,
                    }))}
                    loadOptions={(input, cb) => {
                      const opts = teams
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
                    onChange={(opt) => setInviteTeamId(opt?.value || '')}
                    value={
                      inviteTeamId
                        ? teams.find((t) => t.id === inviteTeamId)
                          ? {
                              label: teams.find((t) => t.id === inviteTeamId)
                                .name,
                              value: inviteTeamId,
                            }
                          : null
                        : null
                    }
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
              </>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleInviteCollaborator}
                disabled={!inviteEmail || !inviteName || isSubmitting}
                className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${
                  inviteEmail && inviteName && !isSubmitting
                    ? 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white hover:shadow-lg hover:shadow-whatsapp-primaryGreen/30'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </div>
        </div>
      </ReactModal>
    </div>
  );
};

Collaborators.propTypes = {};

export { Collaborators };
