import { Activity, AlertCircle, BarChart3, Loader, Table } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDocumentationStore } from '../../store/documentation';
import ImpactAnalysisDashboard from './ImpactAnalysisDashboard';
import ImpactAnalysisTable from './ImpactAnalysisTable';

const ImpactAnalysisTab = () => {
  const { id: repositoryId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' or 'table'
  const { fetchImpactAnalysisReports } = useDocumentationStore();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Only load table data when we're in table view or need basic data
        // Dashboard will handle its own data loading with proper date ranges
        if (viewMode === 'table') {
          await fetchImpactAnalysisReports(repositoryId, 1, 10);
        }
        // Note: Dashboard component will handle its own data loading independently
      } catch (error) {
        console.error('Failed to load impact analysis reports:', error);
      } finally {
        // Add a slight delay to ensure smooth transition
        setTimeout(() => setIsLoading(false), 500);
      }
    };

    loadData();
  }, [repositoryId, viewMode]); // Add viewMode dependency

  const SkeletonLoader = () => (
    <div className="animate-pulse space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-whatsapp-secondaryGreen rounded-full"></div>
          <div className="h-6 w-40 bg-whatsapp-secondaryGreen rounded-md"></div>
        </div>
        {/* <div className="h-6 w-48 bg-whatsapp-secondaryGreen rounded-full"></div> */}
      </div>
      <div className="h-4 w-2/3 bg-whatsapp-secondaryGreen/50 rounded-md"></div>
      <div className="h-4 w-3/4 bg-whatsapp-secondaryGreen/50 rounded-md"></div>

      {/* Table header skeleton */}
      <div className="h-12 bg-whatsapp-secondaryGreen rounded-t-md w-full"></div>

      {/* Table rows skeleton */}
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-14 bg-whatsapp-secondaryGreen/30 w-full"
          ></div>
        ))}
      </div>

      {/* Pagination skeleton */}
      <div className="flex justify-end">
        <div className="h-8 w-56 bg-whatsapp-secondaryGreen/50 rounded-md"></div>
      </div>
    </div>
  );

  return (
    <div className="w-full overflow-hidden">
      {isLoading ? (
        <div className="p-4">
          <SkeletonLoader />
        </div>
      ) : (
        <div className="p-2 sm:p-4 mb-10 overflow-x-hidden">
          {/* Enhanced Header with View Toggle */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 whitespace-nowrap overflow-hidden text-ellipsis">
            <div className="flex items-center mb-3 sm:mb-0">
              <div className="bg-whatsapp-primaryGreen/20 p-1.5 sm:p-2 rounded-lg mr-2 sm:mr-3 flex-shrink-0">
                <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-whatsapp-primaryGreen" />
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-semibold text-white truncate">
                  Impact Analysis
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-0.5 sm:mt-1 hidden sm:block truncate">
                  {viewMode === 'dashboard'
                    ? 'Interactive insights and trends visualization'
                    : 'Detailed analysis reports and data'}
                </p>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-whatsapp-secondaryGreen/20 p-1 rounded-lg border border-whatsapp-secondaryGreen/30">
              <button
                onClick={() => setViewMode('dashboard')}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  viewMode === 'dashboard'
                    ? 'bg-whatsapp-primaryGreen text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  viewMode === 'table'
                    ? 'bg-whatsapp-primaryGreen text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-whatsapp-secondaryGreen/30'
                }`}
              >
                <Table className="h-4 w-4" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>
          </div>

          {/* Enhanced Description */}
          <div className="mb-6 bg-gradient-to-r from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 p-3 sm:p-4 rounded-lg border border-whatsapp-secondaryGreen/30 backdrop-blur-sm">
            <div className="flex items-start">
              <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-whatsapp-primaryGreen mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-gray-300 text-xs sm:text-sm md:text-base mb-2">
                  Impact Analysis identifies potential code breakages by
                  analyzing component dependencies and behavior changes. Review
                  components that might be affected by recent changes and take
                  proactive measures to prevent issues in production.
                </p>
                {/* {viewMode === 'dashboard' && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-whatsapp-primaryGreen/20 text-whatsapp-primaryGreen border border-whatsapp-primaryGreen/30">
                      📊 Interactive Visualizations
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      🎯 AI Recommendations
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      📈 Trend Analysis
                    </span>
                  </div>
                )} */}
              </div>
            </div>
          </div>

          {/* Main Content - Dashboard or Table View */}
          <div className="transition-all duration-300">
            {viewMode === 'dashboard' ? (
              <ImpactAnalysisDashboard />
            ) : (
              <ImpactAnalysisTable />
            )}
          </div>

          {/* Loading overlay */}
          {isLoading && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-whatsapp-gray p-4 sm:p-6 rounded-lg shadow-xl flex items-center space-x-2 sm:space-x-4">
                <Loader className="h-6 w-6 sm:h-8 sm:w-8 text-whatsapp-primaryGreen animate-spin" />
                <p className="text-white text-sm sm:text-base font-medium">
                  Loading impact analysis data...
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImpactAnalysisTab;
