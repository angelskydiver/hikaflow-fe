import React, { useEffect, useState } from 'react';
import { useCommentStore } from '../../store/comment';
import { useModalStore } from '../../store/modal';
import { usePullRequestStore } from '../../store/pullRequests';
import { NoRecordFound } from '../NotFound/NotFound';
import { Select } from '../Select/Select';
import Table from '../Table/Table';

const DuplicatedCode = ({
  title = 'Duplicated Code',
  id,
  prId = null,
  dropDown = false,
  issueType = null,
  icon = null,
  noRecordFoundTitle = '',
  noRecordFoundDescription = '',
}) => {
  let { handleShowDuplicateCodeModal } = useModalStore();
  function handleShowReference(data) {
    console.log(data);
    handleShowDuplicateCodeModal(true, data);
  }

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
      header: 'Reference',
      accessorKey: 'reference',
      cell: ({ row }) => (
        <>
          <div
            onClick={() => handleShowReference(row.original)}
            className={`hover:underline cursor-pointer`}
          >
            {`Reference ${
              row.original.duplicateOf.length
                ? `(${row.original.duplicateOf.length})`
                : ''
            }`}
          </div>
        </>
      ),
    },
    // {
    //   header: 'Pull Request',
    //   accessorKey: 'pullRequest',
    // },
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

  let {
    comments,
    duplicatedCode,
    duplicatedCodeCount,
    fetchRepositoryDuplicatedCode,
  } = useCommentStore();
  let { fetchPullRequests, pullRequests } = usePullRequestStore();

  let [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedPullRequest, setSelectedPullRequest] = useState(null);

  useEffect(() => {
    handleComponentMound();
    if (dropDown) {
      fetchPullRequests({
        repositoryId: id,
        pageNumber: 1,
        pageSize: 150,
      });
    }
  }, [id]);

  let handleComponentMound = async () => {
    await fetchRepositoryDuplicatedCode({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...(prId && { prId: prId }),
      pageSize: pageSize,
      currentPage: currentPage,
    });
  };

  async function moveToNextPage() {
    let newPage = currentPage + 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryDuplicatedCode({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...((prId || selectedPullRequest) && {
        prId: prId || selectedPullRequest.value,
      }),
      currentPage: newPage,
      pageSize: pageSize,
    });
  }

  async function moveToPreviousPage() {
    let newPage = currentPage - 1;
    setCurrentPage(() => newPage);
    await fetchRepositoryDuplicatedCode({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...((prId || selectedPullRequest) && {
        prId: prId || selectedPullRequest.value,
      }),
      currentPage: newPage,
      pageSize: pageSize,
    });
  }

  const filterPullRequests = (inputValue = '') => {
    if (!inputValue.length) {
      return pullRequests.map((data) => ({
        label: data.prTitle,
        value: data.prNumber,
      }));
    }
    return pullRequests
      .filter((data) =>
        data.prTitle.toLowerCase().includes(inputValue.toLowerCase())
      )
      .map((data) => ({ label: data.prTitle, value: data.prNumber }));
  };

  const loadOptions = (inputValue, callback) => {
    callback(filterPullRequests(inputValue));
  };

  const selectRepository = async (selectedPr) => {
    setSelectedPullRequest(() => selectedPr);
    await fetchRepositoryDuplicatedCode({
      repositoryId: id,
      ...(issueType && { category: issueType }),
      ...(selectedPr.value && { prId: selectedPr.value }),
      pageSize: pageSize,
      currentPage: 1,
    });
    setCurrentPage(1);
  };

  return (
    <div className="w-[calc(100vw-366px)]">
      {duplicatedCode.length ? (
        <>
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-h1 font-bold text-white">{title}</h1>
            {dropDown ? (
              <div className="w-[300px]">
                <Select
                  placeholder="Select Pull Request"
                  defaultOptions={filterPullRequests('')}
                  loadOptions={loadOptions}
                  handleAttendees={selectRepository}
                />
              </div>
            ) : null}
          </div>
          <div className="">
            {console.log('duplicatedCodeCount: ', duplicatedCodeCount)}
            <Table
              columns={columns}
              data={duplicatedCode}
              theme={darkTheme}
              currentPage={currentPage}
              totalPages={Math.ceil(duplicatedCodeCount / pageSize)}
              handleNextPage={moveToNextPage}
              handlePreviousPage={moveToPreviousPage}
              footer={true}
            />
          </div>
        </>
      ) : (
        <NoRecordFound
          title={noRecordFoundTitle}
          description={noRecordFoundDescription}
          icon={icon}
        />
      )}
    </div>
  );
};

DuplicatedCode.propTypes = {};

export { DuplicatedCode };
