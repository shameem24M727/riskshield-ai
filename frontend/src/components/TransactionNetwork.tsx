import React, { useState } from 'react';

export interface NetworkNode {
  id: string;
  type: 'user' | 'transaction' | 'device' | 'merchant' | 'location';
  label: string;
  sublabel?: string;
  risk?: 'LOW' | 'MEDIUM' | 'HIGH';
  isSuspicious?: boolean;
  x: number;
  y: number;
}

export interface NetworkEdge {
  from: string;
  to: string;
  label?: string;
  isSuspicious?: boolean;
}

interface TransactionNetworkProps {
  transactionId?: string;
  userId?: string;
  deviceId?: string;
  merchantId?: string;
  location?: string;
  amount?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  onSelectNode?: (nodeId: string, type: string) => void;
  compact?: boolean;
}

export const TransactionNetwork: React.FC<TransactionNetworkProps> = ({
  transactionId = 'TXN-8291',
  userId = 'USR-4182',
  deviceId = 'DEV-981',
  merchantId = 'MER-304 (Electronics)',
  location = 'Mumbai, IN',
  amount = 42500,
  riskLevel = 'HIGH',
  onSelectNode,
  compact = false,
}) => {
  const [activeNode, setActiveNode] = useState<string | null>(transactionId);

  // Define layout coordinates for clean SVG presentation
  const height = compact ? 220 : 320;
  const width = compact ? 460 : 640;

  const nodes: NetworkNode[] = [
    {
      id: userId,
      type: 'user',
      label: userId,
      sublabel: 'User Baseline ₹5,200',
      x: width * 0.5,
      y: compact ? 35 : 50,
    },
    {
      id: transactionId,
      type: 'transaction',
      label: transactionId,
      sublabel: `₹${amount.toLocaleString('en-IN')}`,
      risk: riskLevel,
      isSuspicious: riskLevel === 'HIGH',
      x: width * 0.5,
      y: compact ? 110 : 160,
    },
    {
      id: deviceId,
      type: 'device',
      label: deviceId,
      sublabel: 'Unrecognized Device',
      isSuspicious: true,
      x: width * 0.2,
      y: compact ? 180 : 260,
    },
    {
      id: merchantId,
      type: 'merchant',
      label: merchantId,
      sublabel: 'High Velocity',
      x: width * 0.5,
      y: compact ? 180 : 260,
    },
    {
      id: location,
      type: 'location',
      label: location,
      sublabel: '420km Distance Anomaly',
      isSuspicious: true,
      x: width * 0.8,
      y: compact ? 180 : 260,
    },
  ];

  const edges: NetworkEdge[] = [
    { from: userId, to: transactionId, label: 'initiated', isSuspicious: false },
    { from: transactionId, to: deviceId, label: 'device_id', isSuspicious: true },
    { from: transactionId, to: merchantId, label: 'merchant', isSuspicious: false },
    { from: transactionId, to: location, label: 'origin', isSuspicious: true },
  ];

  const getNodeColor = (node: NetworkNode) => {
    if (node.isSuspicious || node.risk === 'HIGH') {
      return { fill: '#ef4444', stroke: '#f87171', bg: 'rgba(239, 68, 68, 0.15)' };
    }
    if (node.risk === 'MEDIUM') {
      return { fill: '#f59e0b', stroke: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)' };
    }
    return { fill: '#3b82f6', stroke: '#60a5fa', bg: 'rgba(59, 130, 246, 0.15)' };
  };

  const activeNodeData = nodes.find((n) => n.id === activeNode);

  return (
    <div className="relative w-full rounded-xl bg-slate-950/60 border border-slate-800/60 p-4 select-none overflow-hidden">
      {/* Visual background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

      {/* Header bar */}
      <div className="relative flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">
            Transaction Intelligence Network
          </span>
        </div>
        <span className="text-[11px] font-mono text-slate-500">
          Interactive Signal Mapping
        </span>
      </div>

      {/* SVG Canvas */}
      <div className="relative flex justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-2xl h-auto overflow-visible">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
            </marker>
            <marker
              id="arrow-suspicious"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
          </defs>

          {/* Render Edges */}
          {edges.map((edge, idx) => {
            const fromNode = nodes.find((n) => n.id === edge.from);
            const toNode = nodes.find((n) => n.id === edge.to);

            if (!fromNode || !toNode) return null;

            const isActive = activeNode === fromNode.id || activeNode === toNode.id;
            const isSuspicious = edge.isSuspicious;

            return (
              <g key={idx}>
                {/* Connecting Line */}
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isSuspicious ? '#ef4444' : isActive ? '#3b82f6' : '#334155'}
                  strokeWidth={isSuspicious ? (compact ? 2 : 2.5) : 1.5}
                  strokeDasharray={isSuspicious ? '4,4' : undefined}
                  opacity={isActive ? 1 : 0.5}
                  markerEnd={isSuspicious ? 'url(#arrow-suspicious)' : 'url(#arrow)'}
                />

                {/* Edge Label */}
                {!compact && edge.label && (
                  <text
                    x={(fromNode.x + toNode.x) / 2}
                    y={(fromNode.y + toNode.y) / 2 - 6}
                    fill={isSuspicious ? '#f87171' : '#64748b'}
                    fontSize="9"
                    fontFamily="monospace"
                    textAnchor="middle"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Render Nodes */}
          {nodes.map((node) => {
            const colors = getNodeColor(node);
            const isSelected = activeNode === node.id;
            const radius = node.type === 'transaction' ? (compact ? 22 : 28) : (compact ? 16 : 20);

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer group"
                onClick={() => {
                  setActiveNode(node.id);
                  onSelectNode?.(node.id, node.type);
                }}
              >
                {/* Halo for active/suspicious */}
                {(isSelected || node.isSuspicious) && (
                  <circle
                    r={radius + 8}
                    fill={colors.bg}
                    className="animate-pulse"
                  />
                )}

                {/* Outer Node Circle */}
                <circle
                  r={radius}
                  fill="#0f172a"
                  stroke={colors.stroke}
                  strokeWidth={isSelected ? 3 : 2}
                  className="transition-all duration-200 group-hover:scale-110"
                />

                {/* Inner Dot / Icon */}
                <circle r={compact ? 4 : 5} fill={colors.fill} />

                {/* Node Main Label */}
                <text
                  y={radius + (compact ? 12 : 16)}
                  fill="#e2e8f0"
                  fontSize={compact ? '10' : '11'}
                  fontWeight={node.type === 'transaction' ? '700' : '500'}
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {node.label}
                </text>

                {/* Node Sublabel */}
                {!compact && node.sublabel && (
                  <text
                    y={radius + 28}
                    fill={node.isSuspicious ? '#f87171' : '#94a3b8'}
                    fontSize="9"
                    fontFamily="sans-serif"
                    textAnchor="middle"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Details Footer */}
      {activeNodeData && (
        <div className="relative mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Node:</span>
            <span className="text-slate-200 font-semibold">{activeNodeData.label}</span>
            <span className="text-slate-500">({activeNodeData.type.toUpperCase()})</span>
          </div>
          {activeNodeData.isSuspicious && (
            <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[10px]">
              ANOMALY SIGNAL DETECTED
            </span>
          )}
        </div>
      )}
    </div>
  );
};
