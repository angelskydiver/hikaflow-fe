import React, { useEffect, useState } from 'react';
import { useCommentStore } from '../../store/comment';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const columns = [
  {
    header: 'Content',
    accessorKey: 'content',
    cell: ({ row }) => (
      <div>
        <div
          className="text-white cursor-pointer"
          title={row.original.content.length > 30 ? row.original.content : ''}
        >
          {row.original.content.length > 30
            ? `${row.original.content.slice(0, 30)}...`
            : row.original.content}
        </div>
      </div>
    ),
  },
  {
    header: 'Status',
    accessorKey: 'status',
  },
  {
    header: 'Severity',
    accessorKey: 'severity',
  },
  {
    header: 'Type',
    accessorKey: 'type',
  },
  {
    header: 'Line',
    accessorKey: 'line',
  },
  {
    header: 'File',
    accessorKey: 'file',
    cell: ({ row }) => (
      <div>
        <div
          className="text-white cursor-pointer"
          title={row.original.file.length > 30 ? row.original.file : ''}
        >
          {row.original.file.length > 30
            ? `${row.original.file.slice(0, 30)}...`
            : row.original.file}
        </div>
      </div>
    ),
  },
  {
    header: 'Issue',
    accessorKey: 'issue',
  },
  // {
  //   header: 'Pull Request',
  //   accessorKey: 'pullRequest',
  // },
];

const Comments = ({ title = 'Recent Comments', id, prId = null }) => {
  const darkTheme = {
    tableWrapper: 'overflow-x-auto bg-whatsapp-gray rounded-md overflow-hidden',
    tableStyle: 'min-w-full divide-y divide-whatsapp-secondaryGreen',
    headerStyle: 'bg-whatsapp-gray text-left',
    bodyStyle:
      'bg-whatsapp-gray divide-y divide-gray-700 font-normal text-[14px]',
    rowStyle: 'hover:bg-whatsapp-inputField',
    cellStyle: 'px-6 py-4 whitespace-nowrap text-gray-300',
  };

  let { comments, commentCount, fetchRepositoryComments } = useCommentStore();

  let [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    handleComponentMound();
  }, [id]);

  let handleComponentMound = async () => {
    await fetchRepositoryComments({
      repositoryId: id,
      ...(prId && { prId: prId }),
      pageSize: pageSize,
      currentPage: currentPage,
    });
  };

  async function moveToNextPage() {
    let newPage = currentPage + 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryComments({
      repositoryId: id,
      ...(prId && { prId: prId }),
      currentPage: newPage,
      pageSize: pageSize,
    });
  }

  async function moveToPreviousPage() {
    let newPage = currentPage - 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryComments({
      repositoryId: id,
      ...(prId && { prId: prId }),
      currentPage: newPage,
      pageSize: pageSize,
    });
  }

  return (
    <div className="w-[calc(100vw-366px)]">
      {/* <h1 className="text-2xl font-bold mb-4">Default Theme Table</h1>
      <Table columns={columns} data={data} /> */}

      {comments.length ? (
        <>
          <h1 className="text-h1 font-bold text-white mb-8">{title}</h1>
          <div className="">
            <Table
              columns={columns}
              data={comments}
              theme={darkTheme}
              currentPage={currentPage}
              totalPages={Math.ceil(commentCount / pageSize)}
              handleNextPage={moveToNextPage}
              handlePreviousPage={moveToPreviousPage}
              footer={true}
            />
          </div>
        </>
      ) : (
        <NoRecordFound title={'No Comments Found'} />
      )}
    </div>
  );
};

Comments.propTypes = {};

export { Comments };
