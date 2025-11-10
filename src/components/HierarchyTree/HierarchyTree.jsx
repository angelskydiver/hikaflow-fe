import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Plus,
  Shield,
  Trash2,
  Users as UsersIcon,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

// Convert flat roles to tree structure
const buildTree = (roles) => {
  const roleMap = new Map();
  const roots = [];

  // First pass: create all nodes, index by both id/tempId and name
  roles.forEach((role) => {
    const node = {
      ...role,
      id: role.id || role.tempId,
      children: [],
      expanded: role.expanded !== undefined ? role.expanded : true,
    };
    roleMap.set(role.id || role.tempId, node);
    // Also index by name for parent lookup
    if (role.name) {
      roleMap.set(`name:${role.name}`, node);
    }
  });

  // Second pass: build tree - match parent by name or id
  roles.forEach((role) => {
    const node = roleMap.get(role.id || role.tempId);
    if (role.parentRoleId) {
      // Try to find parent by name first, then by id
      const parent =
        roleMap.get(`name:${role.parentRoleId}`) ||
        roleMap.get(role.parentRoleId);
      if (parent) {
        parent.children.push(node);
      } else {
        // Parent not found, add as root
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  // Sort by rank within each level
  const sortByRank = (nodes) => {
    nodes.sort((a, b) => a.rank - b.rank);
    nodes.forEach((node) => {
      if (node.children.length > 0) {
        sortByRank(node.children);
      }
    });
  };

  sortByRank(roots);
  return roots;
};

const HierarchyTree = ({ initialRoles = [], onSave }) => {
  const [nodes, setNodes] = useState(() => {
    if (initialRoles.length > 0) {
      // Rebuild tree from flat roles with parent references
      const tempNodes = initialRoles.map((r, idx) => ({
        tempId: r.id || `node-${idx}`,
        id: r.id,
        name: r.name,
        rank: r.rank,
        parentRoleId: r.parentRoleId || r.parent?.name || null,
        children: [],
        expanded: true,
      }));
      return buildTree(tempNodes);
    }
    return [
      {
        tempId: 'node-0',
        name: '',
        rank: 1,
        parentRoleId: null,
        children: [],
        expanded: true,
      },
    ];
  });

  // Sync nodes when initialRoles changes (after successful save)
  useEffect(() => {
    if (initialRoles.length > 0 && initialRoles.every((r) => r.id)) {
      // Only update if all roles have IDs (meaning they came from server)
      const tempNodes = initialRoles.map((r, idx) => ({
        tempId: r.id || `node-${idx}`,
        id: r.id,
        name: r.name,
        rank: r.rank,
        parentRoleId: r.parentRoleId || r.parent?.name || null,
        children: [],
        expanded: true,
      }));
      setNodes(buildTree(tempNodes));
    }
  }, [initialRoles]);

  const addNode = (parentId = null) => {
    const newId = `node-${Date.now()}`;
    const parentRank = parentId ? findNodeById(parentId, nodes)?.rank || 1 : 0;
    const newRank = parentRank + 1;

    const newNode = {
      tempId: newId,
      name: '',
      rank: newRank,
      parentRoleId: parentId,
      children: [],
      expanded: true,
    };

    if (parentId) {
      const addToParent = (nodeList) => {
        return nodeList.map((node) => {
          if (node.tempId === parentId || node.id === parentId) {
            return { ...node, children: [...node.children, newNode] };
          }
          return { ...node, children: addToParent(node.children) };
        });
      };
      setNodes(addToParent(nodes));
    } else {
      setNodes([...nodes, newNode]);
    }
  };

  const findNodeById = (id, nodeList) => {
    for (const node of nodeList) {
      if (node.tempId === id || node.id === id) return node;
      if (node.children.length > 0) {
        const found = findNodeById(id, node.children);
        if (found) return found;
      }
    }
    return null;
  };

  const removeNode = (id) => {
    const removeFromTree = (nodeList) => {
      return nodeList
        .filter((node) => node.tempId !== id && node.id !== id)
        .map((node) => ({
          ...node,
          children: removeFromTree(node.children),
        }));
    };
    setNodes(removeFromTree(nodes));
  };

  const updateNodeName = (id, name) => {
    const updateInTree = (nodeList) => {
      return nodeList.map((node) => {
        if (node.tempId === id || node.id === id) {
          return { ...node, name };
        }
        return { ...node, children: updateInTree(node.children) };
      });
    };
    setNodes(updateInTree(nodes));
  };

  const toggleExpand = (id) => {
    const toggleInTree = (nodeList) => {
      return nodeList.map((node) => {
        if (node.tempId === id || node.id === id) {
          return { ...node, expanded: !node.expanded };
        }
        return { ...node, children: toggleInTree(node.children) };
      });
    };
    setNodes(toggleInTree(nodes));
  };

  const flattenTree = (nodeList, parentName = null) => {
    const result = [];
    nodeList.forEach((node) => {
      const roleData = {
        name: node.name.trim(),
        rank: node.rank,
        parentRoleId: parentName, // Use parent name for lookup
        id: node.id,
      };
      result.push(roleData);
      if (node.children.length > 0 && node.name.trim()) {
        // Pass parent name (not ID) so backend can resolve by name
        result.push(...flattenTree(node.children, node.name.trim()));
      }
    });
    return result;
  };

  const handleSave = () => {
    const flat = flattenTree(nodes);
    const validNodes = flat.filter((n) => n.name);
    if (validNodes.length === 0) return;
    onSave(validNodes);
  };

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

  const renderNode = (node, depth = 0, parentId = null) => {
    const hasChildren = node.children.length > 0;

    return (
      <div key={node.tempId || node.id} className="relative">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-3"
        >
          {/* Vertical Line & Expand/Collapse */}
          <div className="flex items-center justify-center w-8 relative">
            {depth > 0 && (
              <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-600 -translate-y-3" />
            )}
            {hasChildren ? (
              <button
                onClick={() => toggleExpand(node.tempId || node.id)}
                className="p-1.5 rounded-lg hover:bg-gray-700 transition-colors bg-gray-800/50 border border-gray-700 z-10"
              >
                {node.expanded ? (
                  <ChevronDown className="w-4 h-4 text-whatsapp-primaryGreen" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-whatsapp-primaryGreen" />
                )}
              </button>
            ) : (
              <div className="w-6 h-6 flex items-center justify-center">
                {depth > 0 && (
                  <div className="w-2 h-2 rounded-full bg-gray-600" />
                )}
              </div>
            )}
          </div>

          {/* Rank Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border flex-shrink-0 ${getRankBadgeColor(
              node.rank
            )}`}
          >
            {getRankIcon(node.rank)}
            <span className="text-xs font-bold text-white">#{node.rank}</span>
          </div>

          {/* Role Input */}
          <div className="flex-1 min-w-0">
            <input
              type="text"
              placeholder={`Enter role name (e.g., ${
                depth === 0
                  ? 'CTO'
                  : depth === 1
                  ? 'Engineering Director'
                  : 'Manager'
              })`}
              value={node.name}
              onChange={(e) =>
                updateNodeName(node.tempId || node.id, e.target.value)
              }
              className="w-full bg-whatsapp-gray/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-whatsapp-primaryGreen transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addNode(node.tempId || node.id)}
              className="p-2 rounded-lg bg-whatsapp-primaryGreen/20 hover:bg-whatsapp-primaryGreen/30 text-whatsapp-primaryGreen transition-all border border-whatsapp-primaryGreen/30"
              title="Add child role"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => removeNode(node.tempId || node.id)}
              className="p-2 rounded-lg bg-red-900/30 hover:bg-red-900/50 text-red-400 transition-all border border-red-800/30"
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        {/* Children with connecting lines */}
        <AnimatePresence>
          {hasChildren && node.expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="ml-8 border-l border-gray-700 pl-4"
            >
              {node.children.map((child) =>
                renderNode(child, depth + 1, node.tempId || node.id)
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const hasValidNodes = nodes.some((n) => {
    const checkNode = (node) => {
      if (node.name.trim()) return true;
      return node.children.some((child) => checkNode(child));
    };
    return checkNode(n);
  });

  return (
    <div className="space-y-6">
      {/* Info Card */}
      <div className="bg-gradient-to-r from-whatsapp-primaryGreen/10 to-whatsapp-secondaryGreen/10 rounded-xl p-4 border border-whatsapp-primaryGreen/20">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-whatsapp-primaryGreen/20">
            <UsersIcon className="w-5 h-5 text-whatsapp-primaryGreen" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-white mb-1">
              Hierarchical Structure
            </h4>
            <p className="text-sm text-gray-300 leading-relaxed">
              Create roles with parent-child relationships. Same rank roles
              appear side-by-side. Click the + button on any role to add a child
              role below it. Example: CTO → Engineering Director → Manager →
              Engineer.
            </p>
          </div>
        </div>
      </div>

      {/* Hierarchy Builder */}
      <div className="bg-whatsapp-gray/30 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Role Hierarchy Tree
            </h3>
            <p className="text-sm text-gray-400">
              Click + on any role to add children
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => addNode()}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-whatsapp-primaryGreen to-emerald-600 text-white text-sm font-medium shadow-lg shadow-whatsapp-primaryGreen/20 hover:shadow-xl transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Top Level Role
          </motion.button>
        </div>

        <div className="space-y-2 min-h-[200px] bg-whatsapp-gray/20 rounded-lg p-4 border border-gray-700/30">
          {nodes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">
                No roles yet. Click "Add Top Level Role" to get started.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {nodes.map((node) => renderNode(node, 0))}
            </AnimatePresence>
          )}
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
    </div>
  );
};

export default HierarchyTree;
