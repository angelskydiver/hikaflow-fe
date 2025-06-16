import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  GitPullRequestArrow,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDocumentationStore } from '../../store/documentation';
import ImpactAnalysisDetailModal from '../Modals/ImpactAnalysisDetailModal';

const ImpactAnalysisTable = () => {
  const { id } = useParams();
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);

  const {
    impactReports,
    pagination,
    fetchImpactAnalysisReports,
    fetchImpactAnalysisDetail,
    resetImpactAnalysisDetail,
  } = useDocumentationStore();

  useEffect(() => {
    console.log('Loading initial reports for repository:', id);
    fetchImpactAnalysisReports(id);
  }, [id]);

  // Debug pagination changes
  useEffect(() => {
    if (pagination) {
      console.log('Pagination updated:', pagination);
    }
  }, [pagination]);

  const handlePageChange = (page) => {
    console.log(
      'Changing to page:',
      page,
      'with limit:',
      pagination?.limit || 10
    );
    fetchImpactAnalysisReports(id, page, pagination?.limit || 10);
  };

  const openDetailModal = async (reportId) => {
    setSelectedReportId(reportId);
    await fetchImpactAnalysisDetail(reportId);
    setDetailModalVisible(true);
  };

  const closeDetailModal = () => {
    setDetailModalVisible(false);
    resetImpactAnalysisDetail();
  };

  const getImpactScore = (impactedFlowsCount, potentialBreakagesCount) => {
    // Calculate an impact score based on the counts
    const score = impactedFlowsCount * 2 + potentialBreakagesCount * 1.5;
    // Normalize to a scale of 1-10
    return Math.min(10, Math.max(1, Math.round(score)));
  };

  const getImpactColor = (score) => {
    if (score >= 8) return 'from-red-500 to-orange-500';
    if (score >= 5) return 'from-yellow-500 to-amber-500';
    return 'from-green-500 to-emerald-500';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const truncateText = (text, maxLength = 60) => {
    if (!text) return '';
    return text.length > maxLength
      ? text.substring(0, maxLength) + '...'
      : text;
  };

  // Loading state component
  const TableSkeleton = () => (
    <div className="animate-pulse space-y-4">
      {/* Header skeleton */}
      <div className="grid grid-cols-12 gap-3 p-4 bg-whatsapp-secondaryGreen rounded-t-lg">
        <div className="col-span-1 h-6 bg-whatsapp-gray/30 rounded"></div>
        <div className="col-span-5 h-6 bg-whatsapp-gray/30 rounded"></div>
        <div className="col-span-2 h-6 bg-whatsapp-gray/30 rounded"></div>
        <div className="col-span-1 h-6 bg-whatsapp-gray/30 rounded"></div>
        <div className="col-span-1 h-6 bg-whatsapp-gray/30 rounded"></div>
        <div className="col-span-2 h-6 bg-whatsapp-gray/30 rounded"></div>
      </div>

      {/* Rows skeleton */}
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="grid grid-cols-12 gap-3 p-4 border-b border-whatsapp-secondaryGreen bg-whatsapp-gray/30"
        >
          <div className="col-span-1 h-6 bg-whatsapp-secondaryGreen/50 rounded"></div>
          <div className="col-span-5 h-6 bg-whatsapp-secondaryGreen/50 rounded"></div>
          <div className="col-span-2 h-6 bg-whatsapp-secondaryGreen/50 rounded"></div>
          <div className="col-span-1 h-6 bg-whatsapp-secondaryGreen/50 rounded"></div>
          <div className="col-span-1 h-6 bg-whatsapp-secondaryGreen/50 rounded"></div>
          <div className="col-span-2 h-10 bg-whatsapp-secondaryGreen/50 rounded"></div>
        </div>
      ))}

      {/* Pagination skeleton */}
      <div className="flex justify-end p-4 bg-whatsapp-secondaryGreen/50 rounded-b-lg">
        <div className="flex gap-2">
          <div className="h-8 w-8 bg-whatsapp-gray/30 rounded"></div>
          <div className="h-8 w-8 bg-whatsapp-gray/30 rounded"></div>
          <div className="h-8 w-8 bg-whatsapp-primaryGreen/30 rounded"></div>
          <div className="h-8 w-8 bg-whatsapp-gray/30 rounded"></div>
          <div className="h-8 w-8 bg-whatsapp-gray/30 rounded"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className=" ">
      {!impactReports ? (
        <TableSkeleton />
      ) : (
        <div className="overflow-hidden rounded-lg shadow-md bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-3 p-4 bg-gradient-to-r from-whatsapp-secondaryGreen to-whatsapp-gray/80 text-white font-medium border-b border-whatsapp-secondaryGreen/50">
            <div className="col-span-1 flex items-center gap-1">
              <GitPullRequestArrow className="h-4 w-4" />
              <span>PR #</span>
            </div>
            <div className="col-span-5 flex items-center gap-1">
              <FileText className="h-4 w-4" />
              <span>Summary</span>
            </div>
            <div className="col-span-2 flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Created</span>
            </div>
            <div className="col-span-1 flex items-center gap-1 justify-center">
              <AlertTriangle className="h-4 w-4" />
              <span>Flows</span>
            </div>
            <div className="col-span-1 flex items-center gap-1 justify-center">
              <AlertOctagon className="h-4 w-4" />
              <span>Issues</span>
            </div>
            <div className="col-span-2 text-center">Impact</div>
          </div>

          {/* Table Body */}
          {impactReports.length === 0 ? (
            <div className="p-8 text-center">
              <div className="flex flex-col items-center justify-center py-8">
                <Activity className="h-12 w-12 text-whatsapp-primaryGreen mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  No Impact Analysis Reports
                </h3>
                <p className="text-gray-400">
                  No impact analysis reports are available for this repository.
                </p>
              </div>
            </div>
          ) : (
            impactReports.map((report) => {
              const impactScore = getImpactScore(
                report.impactedFlowsCount,
                report.potentialBreakagesCount
              );
              const impactColor = getImpactColor(impactScore);

              return (
                <div
                  key={report.id}
                  className="grid grid-cols-12 gap-3 p-4 border-b border-whatsapp-secondaryGreen/30 bg-whatsapp-gray/30 hover:bg-whatsapp-secondaryGreen/40 transition-colors text-white group"
                >
                  <div className="col-span-1 flex items-center">
                    <div className="bg-whatsapp-secondaryGreen/50 px-2 py-1 rounded text-center">
                      #{report.prNumber}
                    </div>
                  </div>
                  <div className="col-span-5 text-gray-300 line-clamp-2">
                    {truncateText(report.summary, 120)}
                  </div>
                  <div className="col-span-2 text-gray-300 flex items-center">
                    {formatDate(report.createdAt)}
                  </div>
                  <div className="col-span-1 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-whatsapp-secondaryGreen/50 flex items-center justify-center">
                      {report.impactedFlowsCount}
                    </div>
                  </div>
                  <div className="col-span-1 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-whatsapp-secondaryGreen/50 flex items-center justify-center">
                      {report.potentialBreakagesCount}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-center">
                    <button
                      onClick={() => openDetailModal(report.id)}
                      className="w-full bg-gradient-to-r from-whatsapp-secondaryGreen/80 to-whatsapp-gray/80 hover:from-whatsapp-primaryGreen hover:to-whatsapp-secondaryGreen group-hover:shadow-lg transition-all duration-300 rounded-lg px-3 py-3 flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span className="text-xs text-gray-300">
                          Impact Score
                        </span>
                        <span className="text-lg font-bold">
                          {impactScore}/10
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br border border-whatsapp-gray/30 shadow-inner flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <BarChart2 className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Pagination Controls */}
          {pagination && pagination.total > 0 && (
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-whatsapp-secondaryGreen/70 to-whatsapp-gray/70 border-t border-whatsapp-secondaryGreen/30">
              <div className="text-white text-sm">
                {pagination.total > 0 && (
                  <span className="hidden sm:inline-block">
                    Showing{' '}
                    {(parseInt(pagination.page) - 1) *
                      parseInt(pagination.limit) +
                      1}{' '}
                    to{' '}
                    {Math.min(
                      parseInt(pagination.page) * parseInt(pagination.limit),
                      pagination.total
                    )}{' '}
                    of {pagination.total} entries
                  </span>
                )}
              </div>

              {((pagination.totalPages && pagination.totalPages > 1) ||
                pagination.total > pagination.limit) && (
                <div className="flex gap-1">
                  <button
                    onClick={() =>
                      handlePageChange(parseInt(pagination.page) - 1)
                    }
                    disabled={!pagination.hasPrevious}
                    className={`flex items-center justify-center w-8 h-8 rounded-md ${
                      !pagination.hasPrevious
                        ? 'bg-whatsapp-gray/50 text-gray-500 cursor-not-allowed'
                        : 'bg-whatsapp-secondaryGreen text-white hover:bg-whatsapp-primaryGreen shadow transition-all'
                    }`}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {/* Page numbers */}
                  {Array.from(
                    {
                      length:
                        pagination.totalPages ||
                        Math.ceil(pagination.total / pagination.limit),
                    },
                    (_, i) => i + 1
                  ).map((pageNum) => {
                    const isCurrentPage = pageNum === parseInt(pagination.page);

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`flex items-center justify-center min-w-8 h-8 px-2 rounded-md ${
                          isCurrentPage
                            ? 'bg-whatsapp-primaryGreen text-white shadow-md'
                            : 'bg-whatsapp-secondaryGreen text-white hover:bg-whatsapp-primaryGreen/80'
                        }`}
                        aria-label={`Page ${pageNum}`}
                        aria-current={isCurrentPage ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() =>
                      handlePageChange(parseInt(pagination.page) + 1)
                    }
                    disabled={!pagination.hasNext}
                    className={`flex items-center justify-center w-8 h-8 rounded-md ${
                      !pagination.hasNext
                        ? 'bg-whatsapp-gray/50 text-gray-500 cursor-not-allowed'
                        : 'bg-whatsapp-secondaryGreen text-white hover:bg-whatsapp-primaryGreen shadow transition-all'
                    }`}
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {detailModalVisible && (
        <ImpactAnalysisDetailModal
          visible={detailModalVisible}
          onClose={closeDetailModal}
          reportId={selectedReportId}
        />
      )}
    </div>
  );
};

export default ImpactAnalysisTable;
