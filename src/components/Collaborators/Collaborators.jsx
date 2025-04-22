import { motion } from 'framer-motion';
import { RefreshCw, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useOrganizationStore } from '../../store/organization';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const Collaborators = ({ title = 'Project Collaborators' }) => {
  const { organizationId, invitations, getOrganizationInvitations } =
    useOrganizationStore();
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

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

  const columns = [
    {
      header: 'Collaborator',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="font-medium text-white">{row.original.name || '-'}</div>
      ),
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
      header: 'Email',
      accessorKey: 'email',
      cell: ({ row }) => (
        <div className="text-gray-300 text-sm">{row.original.email || '-'}</div>
      ),
    },
    {
      header: 'Inviter',
      accessorKey: 'inviter',
      cell: ({ row }) => {
        const inviterName = row.original?.inviter?.firstName
          ? row.original?.inviter?.firstName +
            (row.original?.inviter?.lastName
              ? ' ' + row.original?.inviter?.lastName
              : '')
          : '-';

        return <div className="capitalize text-gray-300">{inviterName}</div>;
      },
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
      header: 'Invited At',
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full"
        >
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
