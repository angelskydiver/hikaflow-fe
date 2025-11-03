import { Loader, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  getOrganizationWeeklyReport,
  getTeamWeeklyReport,
} from '../../service/reports';
import { listTeamsByOrganization } from '../../service/team';
import { useOrganizationStore } from '../../store/organization';
import WeeklyReportCard from './WeeklyReportCard';

const TeamReportsSection = () => {
  const { organizationId } = useOrganizationStore();
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamReport, setTeamReport] = useState(null);
  const [organizationReport, setOrganizationReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (organizationId) {
      fetchTeams();
      fetchOrganizationReport();
    }
  }, [organizationId]);

  useEffect(() => {
    if (selectedTeam && organizationId) {
      fetchTeamReport(selectedTeam.id);
    }
  }, [selectedTeam, organizationId]);

  const fetchTeams = async () => {
    if (!organizationId) return;

    try {
      setLoadingTeams(true);
      const response = await listTeamsByOrganization(organizationId);
      const teamsData =
        response?.data?.teams || response?.data || response || [];
      setTeams(teamsData);

      // Auto-select first team if available
      if (teamsData.length > 0 && !selectedTeam) {
        setSelectedTeam(teamsData[0]);
      }
    } catch (err) {
      console.error('Error fetching teams:', err);
    } finally {
      setLoadingTeams(false);
    }
  };

  const fetchTeamReport = async (teamId) => {
    if (!teamId || !organizationId) return;

    try {
      setLoading(true);
      setError(null);

      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 15);

      const response = await getTeamWeeklyReport(teamId, {
        organizationId,
        startDate: lastWeek.toISOString(),
      });

      if (response && response.data) {
        setTeamReport(response.data);
      }
    } catch (err) {
      console.error('Error fetching team report:', err);
      setError('Failed to load team report');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizationReport = async () => {
    if (!organizationId) return;

    try {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 15);

      const response = await getOrganizationWeeklyReport(organizationId, {
        startDate: lastWeek.toISOString(),
      });

      if (response && response.data) {
        setOrganizationReport(response.data);
      }
    } catch (err) {
      console.error('Error fetching organization report:', err);
    }
  };

  if (!organizationId) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* TEMPORARILY COMMENTED OUT: Organization Report */}
      {/* {organizationReport && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
              <TrendingUp className="h-5 w-5 text-whatsapp-primaryGreen" />
            </div>
            <h2 className="text-xl font-semibold text-white">
              Organization Overview
            </h2>
          </div>
          <WeeklyReportCard
            report={organizationReport}
            reportType="ORGANIZATION"
          />
        </div>
      )} */}

      {/* Team Reports */}
      {teams.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-whatsapp-primaryGreen/20 p-2 rounded-lg">
                <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
              </div>
              <h2 className="text-xl font-semibold text-white">Team Reports</h2>
            </div>
            {loadingTeams ? (
              <Loader className="h-5 w-5 text-whatsapp-primaryGreen animate-spin" />
            ) : (
              <select
                value={selectedTeam?.id || ''}
                onChange={(e) => {
                  const team = teams.find((t) => t.id === e.target.value);
                  setSelectedTeam(team);
                }}
                className="bg-whatsapp-secondaryGreen/50 border border-whatsapp-gray/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-primaryGreen"
              >
                <option value="">Select a team</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 bg-whatsapp-gray rounded-lg border border-whatsapp-gray/20">
              <div className="text-center">
                <Loader className="h-8 w-8 text-whatsapp-primaryGreen animate-spin mx-auto mb-4" />
                <p className="text-gray-400">Loading team report...</p>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-6 text-center">
              <p className="text-red-400">{error}</p>
            </div>
          ) : teamReport ? (
            <WeeklyReportCard report={teamReport} reportType="TEAM" />
          ) : (
            <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20 text-center">
              <p className="text-gray-400">
                {selectedTeam
                  ? 'No report available for this team'
                  : 'Select a team to view its report'}
              </p>
            </div>
          )}
        </div>
      )}

      {!loadingTeams && teams.length === 0 && (
        <div className="bg-whatsapp-gray rounded-lg p-6 border border-whatsapp-gray/20 text-center">
          <p className="text-gray-400">
            No teams found. Create teams in Settings to view team reports.
          </p>
        </div>
      )}
    </div>
  );
};

export default TeamReportsSection;
