import { Activity, Calendar, GitBranch } from 'lucide-react';
import React, { useState } from 'react';

const ImpactHeatmap = ({ data }) => {
  const [selectedCell, setSelectedCell] = useState(null);
  const [hoveredCell, setHoveredCell] = useState(null);

  // Generate heatmap grid data
  const generateHeatmapData = () => {
    if (!data || data.length === 0) return [];

    // Group data by week and day
    const weeks = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const week = [];
      for (let j = 6; j >= 0; j--) {
        const date = new Date(today);
        date.setDate(date.getDate() - (i * 7 + j));

        // Find reports for this date
        const dayReports = data.filter((report) => {
          const reportDate = new Date(report.date);
          return reportDate.toDateString() === date.toDateString();
        });

        const totalRisk = dayReports.reduce(
          (acc, report) => acc + report.riskScore,
          0
        );
        const avgRisk =
          dayReports.length > 0 ? totalRisk / dayReports.length : 0;

        week.push({
          date: date.toDateString(),
          reports: dayReports,
          avgRisk,
          intensity: avgRisk / 10, // normalize to 0-1
        });
      }
      weeks.push(week);
    }

    return weeks;
  };

  const getIntensityColor = (intensity) => {
    if (intensity === 0) return 'bg-slate-600/20';
    if (intensity <= 0.3) return 'bg-emerald-500/40';
    if (intensity <= 0.5) return 'bg-cyan-500/50';
    if (intensity <= 0.7) return 'bg-amber-500/60';
    return 'bg-rose-500/70';
  };

  const heatmapData = generateHeatmapData();
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-gradient-to-br from-whatsapp-secondaryGreen/70 to-whatsapp-gray/80 backdrop-blur-sm border border-whatsapp-secondaryGreen/50 rounded-lg p-6 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-whatsapp-primaryGreen" />
          Impact Heatmap
        </h3>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Less</span>
          <div className="flex gap-1">
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((intensity, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm ${getIntensityColor(intensity)}`}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="space-y-2">
        {/* Day labels */}
        <div className="grid grid-cols-8 gap-1">
          <div className="w-8"></div>
          {dayLabels.map((day) => (
            <div
              key={day}
              className="text-xs text-gray-400 text-center font-medium"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Heatmap grid */}
        {heatmapData.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-8 gap-1">
            <div className="text-xs text-gray-400 flex items-center justify-end pr-2">
              W{weekIndex + 1}
            </div>
            {week.map((day, dayIndex) => (
              <div
                key={`${weekIndex}-${dayIndex}`}
                className={`
                  w-8 h-8 rounded-sm cursor-pointer transition-all duration-200 border
                  ${getIntensityColor(day.intensity)}
                  ${
                    hoveredCell === `${weekIndex}-${dayIndex}`
                      ? 'scale-110 border-cyan-400 shadow-lg shadow-cyan-400/30'
                      : 'border-transparent'
                  }
                  ${
                    selectedCell === `${weekIndex}-${dayIndex}`
                      ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-400/50'
                      : ''
                  }
                `}
                onMouseEnter={() => setHoveredCell(`${weekIndex}-${dayIndex}`)}
                onMouseLeave={() => setHoveredCell(null)}
                onClick={() =>
                  setSelectedCell(
                    selectedCell === `${weekIndex}-${dayIndex}`
                      ? null
                      : `${weekIndex}-${dayIndex}`
                  )
                }
                title={`${day.date}: ${
                  day.reports.length
                } reports, Avg Risk: ${day.avgRisk.toFixed(1)}`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Selected cell details */}
      {selectedCell && (
        <div className="mt-4 p-4 bg-whatsapp-gray/30 rounded-lg border border-whatsapp-secondaryGreen/50">
          {(() => {
            const [weekIdx, dayIdx] = selectedCell.split('-').map(Number);
            const selectedDay = heatmapData[weekIdx]?.[dayIdx];

            if (!selectedDay || selectedDay.reports.length === 0) {
              return (
                <div className="text-center text-gray-400">
                  <Calendar className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  <p>No activity on {selectedDay?.date}</p>
                </div>
              );
            }

            return (
              <div>
                <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-cyan-400" />
                  {selectedDay.date}
                </h4>
                <div className="space-y-2">
                  {selectedDay.reports.map((report, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-whatsapp-gray/40 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-white">
                          PR #{report.prNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-300">
                          {report.flows} flows
                        </span>
                        <div
                          className={`text-xs px-2 py-1 rounded-full ${
                            report.riskScore >= 7
                              ? 'bg-red-500/20 text-red-300'
                              : report.riskScore >= 5
                              ? 'bg-yellow-500/20 text-yellow-300'
                              : 'bg-green-500/20 text-green-300'
                          }`}
                        >
                          {report.riskScore}/10
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default ImpactHeatmap;
