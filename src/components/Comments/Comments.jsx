import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCommentStore } from '../../store/comment';
import { NoRecordFound } from '../NotFound/NotFound';
import Table from '../Table/Table';

const columns = [
  {
    header: 'Content',
    accessorKey: 'content',
  },
  {
    header: 'Line',
    accessorKey: 'line',
  },
  {
    header: 'File',
    accessorKey: 'file',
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

const Comments = ({ title = 'Recent Comments' }) => {
  const data = [
    {
      content: 'function login(username, password) {',
      line: 15,
      file: 'auth.js',
      issue: 'Potential security vulnerability',
      pullRequest: 'PR-123',
    },
    {
      content: '# Installation Guide',
      line: 1,
      file: 'README.md',
      issue: 'Outdated installation steps',
      pullRequest: 'PR-124',
    },
    {
      content: 'app.get("/api/users", (req, res) => {',
      line: 45,
      file: 'routes.js',
      issue: 'Missing authentication middleware',
      pullRequest: 'PR-125',
    },
    {
      content: '<Button onClick={handleSubmit}>Submit</Button>',
      line: 78,
      file: 'Form.jsx',
      issue: 'Accessibility: missing aria-label',
      pullRequest: 'PR-126',
    },
    {
      content: 'const API_KEY = "abc123";',
      line: 5,
      file: 'config.js',
      issue: 'Hardcoded API key',
      pullRequest: 'PR-127',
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

  let { comments, commentCount, fetchRepositoryComments } = useCommentStore();

  let [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  let { id } = useParams();

  useEffect(() => {
    handleComponentMound();
  }, [id]);

  let handleComponentMound = async () => {
    await fetchRepositoryComments({
      repositoryId: id,
      pageSize: pageSize,
      currentPage: currentPage,
    });
  };

  async function moveToNextPage() {
    let newPage = currentPage + 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryComments({
      repositoryId: id,
      currentPage: newPage,
      pageSize: pageSize,
    });
  }

  async function moveToPreviousPage() {
    let newPage = currentPage - 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryComments({
      repositoryId: id,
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
          <h1 className="text-[22px] font-semibold my-4 text-white">{title}</h1>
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
