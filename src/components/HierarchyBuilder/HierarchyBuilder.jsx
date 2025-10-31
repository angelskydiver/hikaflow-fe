import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Crown,
  GripVertical,
  Plus,
  Shield,
  Trash2,
  Users as UsersIcon,
} from 'lucide-react';
import React, { useState } from 'react';

const HierarchyBuilder = ({ initialRoles = [], onSave }) => {
  const [nodes, setNodes] = useState(() => {
    if (initialRoles.length > 0) {
      return initialRoles.map((r, idx) => ({
        id: `node-${idx}`,
        name: r.name,
        rank: r.rank,
      }));
    }
    return [{ id: 'node-0', name: '', rank: 1 }];
  });

  const addNode = () => {
    const newRank = Math.max(...nodes.map((n) => n.rank || 0), 0) + 1;
    setNodes([...nodes, { id: `node-${Date.now()}`, name: '', rank: newRank }]);
  };

  const removeNode = (id) => {
    const filtered = nodes.filter((n) => n.id !== id);
    const sorted = filtered.sort((a, b) => (a.rank || 0) - (b.rank || 0));
    const reRanked = sorted.map((n, idx) => ({ ...n, rank: idx + 1 }));
    setNodes(reRanked);
  };

  const moveNode = (id, direction) => {
    const sorted = [...nodes].sort((a, b) => (a.rank || 0) - (b.rank || 0));
    const index = sorted.findIndex((n) => n.id === id);
    if (index === -1) return;

    if (direction === 'up' && index > 0) {
      const temp = sorted[index].rank;
      sorted[index].rank = sorted[index - 1].rank;
      sorted[index - 1].rank = temp;
    } else if (direction === 'down' && index < sorted.length - 1) {
      const temp = sorted[index].rank;
      sorted[index].rank = sorted[index + 1].rank;
      sorted[index + 1].rank = temp;
    }

    setNodes(sorted);
  };

  const updateNodeName = (id, name) => {
    setNodes(nodes.map((n) => (n.id === id ? { ...n, name } : n)));
  };

  const handleSave = () => {
    const validNodes = nodes
      .filter((n) => n.name.trim())
      .map((n) => ({ name: n.name.trim(), rank: n.rank }));
    if (validNodes.length === 0) return;
    onSave(validNodes);
  };

  const sortedNodes = [...nodes].sort((a, b) => (a.rank || 0) - (b.rank || 0));
  const hasValidNodes = sortedNodes.some((n) => n.name.trim());

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-4 h-4 text-yellow-400" />;
    if (rank <= 2) return <Shield className="w-4 h-4 text-blue-400" />;
    return <UsersIcon className="w-4 h-4 text-gray-400" />;
  };

  const getRankBadgeColor = (rank) => {
    if (rank === 1)
      return 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/50';
    if (rank <= 2)
      return 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 border-blue-500/50';
    return 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 border-gray-500/50';
  };

  return (
    <div className="space-y-6">
      {/* Info Card */}
      <div className="bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-4 border border-whatsapp-primaryGreen/20">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
            <UsersIcon className="w-5 h-5 text-whatsapp-primaryGreen" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-white mb-1">How it works</h4>
            <p className="text-sm text-gray-300 leading-relaxed">
              Create roles from top to bottom. Rank 1 is the highest level
              (e.g., CEO, CTO). Lower numbers = higher authority. Members with
              higher ranks can manage those below them.
            </p>
          </div>
        </div>
      </div>

      {/* Hierarchy Builder */}
      <div className="bg-whatsapp-gray/30 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Role Hierarchy
            </h3>
            <p className="text-sm text-gray-400">
              Arrange roles by clicking arrows or typing names
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addNode}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white text-sm font-medium shadow-lg shadow-whatsapp-primaryGreen/20 hover:shadow-xl transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Role
          </motion.button>
        </div>

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {sortedNodes.map((node, idx) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="group relative"
              >
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    node.name.trim()
                      ? 'bg-whatsapp-gray/50 border-gray-600 hover:border-whatsapp-primaryGreen/50'
                      : 'bg-whatsapp-gray/30 border-gray-700 border-dashed'
                  }`}
                >
                  {/* Grip Handle */}
                  <div className="flex-shrink-0">
                    <GripVertical className="w-5 h-5 text-gray-500 group-hover:text-gray-400 transition-colors" />
                  </div>

                  {/* Rank Badge */}
                  <div
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border ${getRankBadgeColor(
                      node.rank
                    )}`}
                  >
                    {getRankIcon(node.rank)}
                    <span className="text-xs font-bold text-white">
                      #{node.rank}
                    </span>
                  </div>

                  {/* Role Input */}
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder={`Enter role name (e.g., ${
                        idx === 0
                          ? 'CTO'
                          : idx === 1
                          ? 'Engineering Manager'
                          : 'Developer'
                      })`}
                      value={node.name}
                      onChange={(e) => updateNodeName(node.id, e.target.value)}
                      className="w-full bg-transparent border-0 focus:outline-none text-white placeholder-gray-500 text-base font-medium focus:ring-0"
                    />
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => moveNode(node.id, 'up')}
                      disabled={idx === 0}
                      className={`p-2 rounded-lg transition-all ${
                        idx === 0
                          ? 'opacity-30 cursor-not-allowed bg-gray-800'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                      }`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => moveNode(node.id, 'down')}
                      disabled={idx === sortedNodes.length - 1}
                      className={`p-2 rounded-lg transition-all ${
                        idx === sortedNodes.length - 1
                          ? 'opacity-30 cursor-not-allowed bg-gray-800'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                      }`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </motion.button>
                    {sortedNodes.length > 1 && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeNode(node.id)}
                        className="p-2 rounded-lg bg-red-900/30 hover:bg-red-900/50 text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Connection Line (except last) */}
                {idx < sortedNodes.length - 1 && (
                  <div className="flex justify-center py-1">
                    <div className="w-0.5 h-4 bg-gradient-to-b from-whatsapp-primaryGreen/50 to-transparent" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Save Button */}
        <div className="mt-6 flex justify-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={!hasValidNodes}
            className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg ${
              hasValidNodes
                ? 'bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white hover:shadow-xl hover:shadow-whatsapp-primaryGreen/30'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            {hasValidNodes ? 'Save Hierarchy' : 'Add at least one role'}
          </motion.button>
        </div>
      </div>

      {/* Preview */}
      {hasValidNodes && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-whatsapp-secondaryGreen/20 to-whatsapp-gray/30 rounded-xl p-4 border border-whatsapp-primaryGreen/20"
        >
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-gray-300">
              Hierarchy Preview
            </span>
          </div>
          <div className="space-y-1">
            {sortedNodes
              .filter((n) => n.name.trim())
              .map((node, idx, arr) => (
                <div key={node.id} className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400 w-6">{node.rank}.</span>
                  <span className="text-white font-medium">{node.name}</span>
                  {idx < arr.length - 1 && (
                    <span className="text-gray-600 ml-2">↓</span>
                  )}
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default HierarchyBuilder;
