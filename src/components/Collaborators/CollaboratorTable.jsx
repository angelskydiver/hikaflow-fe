import { Eye, Users } from 'lucide-react';
import PropTypes from 'prop-types';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaboratorStore } from '../../store/collaborator';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

// Constants
const MAX_BADGES_DISPLAY = 3;
const COMPACT_DISPLAY_LIMIT = 5;

const getMetricColor = (value) => {
  if (value >= 90) {
    return {
      bgColor: 'bg-emerald-900/20',
      textColor: 'text-emerald-400',
      borderColor: 'border-emerald-700/30',
    };
  } else if (value >= 80) {
    return {
      bgColor: 'bg-blue-900/20',
      textColor: 'text-blue-400',
      borderColor: 'border-blue-700/30',
    };
  } else if (value >= 70) {
    return {
      bgColor: 'bg-amber-900/20',
      textColor: 'text-amber-400',
      borderColor: 'border-amber-700/30',
    };
  }
  return {
    bgColor: 'bg-gray-800/40',
    textColor: 'text-gray-400',
    borderColor: 'border-gray-700/30',
  };
};

const MetricDisplay = ({ value, percentile, label }) => {
  const { bgColor, textColor, borderColor } = getMetricColor(value);

  return (
    <div className="flex items-center gap-2">
      <div className={`px-3 py-2 rounded-lg border ${bgColor} ${borderColor}`}>
        <div className={`text-sm font-semibold ${textColor}`}>
          {typeof value === 'number' ? value.toFixed(1) : '0.0'}% {label}
        </div>
        {percentile != null && (
          <div className="text-xs text-gray-400">
            Percentile:{' '}
            {percentile.toFixed ? percentile.toFixed(0) : percentile}
          </div>
        )}
      </div>
    </div>
  );
};

const getColumns = (compact = false, navigate) =>
  [
    {
      header: 'Collaborator',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/20 flex items-center justify-center">
            <span className="text-sm font-semibold text-whatsapp-primaryGreen">
              {row.original.name?.charAt(0) || 'A'}
            </span>
          </div>
          <div>
            <div className="font-medium text-white">{row.original.name}</div>
            <div className="text-xs text-gray-400 flex items-center gap-2">
              <span>{row.original.email}</span>
              {row.original.githubUsername && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-whatsapp-primaryGreen">
                    @{row.original.githubUsername}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Performance',
      accessorKey: 'metrics.performanceGains.value',
      cell: ({ row }) => (
        <MetricDisplay
          value={row.original.metrics.performanceGains.value}
          percentile={row.original.metrics.performanceGains.percentile}
          label="Performance"
        />
      ),
    },
    {
      header: 'Code Quality',
      accessorKey: 'metrics.refactorQuality.value',
      cell: ({ row }) => (
        <MetricDisplay
          value={row.original.metrics.refactorQuality.value}
          percentile={row.original.metrics.refactorQuality.percentile}
          label="Quality"
        />
      ),
    },
    !compact && {
      header: 'Activity',
      accessorKey: 'activity',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="bg-whatsapp-gray/30 rounded-lg px-3 py-2">
            <div className="text-sm text-gray-300">
              {row.original.activity.totalPRs}
            </div>
            <div className="text-xs text-gray-400">Total PRs</div>
          </div>
          <div className="bg-whatsapp-gray/30 rounded-lg px-3 py-2">
            <div className="text-sm text-gray-300">
              {row.original.activity.avgPRsPerMonth.toFixed(1)}
            </div>
            <div className="text-xs text-gray-400">PRs/Month</div>
          </div>
        </div>
      ),
    },
    !compact && {
      header: 'Badges',
      accessorKey: 'badges',
      cell: ({ row }) => {
        return (
          <div className="flex flex-wrap gap-1.5 max-w-[200px]">
            {(row?.original?.badges || [])
              .slice(0, MAX_BADGES_DISPLAY)
              .map((badge, index) => (
                <div key={index} className="group relative">
                  <span className="px-2 py-1 text-xs rounded-full bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/30 cursor-help">
                    {badge.name}
                  </span>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-whatsapp-dark rounded-lg border border-whatsapp-gray/20 text-xs text-gray-300 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    {badge.description}
                  </div>
                </div>
              ))}
            {row.original.badges.length > MAX_BADGES_DISPLAY && (
              <span className="px-2 py-1 text-xs rounded-full bg-whatsapp-gray/30 text-gray-400">
                +{row.original.badges.length - MAX_BADGES_DISPLAY}
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Action',
      cell: ({ row }) => (
        <button
          onClick={() => navigate(`/collaborator/${row.original.id}`)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/30 hover:bg-whatsapp-primaryGreen hover:text-white transition-all duration-200"
        >
          <Eye className="w-4 h-4" />
          {!compact && <span>View Profile</span>}
        </button>
      ),
    },
  ].filter(Boolean);

const darkTheme = {
  tableWrapper:
    'overflow-x-auto bg-whatsapp-gray rounded-lg overflow-hidden shadow-lg border border-whatsapp-gray/20',
  tableStyle: 'min-w-full divide-y divide-whatsapp-gray/10',
  headerStyle: 'bg-whatsapp-gray/30 text-left',
  bodyStyle:
    'bg-transparent divide-y divide-whatsapp-gray/10 font-normal text-[14px]',
  rowStyle: 'transition-colors hover:bg-whatsapp-gray/20',
  cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
};

const CollaboratorTable = ({ compact = false }) => {
  const navigate = useNavigate();
  const { collaborators, fetchCollaborators, loading } = useCollaboratorStore();
  const organizationId = localStorage.getItem('organizationId');

  useEffect(() => {
    if (organizationId) {
      fetchCollaborators(organizationId);
    }
  }, [fetchCollaborators, organizationId]);

  if (!collaborators.length && !loading) {
    return (
      <NoRecordFound
        title="No Collaborators Found"
        description="There are no collaborators in this organization yet."
        icon={Users}
      />
    );
  }

  return (
    <div className="w-full">
      {!compact && (
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-whatsapp-primaryGreen/20">
              <Users className="h-5 w-5 text-whatsapp-primaryGreen" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                Team Collaborators
              </h2>
              <p className="text-sm text-gray-400">
                Track and analyze team member contributions and performance
              </p>
            </div>
          </div>
        </div>
      )}

      <Table
        columns={getColumns(compact, navigate)}
        data={collaborators.slice(
          0,
          compact ? COMPACT_DISPLAY_LIMIT : undefined
        )}
        theme={darkTheme}
        searchable={!compact}
        loading={loading}
      />

      {compact && collaborators.length > COMPACT_DISPLAY_LIMIT && (
        <div className="mt-4 text-right">
          <button
            onClick={() => navigate('/settings?tab=collaborators')}
            className="inline-flex items-center gap-2 text-whatsapp-primaryGreen hover:text-whatsapp-primaryGreen/80 text-sm font-medium transition-colors"
          >
            View All Collaborators
            <span className="text-lg">→</span>
          </button>
        </div>
      )}
    </div>
  );
};

CollaboratorTable.propTypes = {
  compact: PropTypes.bool,
};

export default CollaboratorTable;
