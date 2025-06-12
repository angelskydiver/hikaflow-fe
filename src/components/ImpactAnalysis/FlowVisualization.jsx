import { AlertTriangle, FileCode, Network, Zap } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

const FlowVisualization = ({ data, className = '' }) => {
  const svgRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  // Generate flow visualization data
  const generateFlowData = () => {
    if (!data || data.length === 0) return { nodes: [], links: [] };

    const nodes = data.map((flow, index) => ({
      id: flow.name,
      name: flow.name,
      count: flow.count,
      severity: flow.severity || 'medium',
      x: Math.cos((index / data.length) * 2 * Math.PI) * 150 + 200,
      y: Math.sin((index / data.length) * 2 * Math.PI) * 150 + 200,
      radius: Math.max(20, Math.min(40, 10 + flow.count * 5)),
    }));

    // Create links based on flow relationships
    const links = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() > 0.7) {
          // Simulate some connections
          links.push({
            source: nodes[i].id,
            target: nodes[j].id,
            strength: Math.random() * 3 + 1,
          });
        }
      }
    }

    return { nodes, links };
  };

  const { nodes, links } = generateFlowData();

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getNodeStroke = (node) => {
    if (selectedNode === node.id) return '#25d366';
    if (hoveredNode === node.id) return '#ffffff';
    return getSeverityColor(node.severity);
  };

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = svgRef.current;
    const width = 400;
    const height = 400;

    // Clear previous content
    svg.innerHTML = '';

    // Create SVG groups
    const linksGroup = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'g'
    );
    const nodesGroup = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'g'
    );
    svg.appendChild(linksGroup);
    svg.appendChild(nodesGroup);

    // Draw links
    links.forEach((link) => {
      const sourceNode = nodes.find((n) => n.id === link.source);
      const targetNode = nodes.find((n) => n.id === link.target);

      if (sourceNode && targetNode) {
        const line = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'line'
        );
        line.setAttribute('x1', sourceNode.x);
        line.setAttribute('y1', sourceNode.y);
        line.setAttribute('x2', targetNode.x);
        line.setAttribute('y2', targetNode.y);
        line.setAttribute('stroke', '#374151');
        line.setAttribute('stroke-width', link.strength);
        line.setAttribute('opacity', '0.6');
        linksGroup.appendChild(line);
      }
    });

    // Draw nodes
    nodes.forEach((node) => {
      const circle = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'circle'
      );
      circle.setAttribute('cx', node.x);
      circle.setAttribute('cy', node.y);
      circle.setAttribute('r', node.radius);
      circle.setAttribute('fill', getSeverityColor(node.severity));
      circle.setAttribute('stroke', getNodeStroke(node));
      circle.setAttribute('stroke-width', '2');
      circle.setAttribute('opacity', '0.8');
      circle.style.cursor = 'pointer';

      circle.addEventListener('mouseenter', () => setHoveredNode(node.id));
      circle.addEventListener('mouseleave', () => setHoveredNode(null));
      circle.addEventListener('click', () =>
        setSelectedNode(selectedNode === node.id ? null : node.id)
      );

      nodesGroup.appendChild(circle);

      // Add text labels
      const text = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'text'
      );
      text.setAttribute('x', node.x);
      text.setAttribute('y', node.y + 5);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', '#ffffff');
      text.setAttribute('font-size', '10');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('pointer-events', 'none');
      text.textContent = node.count;
      nodesGroup.appendChild(text);
    });
  }, [nodes, links, selectedNode, hoveredNode]);

  const selectedNodeData = selectedNode
    ? nodes.find((n) => n.id === selectedNode)
    : null;

  return (
    <div
      className={`bg-gradient-to-br from-whatsapp-secondaryGreen/20 to-whatsapp-gray/20 backdrop-blur-sm border border-whatsapp-secondaryGreen/30 rounded-xl p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <Network className="h-6 w-6 text-whatsapp-primaryGreen" />
          Flow Dependencies
        </h3>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>High Impact</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Medium Impact</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Low Impact</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Flow Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-whatsapp-secondaryGreen/20 rounded-lg p-4 border border-whatsapp-secondaryGreen/30">
            <svg
              ref={svgRef}
              width="100%"
              height="400"
              viewBox="0 0 400 400"
              className="overflow-visible"
            ></svg>
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">
              Click on a node to see details • Hover to highlight connections
            </p>
          </div>
        </div>

        {/* Flow Details */}
        <div className="space-y-4">
          {selectedNodeData ? (
            <div className="bg-whatsapp-secondaryGreen/20 rounded-lg p-4 border border-whatsapp-secondaryGreen/30">
              <h4 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                <FileCode className="h-5 w-5 text-whatsapp-primaryGreen" />
                {selectedNodeData.name}
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Impact Count</span>
                  <span className="text-white font-medium">
                    {selectedNodeData.count}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Severity</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      selectedNodeData.severity === 'high'
                        ? 'bg-red-500/20 text-red-300'
                        : selectedNodeData.severity === 'medium'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-green-500/20 text-green-300'
                    }`}
                  >
                    {selectedNodeData.severity}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Connections</span>
                  <span className="text-white font-medium">
                    {
                      links.filter(
                        (l) =>
                          l.source === selectedNodeData.id ||
                          l.target === selectedNodeData.id
                      ).length
                    }
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-whatsapp-secondaryGreen/30">
                <h5 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-whatsapp-primaryGreen" />
                  Quick Actions
                </h5>
                <div className="space-y-2">
                  <button className="w-full text-left px-3 py-2 bg-whatsapp-secondaryGreen/30 text-white rounded-lg text-sm hover:bg-whatsapp-secondaryGreen/50 transition-colors">
                    View Related PRs
                  </button>
                  <button className="w-full text-left px-3 py-2 bg-whatsapp-secondaryGreen/30 text-white rounded-lg text-sm hover:bg-whatsapp-secondaryGreen/50 transition-colors">
                    Check Dependencies
                  </button>
                  <button className="w-full text-left px-3 py-2 bg-whatsapp-secondaryGreen/30 text-white rounded-lg text-sm hover:bg-whatsapp-secondaryGreen/50 transition-colors">
                    Run Impact Analysis
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-whatsapp-secondaryGreen/20 rounded-lg p-6 border border-whatsapp-secondaryGreen/30 text-center">
              <Network className="h-8 w-8 text-gray-400 mx-auto mb-3 opacity-50" />
              <p className="text-gray-400 text-sm">
                Select a flow node to view detailed information
              </p>
            </div>
          )}

          {/* Flow Statistics */}
          <div className="bg-whatsapp-secondaryGreen/20 rounded-lg p-4 border border-whatsapp-secondaryGreen/30">
            <h4 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-whatsapp-primaryGreen" />
              Flow Statistics
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Total Flows</span>
                <span className="text-white font-medium">{nodes.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">High Risk</span>
                <span className="text-red-300 font-medium">
                  {nodes.filter((n) => n.severity === 'high').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Medium Risk</span>
                <span className="text-yellow-300 font-medium">
                  {nodes.filter((n) => n.severity === 'medium').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Low Risk</span>
                <span className="text-green-300 font-medium">
                  {nodes.filter((n) => n.severity === 'low').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Connections</span>
                <span className="text-white font-medium">{links.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlowVisualization;
