/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { D3Tree } from '../FamilyTree/D3Tree';
import { Person, FamilyData } from '../../types/family';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, User, Heart, BookOpen, Search } from 'lucide-react';

interface ViewerPanelProps {
  data: FamilyData;
}

export const ViewerPanel: React.FC<ViewerPanelProps> = ({ data }) => {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPersons = data.persons.filter(p => 
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full w-full overflow-hidden bg-brand-bg">
      {/* Tree Area */}
      <div className="flex-1 relative">
        <D3Tree data={data} onNodeClick={setSelectedPerson} />
        
        {/* Search Overlay */}
        <div className="absolute top-8 left-8 w-72">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-brand-accent transition-colors" />
            <input
              type="text"
              placeholder="Search ancestors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-brand-card/80 backdrop-blur border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 shadow-2xl transition-all"
            />
            {searchQuery && (
              <div className="absolute top-full left-0 right-0 mt-3 bg-brand-surface rounded-2xl shadow-2xl border border-white/10 max-h-80 overflow-y-auto z-50 p-2">
                {filteredPersons.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPerson(p);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-xl flex items-center gap-4 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-full bg-brand-card flex items-center justify-center text-xs font-bold text-white/80 border border-white/5 group-hover:border-brand-accent/30 transition-colors">
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-brand-accent transition-colors">{p.firstName} {p.lastName}</div>
                      <div className="text-[10px] text-white/40 uppercase tracking-widest">{p.birthDate || 'Unknown birth'}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Sidebar */}
      <AnimatePresence>
        {selectedPerson && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-[320px] border-l border-white/10 flex flex-col bg-brand-surface shadow-2xl z-20"
          >
            <div className="p-8 pb-0 bg-transparent">
              <div className="flex justify-between items-start mb-8">
                <div className="w-16 h-16 bg-brand-card rounded-2xl flex items-center justify-center text-xl font-bold text-brand-accent border border-white/10">
                  {selectedPerson.firstName[0]}{selectedPerson.lastName[0]}
                </div>
                <button
                  onClick={() => setSelectedPerson(null)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/20 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Selected Node</div>
              <h2 className="text-3xl font-serif italic text-white leading-tight mb-8">
                {selectedPerson.firstName}<br />
                <span className="not-italic font-sans font-bold tracking-tight uppercase text-3xl">
                  {selectedPerson.lastName}
                </span>
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-8 pt-0 space-y-10">
              {/* Infobox */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase text-white/30 tracking-wider mb-2">Born</p>
                  <p className="text-xs text-white/80 font-medium">{selectedPerson.birthDate || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-white/30 tracking-wider mb-2">Gender</p>
                  <p className="text-xs text-white/80 font-medium capitalize">{selectedPerson.gender}</p>
                </div>
              </div>

              {/* Bio */}
              <div className="bg-white/5 border border-white/5 rounded-2xl p-5">
                <p className="text-[11px] leading-relaxed text-white/60 font-serif italic">
                  {selectedPerson.bio || 'Known for their enduring legacy within the family history. No specific details recorded.'}
                </p>
              </div>

              {/* Relationships */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/30">Connections</h3>
                  {/* <span className="text-[10px] text-brand-accent cursor-pointer hover:underline uppercase tracking-wider font-bold">View Graph</span> */}
                </div>
                <div className="space-y-3">
                  {data.relationships
                    .filter(r => r.person1Id === selectedPerson.id || r.person2Id === selectedPerson.id)
                    .map(r => {
                      const otherId = r.person1Id === selectedPerson.id ? r.person2Id : r.person1Id;
                      const otherPerson = data.persons.find(p => p.id === otherId);
                      if (!otherPerson) return null;
                      
                      let label = r.type;
                      if (r.type === 'parent') {
                        label = r.person1Id === selectedPerson.id ? 'child' : 'parent';
                      }

                      return (
                        <div 
                          key={r.id} 
                          className="flex items-center justify-between p-4 bg-brand-card border border-white/5 rounded-2xl group cursor-pointer hover:border-brand-accent/20 transition-all shadow-sm"
                          onClick={() => setSelectedPerson(otherPerson)}
                        >
                          <div>
                            <div className="text-xs font-semibold text-white/90 group-hover:text-white">{otherPerson.firstName} {otherPerson.lastName}</div>
                            <div className="text-[10px] text-white/30 uppercase tracking-tighter mt-0.5">{label}</div>
                          </div>
                          <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Search className="w-3 h-3 text-brand-accent" />
                          </div>
                        </div>
                      )
                    })}
                </div>
              </section>

              <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                <button className="w-full bg-white text-brand-bg font-bold text-[10px] uppercase py-4 rounded-xl hover:bg-brand-accent transition-all tracking-[0.2em] shadow-xl">
                  Generate Summary
                </button>
                <p className="text-[9px] text-center text-white/20 italic">Data last synced indexed from local records</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
