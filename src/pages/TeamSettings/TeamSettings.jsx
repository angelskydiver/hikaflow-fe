import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Network,
  Settings as SettingsIcon,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Collaborators as CollaboratorComponent } from '../../components/Collaborators/Collaborators';
import HierarchyTree from '../../components/HierarchyTree/HierarchyTree';
import { Select } from '../../components/Select/Select';
import { Error, Success } from '../../config/helpers/toast-helper';
import { GetOrganizationMembers } from '../../service/organization';
import {
  addTeamMember,
  createTeam,
  defineOrganizationHierarchy,
  listTeamsByOrganization,
  removeTeamMember,
} from '../../service/team';
import { useOrganizationStore } from '../../store/organization';
import { useUserStore } from '../../store/user';

const Settings = () => {
  const { organizationId, role } = useOrganizationStore();
  const { account } = useUserStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Get active tab from query params, default to 'hierarchy'
  const activeTab = searchParams.get('tab') || 'hierarchy';

  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [organizationRoles, setOrganizationRoles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [inviteAccountId, setInviteAccountId] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState('');
  const [orgMembers, setOrgMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync activeTab with URL on mount
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (!tab) {
      setSearchParams({ tab: 'hierarchy' }, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!organizationId) return;
    (async () => {
      try {
        setLoading(true);
        const data = await listTeamsByOrganization(organizationId);

        // Handle response - can be object { teams, organizationRoles } or array (legacy)
        const teamsArray = Array.isArray(data) ? data : data?.teams || [];
        setTeams(teamsArray);

        const members = await GetOrganizationMembers(organizationId);
        setOrgMembers(members || []);

        // Get hierarchy from organization (shared across teams)
        if (data && !Array.isArray(data)) {
          if (teamsArray.length > 0) {
            setSelectedTeamId(teamsArray[0].id);
          }
          if (data.organizationRoles && data.organizationRoles.length > 0) {
            setOrganizationRoles(
              data.organizationRoles.map((r) => ({
                id: r.id,
                name: r.name,
                rank: r.rank,
                parentRoleId: r.parentRoleId || r.parent?.name || null,
                parent: r.parent,
              }))
            );
          }
        } else if (Array.isArray(data) && data.length > 0) {
          // Legacy: if response is array, set first team
          setSelectedTeamId(data[0].id);
        }
      } catch (error) {
        console.error('Error loading teams:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, [organizationId]);

  // My subordinates (commented out for now, can be enabled later)
  // const mySubordinatesByTeam = useMemo(() => {
  //   if (!account?.id) return [];
  //   return (teams || []).map((team) => {
  //     const me = (team.members || []).find((m) => m.accountId === account.id);
  //     if (!me || !me.organizationRole) return { team, subordinates: [] };
  //     const myRank = me.organizationRole.rank;
  //     const subs = (team.members || []).filter(
  //       (m) =>
  //         m.accountId !== account.id &&
  //         m.organizationRole &&
  //         m.organizationRole.rank > myRank
  //     );
  //     subs.sort((a, b) => a.organizationRole.rank - b.organizationRole.rank);
  //     return { team, subordinates: subs };
  //   });
  // }, [teams, account?.id]);

  const canManageRoles = role === 'ADMIN' || role === 'MANAGER';
  const hasHierarchy = organizationRoles.length > 0;

  const handleSaveHierarchy = async (roles) => {
    if (!organizationId || !account?.id) {
      Error('Missing organization or account');
      return;
    }
    try {
      setSaving(true);

      // Hierarchy is now organization-level, no need for team
      await defineOrganizationHierarchy(organizationId, {
        requestedByAccountId: account.id,
        roles,
      });
      setOrganizationRoles(roles);
      Success('Hierarchy saved successfully!');
      const data = await listTeamsByOrganization(organizationId);

      // Handle response - can be object { teams, organizationRoles } or array (legacy)
      const teamsArray = Array.isArray(data) ? data : data?.teams || [];
      setTeams(teamsArray);

      if (
        data &&
        !Array.isArray(data) &&
        data.organizationRoles &&
        data.organizationRoles.length > 0
      ) {
        setOrganizationRoles(
          data.organizationRoles.map((r) => ({
            id: r.id,
            name: r.name,
            rank: r.rank,
            parentRoleId: r.parentRoleId || r.parent?.name || null,
            parent: r.parent,
          }))
        );
      }
      // Don't auto-redirect, let user stay on current tab
    } catch (e) {
      const errorMessage =
        e?.response?.data?.message || e?.message || 'Failed to save hierarchy';
      Error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName || !account?.id || !organizationId)
      return Error('Team name required');
    try {
      await createTeam({
        organizationId,
        name: newTeamName,
        description: newTeamDesc,
        createdByAccountId: account.id,
      });
      setNewTeamName('');
      setNewTeamDesc('');
      const data = await listTeamsByOrganization(organizationId);

      // Handle response - can be object { teams, organizationRoles } or array (legacy)
      const teamsArray = Array.isArray(data) ? data : data?.teams || [];
      setTeams(teamsArray);

      if (teamsArray.length > 0 && !selectedTeamId) {
        setSelectedTeamId(teamsArray[teamsArray.length - 1].id);
      }
      Success('Team created successfully!');
    } catch (e) {
      Error(e?.response?.data?.message || 'Failed to create team');
    }
  };

  const handleInviteMember = async () => {
    const effectiveTeamId = selectedTeamId || teams?.[0]?.id || '';
    if (!effectiveTeamId || !inviteAccountId || !inviteRoleId || !account?.id)
      return Error('Team, member and role are required');
    try {
      await addTeamMember(effectiveTeamId, {
        accountId: inviteAccountId,
        organizationRoleId: inviteRoleId,
        inviterAccountId: account.id,
      });
      setInviteAccountId('');
      setInviteRoleId('');
      const data = await listTeamsByOrganization(organizationId);

      // Handle response - can be object { teams, organizationRoles } or array (legacy)
      const teamsArray = Array.isArray(data) ? data : data?.teams || [];
      setTeams(teamsArray);

      Success('Member assigned successfully!');
    } catch (e) {
      Error(e?.response?.data?.message || 'Failed to assign member');
    }
  };

  const handleRemoveMember = async (teamId, accountId) => {
    if (!account?.id) return Error('Account ID required');
    if (
      !window.confirm(
        'Are you sure you want to remove this member from the team?'
      )
    )
      return;
    try {
      await removeTeamMember(teamId, accountId, account.id);
      const data = await listTeamsByOrganization(organizationId);

      // Handle response - can be object { teams, organizationRoles } or array (legacy)
      const teamsArray = Array.isArray(data) ? data : data?.teams || [];
      setTeams(teamsArray);

      Success('Member removed successfully!');
    } catch (e) {
      Error(e?.response?.data?.message || 'Failed to remove member');
    }
  };

  if (!canManageRoles) {
    return (
      <div className="p-6 text-gray-200">
        <div className="bg-gradient-to-r from-red-900/20 to-orange-900/20 rounded-xl p-6 border border-red-700/50">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <div>
              <h3 className="font-semibold text-white mb-1">
                Access Restricted
              </h3>
              <p className="text-gray-300 text-sm">
                You need Admin or Manager role to access settings.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: 'hierarchy',
      label: 'Organizational Structure',
      icon: Network,
      required: true,
    },
    { id: 'teams', label: 'Teams', icon: Building2, required: false },
    { id: 'members', label: 'Team Members', icon: UserPlus, required: false },
    {
      id: 'collaborators',
      label: 'Collaborators',
      icon: UserCheck,
      required: false,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-whatsapp-gray">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 p-6 pb-4 border-b border-gray-700 bg-whatsapp-gray">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/20 border border-whatsapp-primaryGreen/30">
              <SettingsIcon className="h-7 w-7 text-whatsapp-primaryGreen" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-1">Settings</h1>
              <p className="text-gray-400">
                Manage your organization's structure, teams, and members
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-4 mt-6 flex-wrap">
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isCompleted =
                idx === 0 ? hasHierarchy : idx === 1 ? teams.length > 0 : false;
              const isActive = activeTab === tab.id;
              // Collaborators tab is always accessible, hierarchy tab requires hierarchy to exist, others require hierarchy
              const canAccess =
                tab.id === 'collaborators' || idx === 0 || hasHierarchy;

              return (
                <React.Fragment key={tab.id}>
                  <button
                    onClick={() => canAccess && setActiveTab(tab.id)}
                    disabled={!canAccess}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      isActive
                        ? 'bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen border-2 border-whatsapp-primaryGreen'
                        : canAccess
                        ? 'bg-whatsapp-gray/50 text-gray-300 hover:bg-whatsapp-gray/70 border-2 border-gray-700'
                        : 'bg-gray-800/50 text-gray-600 border-2 border-gray-800 cursor-not-allowed'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded ${
                        isActive ? 'bg-whatsapp-primaryGreen/20' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-sm">{tab.label}</span>
                    {isCompleted && (
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    )}
                    {tab.required && !hasHierarchy && (
                      <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded">
                        Required
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content - Scrollable Section */}
      <div className="flex-1 overflow-y-auto scroll-bar px-6 pb-6">
        {loading ? (
          <div className="py-6 space-y-6">
            {/* Loading Skeletons */}
            <div className="space-y-4 animate-pulse">
              <div className="h-20 bg-whatsapp-gray/30 rounded-xl"></div>
              <div className="h-96 bg-whatsapp-gray/30 rounded-xl"></div>
              <div className="h-32 bg-whatsapp-gray/30 rounded-xl"></div>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="py-6"
            >
              {activeTab === 'hierarchy' && (
                <div className="space-y-4">
                  {/* <div className="bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-4 border border-whatsapp-primaryGreen/20">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-whatsapp-primaryGreen flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-whatsapp-primaryGreen mb-1">
                        Organization-Wide Hierarchy
                      </h4>
                      <p className="text-sm text-gray-300">
                        The hierarchy you create here applies to all teams in
                        your organization. Create roles with parent-child
                        relationships to build a tree structure.
                      </p>
                    </div>
                  </div>
                </div> */}

                  {saving && (
                    <div className="bg-whatsapp-gray/30 rounded-xl p-4 border border-gray-700 text-center">
                      <p className="text-gray-300">Saving hierarchy...</p>
                    </div>
                  )}
                  <HierarchyTree
                    initialRoles={organizationRoles}
                    onSave={handleSaveHierarchy}
                  />
                </div>
              )}

              {activeTab === 'teams' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-6 border border-whatsapp-primaryGreen/20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                        <Building2 className="w-5 h-5 text-whatsapp-primaryGreen" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                          Create New Team
                        </h3>
                        <p className="text-sm text-gray-300">
                          Teams help organize members and projects within your
                          organization
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Team Name <span className="text-red-400">*</span>
                        </label>
                        <input
                          className="w-full bg-whatsapp-gray/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
                          placeholder="e.g., Engineering, Product, Design"
                          value={newTeamName}
                          onChange={(e) => setNewTeamName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Description{' '}
                          <span className="text-gray-500">(Optional)</span>
                        </label>
                        <textarea
                          className="w-full bg-whatsapp-gray/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-whatsapp-primaryGreen transition-colors resize-none"
                          placeholder="Brief description of the team's purpose..."
                          rows={3}
                          value={newTeamDesc}
                          onChange={(e) => setNewTeamDesc(e.target.value)}
                        />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCreateTeam}
                        disabled={!newTeamName.trim()}
                        className={`w-full py-3 rounded-xl font-semibold transition-all shadow-lg ${
                          newTeamName.trim()
                            ? 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white hover:shadow-xl hover:shadow-whatsapp-primaryGreen/30'
                            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Create Team
                      </motion.button>
                    </div>
                  </div>

                  {teams.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Your Teams ({teams.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {teams.map((team) => (
                          <motion.div
                            key={team.id}
                            whileHover={{ scale: 1.02 }}
                            className="bg-whatsapp-gray/30 rounded-xl p-5 border border-gray-700 hover:border-whatsapp-primaryGreen/50 transition-all"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-semibold text-white mb-1">
                                  {team.name}
                                </h4>
                                {team.description && (
                                  <p className="text-sm text-gray-400">
                                    {team.description}
                                  </p>
                                )}
                              </div>
                              <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                                <Building2 className="w-4 h-4 text-whatsapp-primaryGreen" />
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-gray-400" />
                                <span className="text-gray-300">
                                  {team.members?.length || 0} members
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-gray-400" />
                                <span className="text-gray-300">
                                  {organizationRoles?.length || 0} roles
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'members' && (
                <div className="space-y-6">
                  {teams.length === 0 ? (
                    <div className="bg-gradient-to-r from-amber-900/20 to-yellow-900/20 rounded-xl p-6 border border-amber-700/50 text-center max-w-xl mx-auto">
                      <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
                      <h3 className="font-semibold text-amber-300 mb-2">
                        No Teams Available
                      </h3>
                      <p className="text-sm text-amber-200/80 mb-4">
                        Create at least one team before assigning members.
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveTab('teams')}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-white font-semibold"
                      >
                        Create Team
                      </motion.button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left Column - Team Selection and Assignment */}
                      <div className="lg:col-span-2 space-y-6">
                        <div className="bg-whatsapp-gray/30 rounded-xl p-4 border border-gray-700">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Select Team
                          </label>
                          <select
                            className="w-full bg-whatsapp-gray border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
                            value={selectedTeamId}
                            onChange={(e) => setSelectedTeamId(e.target.value)}
                          >
                            {teams.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="bg-gradient-to-br from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-6 border border-whatsapp-primaryGreen/20">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                              <UserPlus className="w-5 h-5 text-whatsapp-primaryGreen" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                Assign Member
                              </h3>
                              <p className="text-sm text-gray-300">
                                Add organization members to this team with
                                specific roles
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Member
                              </label>
                              <Select
                                placeholder="Select Member"
                                defaultOptions={(orgMembers || []).map((m) => ({
                                  label:
                                    m.user?.firstName ||
                                    m.user?.email ||
                                    m.accountId,
                                  value: m.accountId,
                                }))}
                                loadOptions={(input, cb) => {
                                  const opts = (orgMembers || [])
                                    .map((m) => ({
                                      label:
                                        m.user?.firstName ||
                                        m.user?.email ||
                                        m.accountId,
                                      value: m.accountId,
                                    }))
                                    .filter((o) =>
                                      o.label
                                        .toLowerCase()
                                        .includes((input || '').toLowerCase())
                                    );
                                  cb(opts);
                                }}
                                value={
                                  inviteAccountId
                                    ? (orgMembers || [])
                                        .map((m) => ({
                                          label:
                                            m.user?.firstName ||
                                            m.user?.email ||
                                            m.accountId,
                                          value: m.accountId,
                                        }))
                                        .find(
                                          (o) => o.value === inviteAccountId
                                        ) || null
                                    : null
                                }
                                onChange={(opt) =>
                                  setInviteAccountId(opt?.value || '')
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Role
                              </label>
                              <Select
                                placeholder="Select Role"
                                defaultOptions={(organizationRoles || []).map(
                                  (r) => ({
                                    label: `${r.name} (rank ${r.rank})`,
                                    value: r.id,
                                  })
                                )}
                                loadOptions={(input, cb) => {
                                  const opts = (organizationRoles || [])
                                    .map((r) => ({
                                      label: `${r.name} (rank ${r.rank})`,
                                      value: r.id,
                                    }))
                                    .filter((o) =>
                                      o.label
                                        .toLowerCase()
                                        .includes((input || '').toLowerCase())
                                    );
                                  cb(opts);
                                }}
                                value={
                                  inviteRoleId
                                    ? (organizationRoles || [])
                                        .map((r) => ({
                                          label: `${r.name} (rank ${r.rank})`,
                                          value: r.id,
                                        }))
                                        .find(
                                          (o) => o.value === inviteRoleId
                                        ) || null
                                    : null
                                }
                                onChange={(opt) =>
                                  setInviteRoleId(opt?.value || '')
                                }
                              />
                            </div>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleInviteMember}
                            disabled={!inviteAccountId || !inviteRoleId}
                            className={`w-full py-3 rounded-xl font-semibold transition-all shadow-lg ${
                              inviteAccountId && inviteRoleId
                                ? 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white hover:shadow-xl hover:shadow-whatsapp-primaryGreen/30'
                                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            Assign Member
                          </motion.button>
                        </div>
                      </div>

                      {/* Right Column - Team Members List */}
                      <div className="lg:col-span-1">
                        <div className="bg-whatsapp-gray/30 rounded-xl p-4 border border-gray-700 sticky top-6 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-whatsapp-primaryGreen/20 scrollbar-track-whatsapp-gray/30">
                          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Team Members
                          </h3>
                          <div className="space-y-3 max-h-[600px] overflow-y-auto overflow-x-hidden scroll-bar">
                            {(() => {
                              const team = teams.find(
                                (t) =>
                                  t.id === (selectedTeamId || teams?.[0]?.id)
                              );
                              const members = team?.members || [];
                              if (members.length === 0) {
                                return (
                                  <div className="bg-whatsapp-gray/30 rounded-xl p-8 border border-gray-700 text-center">
                                    <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                                    <p className="text-gray-400">
                                      No members assigned yet
                                    </p>
                                  </div>
                                );
                              }
                              return members.map((m) => (
                                <motion.div
                                  key={m.id}
                                  className="bg-whatsapp-gray/30 rounded-xl p-4 border border-gray-700 flex items-center justify-between group hover:border-gray-600 transition-colors"
                                >
                                  <div className="flex items-center gap-3 flex-1">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-emerald-600/20 flex items-center justify-center">
                                      <span className="text-whatsapp-primaryGreen font-semibold">
                                        {(m.account?.user?.firstName ||
                                          m.accountId)[0].toUpperCase()}
                                      </span>
                                    </div>
                                    <div className="flex-1">
                                      <div className="font-medium text-white">
                                        {m.account?.user?.firstName ||
                                          m.account?.user?.email ||
                                          m.accountId}
                                      </div>
                                      <div className="text-sm text-gray-400">
                                        {m.organizationRole?.name} • Rank{' '}
                                        {m.organizationRole?.rank}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="px-3 py-1 rounded-lg bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen text-xs font-medium">
                                      Active
                                    </div>
                                    <button
                                      onClick={() =>
                                        handleRemoveMember(
                                          team?.id ||
                                            selectedTeamId ||
                                            teams?.[0]?.id,
                                          m.accountId
                                        )
                                      }
                                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all"
                                      title="Remove member"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                </motion.div>
                              ));
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'collaborators' && (
                <div className="space-y-6">
                  {/* Collaborators component without extra wrapper */}
                  <div className="bg-whatsapp-gray/30 rounded-xl border border-gray-700 overflow-hidden">
                    <CollaboratorComponent />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* My Subordinates */}
        {/* {mySubordinatesByTeam.some(
          ({ subordinates }) => subordinates.length > 0
        ) && (
          <div className="mt-8 bg-gradient-to-br from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-6 border border-whatsapp-primaryGreen/20 max-w-4xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
                <Users className="w-5 h-5 text-whatsapp-primaryGreen" />
              </div>
              <h3 className="text-xl font-bold text-white">My Subordinates</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mySubordinatesByTeam
                .filter(({ subordinates }) => subordinates.length > 0)
                .map(({ team, subordinates }) => (
                  <div
                    key={team.id}
                    className="bg-whatsapp-gray/30 rounded-xl p-4 border border-gray-700"
                  >
                    <div className="font-semibold text-white mb-3 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {team.name}
                    </div>
                    <div className="space-y-2">
                      {subordinates.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between p-2 bg-whatsapp-gray/50 rounded-lg"
                        >
                          <span className="text-sm text-gray-300">
                            {m.account?.user?.firstName ?? m.accountId}
                          </span>
                          <span className="text-xs text-gray-400 px-2 py-1 rounded bg-gray-700">
                            {m.organizationRole?.name} (rank {m.organizationRole?.rank})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default Settings;
