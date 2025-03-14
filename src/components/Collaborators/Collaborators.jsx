import React, { useEffect } from 'react';
import { useOrganizationStore } from '../../store/organization';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const Collaborators = ({ title = 'Project Collaborators' }) => {
  const { organizationId, invitations, getOrganizationInvitations } =
    useOrganizationStore();

  useEffect(() => {
    fetchOrganizations();
  }, [organizationId]);

  async function fetchOrganizations() {
    try {
      if (!organizationId) return;
      await getOrganizationInvitations(organizationId);
    } catch (error) {
      console.log(error);
    }
  }

  const columns = [
    {
      header: 'Collaborator',
      accessorKey: 'name',
    },
    {
      header: 'Organization',
      accessorKey: 'organizationId',
      cell: ({ row }) => (
        <div className={` capitalize`}>{row.original?.organization?.name}</div>
      ),
    },
    {
      header: 'Email',
      accessorKey: 'email',
    },
    {
      header: 'Inviter',
      accessorKey: 'inviter',
      cell: ({ row }) => (
        <div className={`capitalize`}>
          {row.original?.inviter?.firstName +
            (row.original?.inviter?.lastName
              ? ' ' + row.original?.inviter?.lastName
              : '')}
        </div>
      ),
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: ({ row }) => <div className="capitalize">{row.original.role}</div>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <>
          {
            <div
              className={`text-${
                row.original.status == 'accepted' ? 'green' : 'red'
              }-600 capitalize`}
            >
              {row.original.status}
            </div>
          }
        </>
      ),
    },
    {
      header: 'Invited At',
      accessorKey: 'createdAt',
      cell: ({ row }) => (
        <div className="text-gray-300">
          {new Date(row.original.createdAt).toLocaleString()}
        </div>
      ),
    },
  ];
  const darkTheme = {
    tableWrapper: 'overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden',
    tableStyle: 'min-w-full divide-y divide-whatsapp-secondaryGreen',
    headerStyle: 'bg-whatsapp-gray text-left',
    bodyStyle:
      'bg-whatsapp-gray divide-y divide-gray-700 font-normal text-[14px]',
    rowStyle: 'hover:bg-whatsapp-inputField',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
  };
  return (
    <div className="w-[calc(100vw-366px)] h-screen flex justify-center items-center">
      <div className="w-full max-w-5xl flex justify-center items-center">
        {invitations.length ? (
          <div className="flex justify-center items-center flex-col w-full">
            <h1 className="text-h1 font-bold text-white mb-8 text-center">
              {title}
            </h1>
            <div className="mb-[50px] w-full mx-5">
              <Table
                columns={columns}
                data={invitations}
                theme={darkTheme}
                footer={false}
                //   handleNextPage={handleNextPage}
                //   handlePreviousPage={handlePreviousPage}
              />
            </div>
          </div>
        ) : (
          <NoRecordFound title={'No Collaborator Found'} />
        )}
      </div>
    </div>
  );
};

Collaborators.propTypes = {};

export { Collaborators };
