import { motion } from 'framer-motion';
import {
  Award,
  Crown,
  RefreshCw,
  Star,
  TrendingDown,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useOrganizationStore } from '../../store/organization';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const TopContributorCard = ({ contributor, rank }) => {
  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return 'text-yellow-400';
      case 2:
        return 'text-gray-300';
      case 3:
        return 'text-amber-700';
      default:
        return 'text-gray-400';
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />;
      case 2:
        return <Star className="w-5 h-5 text-gray-300" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-700" />;
      default:
        return <TrendingDown className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="relative bg-whatsapp-gray/20 rounded-lg p-4 border border-whatsapp-gray/10">
      <div className="absolute -top-3 -right-2">{getRankIcon(rank)}</div>
      <div className="flex items-start gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-whatsapp-primaryGreen/20 to-whatsapp-secondaryGreen/20 flex items-center justify-center">
            <span className="text-lg font-semibold text-whatsapp-primaryGreen">
              {contributor.name?.charAt(0) || 'A'}
            </span>
          </div>
          <div
            className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${getRankColor(
              rank
            )} bg-whatsapp-dark flex items-center justify-center text-xs font-bold`}
          >
            {rank}
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-white font-medium">{contributor.name}</h3>
          <p className="text-gray-400 text-sm">{contributor.role}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="bg-whatsapp-gray/30 rounded px-2 py-1">
              <p className="text-xs text-gray-400">Impact Score</p>
              <p className="text-sm font-medium text-whatsapp-primaryGreen">
                {contributor.metrics?.impact || 0}%
              </p>
            </div>
            <div className="bg-whatsapp-gray/30 rounded px-2 py-1">
              <p className="text-xs text-gray-400">PRs Merged</p>
              <p className="text-sm font-medium text-whatsapp-primaryGreen">
                {contributor.metrics?.prs || 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Collaborators = ({ title = 'Project Collaborators' }) => {
  const { organizationId, invitations, getOrganizationInvitations } =
    useOrganizationStore();
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Mock data for top contributors - Replace with actual data in production
  const [topContributors] = useState([
    {
      id: 1,
      name: 'Sarah Chen',
      role: 'Senior Developer',
      metrics: { impact: 94, prs: 156 },
    },
    {
      id: 2,
      name: 'Michael Rodriguez',
      role: 'Lead Engineer',
      metrics: { impact: 92, prs: 143 },
    },
    {
      id: 3,
      name: 'Aisha Patel',
      role: 'Full Stack Developer',
      metrics: { impact: 89, prs: 128 },
    },
    {
      id: 4,
      name: 'James Wilson',
      role: 'Backend Developer',
      metrics: { impact: 87, prs: 112 },
    },
  ]);

  useEffect(() => {
    fetchOrganizations();
  }, [organizationId]);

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

  const getPerformanceBadge = (score) => {
    if (score >= 90) {
      return {
        icon: <Crown className="w-4 h-4" />,
        bgColor: 'bg-yellow-900/20',
        textColor: 'text-yellow-400',
        borderColor: 'border-yellow-700/30',
      };
    } else if (score >= 80) {
      return {
        icon: <Star className="w-4 h-4" />,
        bgColor: 'bg-emerald-900/20',
        textColor: 'text-emerald-400',
        borderColor: 'border-emerald-700/30',
      };
    } else if (score >= 70) {
      return {
        icon: <Award className="w-4 h-4" />,
        bgColor: 'bg-blue-900/20',
        textColor: 'text-blue-400',
        borderColor: 'border-blue-700/30',
      };
    }
    return {
      icon: <TrendingDown className="w-4 h-4" />,
      bgColor: 'bg-gray-800/40',
      textColor: 'text-gray-400',
      borderColor: 'border-gray-700/30',
    };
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
      header: 'Impact Score',
      accessorKey: 'metrics.impact',
      cell: ({ row }) => {
        const score = row.original.metrics?.impact || 0;
        const { icon, bgColor, textColor, borderColor } =
          getPerformanceBadge(score);

        return (
          <div className="flex items-center gap-2">
            <div
              className={`px-2.5 py-1.5 text-xs font-medium rounded-full ${bgColor} ${textColor} border ${borderColor} inline-flex items-center gap-1.5`}
            >
              {icon}
              {score}%
            </div>
          </div>
        );
      },
    },
    {
      header: 'PRs Merged',
      accessorKey: 'metrics.prs',
      cell: ({ row }) => (
        <div className="text-gray-300">{row.original.metrics?.prs || 0}</div>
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
      header: 'Organization',
      accessorKey: 'organizationId',
      cell: ({ row }) => (
        <div className="capitalize text-gray-300">
          {row.original?.organization?.name || '-'}
        </div>
      ),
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
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = invitations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(1, Math.ceil(invitations.length / itemsPerPage));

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
          </motion.div>
        </div>

        {/* Top Contributors Section */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Crown className="h-5 w-5 text-yellow-400" />
            <h2 className="text-lg font-semibold text-white">
              Top Contributors
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {topContributors.map((contributor, index) => (
              <TopContributorCard
                key={contributor.id}
                contributor={contributor}
                rank={index + 1}
              />
            ))}
          </div>
        </motion.div> */}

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

          {invitations && invitations.length > 0 ? (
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
                Showing {currentItems.length} of {invitations.length}{' '}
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
    </div>
  );
};

Collaborators.propTypes = {};

export { Collaborators };
