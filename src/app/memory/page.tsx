"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getSkills, getProjects, getExperiences, type Skill, type Project, type Experience } from '@/lib/api';
import { ChartNetworkIcon, SearchIcon, MinusIcon, CompassIcon, XIcon, UserPenIcon } from '@animateicons/react/lucide';

interface GraphNode {
  id: string;
  label: string;
  sublabel: string;
  type: string;
  category: 'skill' | 'project' | 'experience';
}

export default function MemoryPage() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    async function load() {
      try {
        const [skills, projects, experiences] = await Promise.all([
          getSkills().catch(() => [] as Skill[]),
          getProjects().catch(() => [] as Project[]),
          getExperiences().catch(() => [] as Experience[]),
        ]);

        const graphNodes: GraphNode[] = [
          ...(skills || []).map(s => ({
            id: `skill-${s.id}`,
            label: s.name,
            sublabel: s.level,
            type: 'Skill Node',
            category: 'skill' as const,
          })),
          ...(projects || []).map(p => ({
            id: `project-${p.id}`,
            label: p.title,
            sublabel: p.status,
            type: 'Project Node',
            category: 'project' as const,
          })),
          ...(experiences || []).map(e => ({
            id: `exp-${e.id}`,
            label: e.title,
            sublabel: e.company,
            type: 'Experience Node',
            category: 'experience' as const,
          })),
        ];

        setNodes(graphNodes);
      } catch {
        setError('Failed to load memory graph data');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredNodes = filter === 'all' ? nodes : nodes.filter(n => n.category === filter);
  const currentNode = selectedNode ? nodes.find(n => n.id === selectedNode) : null;

  const getNodePosition = (index: number, total: number) => {
    if (total === 0) return { x: 50, y: 50 };
    const radius = Math.min(30, 15 + total * 2);
    const angle = (2 * Math.PI * index) / total - Math.PI / 2;
    return {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * Math.sin(angle),
    };
  };

  if (loading) {
    return (
      <InternalLayout title="Memory Graph" description="Explore the interconnected web of your professional identity.">
        <div className="flex items-center justify-center h-[calc(100vh-250px)]">
          <p className="text-on-surface-variant font-body-lg">Loading memory graph...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Memory Graph" description="Explore the interconnected web of your professional identity.">
        <div className="flex items-center justify-center h-[calc(100vh-250px)]">
          <p className="text-error font-body-lg">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Memory Graph"
      description="Explore the interconnected web of your professional identity."
    >
      <div className="flex-1 relative h-[calc(100vh-250px)] overflow-hidden bg-surface-container-low rounded-3xl border-2 border-primary">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '40px 40px' }}
        />

        {filteredNodes.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <span className="material-symbols-outlined text-6xl text-outline-variant">hub</span>
            <p className="text-on-surface-variant font-body-lg text-center max-w-md">
              No nodes in your memory graph yet. Add skills, projects, and experiences to build your professional knowledge graph.
            </p>
          </div>
        ) : (
          <svg className="absolute inset-0 w-full h-full">
            {filteredNodes.map((node, idx) => {
              const pos = getNodePosition(idx, filteredNodes.length);
              return (
                <line
                  key={`edge-${node.id}`}
                  x1="50%"
                  y1="50%"
                  x2={`${pos.x}%`}
                  y2={`${pos.y}%`}
                  stroke="var(--color-outline-variant)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              );
            })}

            <g className="cursor-pointer" transform="translate(50%, 50%)">
              <circle r="20" fill="black" stroke="black" strokeWidth="2" />
              <text dy="5" textAnchor="middle" fill="white" className="text-xs pointer-events-none">core</text>
            </g>

            {filteredNodes.map((node, idx) => {
              const pos = getNodePosition(idx, filteredNodes.length);
              const isSelected = selectedNode === node.id;
              const fill = node.category === 'project' ? 'black' : 'white';
              const textFill = node.category === 'project' ? 'white' : 'black';
              return (
                <g
                  key={node.id}
                  className="cursor-pointer transition-all duration-300"
                  onClick={() => setSelectedNode(isSelected ? null : node.id)}
                  transform={`translate(${pos.x}%, ${pos.y}%)`}
                >
                  <circle r="28" fill={fill} stroke="black" strokeWidth={isSelected ? 3 : 2} />
                  <text dy="4" textAnchor="middle" fill={textFill} className="text-[10px] pointer-events-none">
                    {node.label.length > 12 ? node.label.slice(0, 12) + '…' : node.label}
                  </text>
                  <text y="44" textAnchor="middle" fill="black" className="text-xs font-bold pointer-events-none">
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        <div className="absolute bottom-8 left-8 flex gap-4">
          <div className="bg-surface border-2 border-primary rounded-full flex p-1 shadow-brutal">
            <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary-container transition-colors">
              <span className="material-symbols-outlined">zoom_in</span>
            </button>
            <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary-container transition-colors border-l-2 border-transparent">
              <span className="material-symbols-outlined">zoom_out</span>
            </button>
            <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary-container transition-colors border-l-2 border-transparent">
              <span className="material-symbols-outlined">my_location</span>
            </button>
          </div>
        </div>

        <div className="absolute top-6 left-8 flex gap-3 flex-wrap max-w-lg">
          {[
            { key: 'all', label: 'All Nodes' },
            { key: 'project', label: 'Projects' },
            { key: 'skill', label: 'Skills' },
            { key: 'experience', label: 'Experiences' },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => setFilter(pill.key)}
              className={`px-4 py-2 rounded-full font-label-md text-label-md border-2 border-primary cursor-pointer transition-shadow ${
                filter === pill.key ? 'bg-primary text-on-primary' : 'bg-surface text-primary hover:shadow-brutal'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <aside className={`absolute top-0 right-0 h-full w-96 bg-surface border-l-2 border-primary transition-transform duration-300 ease-in-out flex flex-col overflow-hidden z-30 ${currentNode ? 'translate-x-0' : 'translate-x-full'}`}>
          {currentNode && (
            <>
              <div className="p-6 border-b-2 border-primary flex justify-between items-start bg-surface-container-low">
                <div>
                  <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-label-md text-xs uppercase tracking-widest border border-primary mb-3 inline-block">
                    {currentNode.type}
                  </span>
                  <h3 className="font-headline-lg text-2xl font-bold text-primary leading-tight">{currentNode.label}<br/>{currentNode.sublabel}</h3>
                </div>
                <button
                  className="p-2 bg-surface border-2 border-primary rounded-full hover:shadow-brutal transition-all"
                  onClick={() => setSelectedNode(null)}
                >
                  <span className="material-symbols-outlined text-primary">close</span>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-container-lowest p-4 rounded-2xl border-2 border-primary shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <p className="font-label-md text-xs text-secondary uppercase mb-1">Category</p>
                    <p className="font-body-md font-bold text-primary capitalize">{currentNode.category}</p>
                  </div>
                  <div className="bg-surface-container-lowest p-4 rounded-2xl border-2 border-primary shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <p className="font-label-md text-xs text-secondary uppercase mb-1">Status</p>
                    <p className="font-body-md font-bold text-primary">{currentNode.sublabel || 'Active'}</p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-t-2 border-primary bg-surface">
                <button className="w-full bg-surface text-primary border-2 border-primary py-3 rounded-full font-label-md text-label-md uppercase tracking-widest hover:bg-primary hover:text-on-primary hover:shadow-brutal transition-all flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined">edit</span>
                  Edit Node Metadata
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </InternalLayout>
  );
}
