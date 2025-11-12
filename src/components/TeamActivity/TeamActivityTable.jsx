import {
  Activity,
  ArrowRight,
  CheckCircle2,
  GitMerge,
  MessageSquare,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTeamsActivitySummary } from '../../service/reports';
import { useOrganizationStore } from '../../store/organization';

const TeamActivityTable = () => {
  const { organizationId } = useOrganizationStore();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTeamsActivity = useCallback(async () => {
    if (!organizationId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await getTeamsActivitySummary(organizationId);
      const teamsData = response?.data || response || [];
      setTeams(teamsData);
    } catch (err) {
      console.error('Error fetching teams activity:', err);
      setError('Failed to load team activity');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    if (organizationId) {
      fetchTeamsActivity();
    }
  }, [fetchTeamsActivity, organizationId]);

  const getHealthColor = (health) => {
    switch (health) {
      case 'excellent':
        return 'text-green-400 bg-green-400/20';
      case 'good':
        return 'text-blue-400 bg-blue-400/20';
      case 'needs_attention':
        return 'text-yellow-400 bg-yellow-400/20';
      default:
        return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getHealthLabel = (health) => {
    switch (health) {
      case 'excellent':
        return 'Excellent';
      case 'good':
        return 'Good';
      case 'needs_attention':
        return 'Needs Attention';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whatsapp-primaryGreen mx-auto mb-4"></div>
            <p className="text-gray-400">Loading team activity...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-center">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">
            No teams found. Create teams in Settings to view activity.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/80 to-whatsapp-gray/90 rounded-xl p-6 border border-whatsapp-gray/30">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
            <Activity className="h-5 w-5 text-whatsapp-primaryGreen" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Team Activity</h2>
            <p className="text-sm text-gray-400 mt-1">
              Overview of all teams and their performance metrics
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-whatsapp-gray/30">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                Team Name
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                Members
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                Repositories
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                <div className="flex items-center justify-center gap-1">
                  <GitMerge className="h-4 w-4" />
                  Commits
                </div>
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                <div className="flex items-center justify-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  PRs Merged
                </div>
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                <div className="flex items-center justify-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  Issues Fixed
                </div>
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                Velocity
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                Health
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                Last Activity
              </th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr
                key={team.teamId}
                className="border-b border-whatsapp-gray/20 hover:bg-whatsapp-gray/20 transition-colors"
              >
                <td className="py-4 px-4">
                  <div className="font-medium text-white">{team.teamName}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-1 text-gray-300">
                    <Users className="h-4 w-4" />
                    {team.memberCount}
                  </div>
                </td>
                <td className="py-4 px-4 text-gray-300">
                  {team.repositoryCount}
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="text-white font-semibold">
                    {team.totalCommits}
                  </div>
                  <div className="text-xs text-gray-400">
                    {team.mergedCommits} merged
                  </div>
                </td>
                <td className="py-4 px-4 text-center text-white font-semibold">
                  {team.prsMerged}
                </td>
                <td className="py-4 px-4 text-center text-white font-semibold">
                  {team.issuesFixed}
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen font-semibold">
                    {team.velocity}
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getHealthColor(
                      team.health
                    )}`}
                  >
                    {getHealthLabel(team.health)}
                  </span>
                </td>
                <td className="py-4 px-4 text-center text-sm text-gray-400">
                  {formatDate(team.lastActivity)}
                </td>
                <td className="py-4 px-4 text-center">
                  <button
                    onClick={() =>
                      navigate(`/team-activity/${team.teamId}`, {
                        state: { teamName: team.teamName },
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen hover:bg-whatsapp-primaryGreen/30 transition-colors text-sm font-medium"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamActivityTable;
