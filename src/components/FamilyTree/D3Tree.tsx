/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { FamilyData, Person, Relationship } from '../../types/family';

interface D3TreeProps {
  data: FamilyData;
  onNodeClick: (person: Person) => void;
}

export const D3Tree: React.FC<D3TreeProps> = ({ data, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.persons.length) return;

    const width = containerRef.current?.clientWidth || 800;
    const height = containerRef.current?.clientHeight || 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Initial transform to center
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.8));

    // For a simple visualization, we will use a force layout
    // but try to organize by generation (vertical Y)
    
    // 1. Calculate generations (naive approach for demo)
    const generations: Record<string, number> = {};
    const personIds = new Set(data.persons.map(p => p.id));
    
    // Filter relationships to ensure both persons exist
    const validParentRelationships = data.relationships.filter(r => 
      r.type === 'parent' && personIds.has(r.person1Id) && personIds.has(r.person2Id)
    );

    const rootNodes = data.persons.filter(p => !validParentRelationships.find(r => r.person2Id === p.id));
    
    const assignGeneration = (id: string, gen: number) => {
      if (generations[id] !== undefined && generations[id] >= gen) return;
      generations[id] = gen;
      validParentRelationships
        .filter(r => r.person1Id === id)
        .forEach(r => assignGeneration(r.person2Id, gen + 1));
    };

    rootNodes.forEach(p => assignGeneration(p.id, 0));

    // Prepare copies for D3 mutation
    const nodes = data.persons.map(p => ({ ...p }));
    const links = validParentRelationships.map(r => ({
      ...r,
      source: r.person1Id,
      target: r.person2Id
    }));

    // Force Simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links as any).id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-800))
      .force('x', d3.forceX(0).strength(0.1))
      .force('y', d3.forceY((d: any) => (generations[d.id] || 0) * 200 - 150).strength(1))
      .force('collision', d3.forceCollide().radius(80));

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#A58F72')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.3)
      .attr('marker-end', 'url(#arrowhead)');

    // Nodes
    const node = g.append('g')
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .on('click', (event, d) => onNodeClick(d as Person));

    // Card background
    node.append('rect')
      .attr('width', 130)
      .attr('height', 160)
      .attr('x', -65)
      .attr('y', -80)
      .attr('rx', 12)
      .attr('fill', '#1E1E21')
      .attr('stroke', d => {
        const p = d as Person;
        return p.id === '1' ? '#A58F72' : 'rgba(255, 255, 255, 0.05)'; // Highlight root/first as example of design
      })
      .attr('stroke-width', d => (d as Person).id === '1' ? 2 : 1)
      .attr('class', 'shadow-2xl shadow-brand-accent/10 transition-colors');

    // Avatar Circle
    node.append('circle')
      .attr('cx', 0)
      .attr('cy', -35)
      .attr('r', 24)
      .attr('fill', '#27272A')
      .attr('stroke', 'rgba(255, 255, 255, 0.1)');

    // Name text
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '15')
      .attr('class', 'font-sans font-bold text-[11px] fill-white leading-tight')
      .text(d => {
        const p = d as Person;
        return `${p.firstName} ${p.lastName}`;
      });

    // Detail text
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '35')
      .attr('class', 'font-sans text-[9px] fill-white/40 uppercase tracking-widest')
      .text(d => {
        const p = d as Person;
        return p.birthDate ? `${p.birthDate.split('-')[0]} — ${p.deathDate ? p.deathDate.split('-')[0] : 'Present'}` : 'Unknown';
      });

    // Update positions
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Arrowhead marker
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 75)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', '#A58F72')
      .attr('opacity', 0.5)
      .style('stroke', 'none');

    return () => simulation.stop();
  }, [data, onNodeClick]);

  return (
    <div ref={containerRef} className="w-full h-full bg-brand-bg bg-radial-dot relative overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" />
      <div className="absolute bottom-8 left-8 flex flex-col gap-2">
        <div className="bg-brand-card border border-white/10 rounded-lg flex flex-col overflow-hidden shadow-xl">
          <button className="p-3 hover:bg-white/5 text-white/60 transition-colors">+</button>
          <div className="h-[1px] bg-white/10 w-full"></div>
          <button className="p-3 hover:bg-white/5 text-white/60 transition-colors">−</button>
        </div>
      </div>
      <div className="absolute bottom-8 right-8 bg-brand-card/80 backdrop-blur border border-white/10 p-3 rounded-lg text-[10px] text-white/40 font-medium uppercase tracking-widest shadow-xl">
        Zoom to scroll • Drag to pan
      </div>
    </div>
  );
};
