/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Person, Relationship, FamilyData, RelationshipType } from '../../types/family';
import { Plus, Trash2, Link as LinkIcon, UserPlus, Save, ArrowLeft, LayoutDashboard, X, Search } from 'lucide-react';

interface AdminPanelProps {
  data: FamilyData;
  onAddPerson: (p: Omit<Person, 'id'>) => void;
  onUpdatePerson: (id: string, p: Partial<Person>) => void;
  onDeletePerson: (id: string) => void;
  onAddRelationship: (r: Omit<Relationship, 'id'>) => void;
  onDeleteRelationship: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  data, 
  onAddPerson, 
  onUpdatePerson, 
  onDeletePerson,
  onAddRelationship,
  onDeleteRelationship
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [relFrom, setRelFrom] = useState<string | null>(null);
  const [relTo, setRelTo] = useState<string | null>(null);
  const [relSearch, setRelSearch] = useState('');

  const emptyPerson = {
    firstName: '',
    lastName: '',
    gender: 'other' as const,
    isLiving: true,
    birthDate: '',
    deathDate: '',
    bio: '',
    photoUrl: ''
  };

  const [formData, setFormData] = useState<Omit<Person, 'id'>>(emptyPerson);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdatePerson(editingId, formData);
      setEditingId(null);
    } else {
      onAddPerson(formData);
      setIsAdding(false);
    }
    setFormData(emptyPerson);
  };

  const startEdit = (p: Person) => {
    setEditingId(p.id);
    setFormData(p);
    setIsAdding(false);
  };

  const createRel = (type: RelationshipType) => {
    if (relFrom && relTo) {
      if (type === 'child') {
        onAddRelationship({
          person1Id: relTo,
          person2Id: relFrom,
          type: 'parent'
        });
      } else {
        onAddRelationship({
          person1Id: relFrom,
          person2Id: relTo,
          type
        });
      }
      setRelFrom(null);
      setRelTo(null);
      setRelSearch('');
    }
  };

  const sourcePerson = data.persons.find(p => p.id === relFrom);
  const targetPerson = data.persons.find(p => p.id === relTo);
  const filteredRelPersons = data.persons.filter(p => 
    p.id !== relFrom && 
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(relSearch.toLowerCase())
  );

  return (
    <div className="flex h-full bg-brand-bg overflow-hidden">
      {/* List Sidebar */}
      <aside className="w-80 border-r border-white/10 flex flex-col bg-brand-surface">
        <div className="p-6 pb-4 flex justify-between items-center">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Registry</h2>
          <button 
            onClick={() => { setIsAdding(true); setEditingId(null); setFormData(emptyPerson); }}
            className="p-2 bg-brand-accent text-brand-bg rounded-lg hover:bg-white hover:text-brand-bg transition-all shadow-lg shadow-brand-accent/10"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {data.persons.sort((a,b) => a.lastName.localeCompare(b.lastName)).map(p => (
            <div 
              key={p.id}
              className={`group flex items-center justify-between p-4 rounded-2xl transition-all cursor-pointer border ${
                editingId === p.id 
                  ? 'bg-brand-accent border-brand-accent text-brand-bg' 
                  : 'bg-white/5 border-transparent hover:border-white/10 hover:bg-white/[0.07]'
              }`}
              onClick={() => startEdit(p)}
            >
              <div className="flex items-center gap-4">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                  editingId === p.id 
                    ? 'bg-brand-bg/20 border-brand-bg/10 text-brand-bg' 
                    : 'bg-brand-card border-white/5 text-white/60'
                }`}>
                  {p.firstName[0]}{p.lastName[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold">{p.firstName} {p.lastName}</div>
                  <div className={`text-[10px] uppercase tracking-widest mt-0.5 ${editingId === p.id ? 'text-brand-bg/60' : 'text-white/30'}`}>
                    {p.birthDate ? p.birthDate.split('-')[0] : 'Unknown'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); setRelFrom(p.id); }}
                  className={`p-1.5 rounded-lg transition-colors ${editingId === p.id ? 'hover:bg-brand-bg/10 text-brand-bg/60 hove:text-brand-bg' : 'hover:bg-white/10 text-white/30 hover:text-white'}`}
                >
                  <LinkIcon className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeletePerson(p.id); }}
                  className={`p-1.5 rounded-lg transition-colors ${editingId === p.id ? 'hover:bg-red-900/20 text-red-900/60 hover:text-red-900' : 'hover:bg-red-500/10 text-red-400 hover:text-red-500'}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Editor Area */}
      <div className="flex-1 overflow-y-auto bg-brand-bg relative bg-radial-dot">
        {/* Relationship overlay */}
        {relFrom && (
          <div className="absolute inset-0 bg-brand-bg/80 backdrop-blur-xl z-50 flex items-center justify-center p-8">
            <div className="bg-brand-card rounded-[40px] shadow-2xl p-12 max-w-2xl w-full border border-white/10 animate-in fade-in zoom-in duration-500">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <div className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.3em] mb-2">Relationship Builder</div>
                  <h3 className="text-3xl font-serif italic text-white leading-tight">Connecting {sourcePerson?.firstName}</h3>
                </div>
                <button 
                  onClick={() => { setRelFrom(null); setRelTo(null); setRelSearch(''); }} 
                  className="p-3 hover:bg-white/5 rounded-2xl transition-colors text-white/20 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {!relTo ? (
                <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-white/5 border border-white/5 p-8 rounded-[32px]">
                    <p className="text-sm text-white/50 mb-6 font-medium leading-relaxed">
                      Who would you like to connect <span className="text-brand-accent font-bold">{sourcePerson?.firstName}</span> with? Find them in our historical registry below.
                    </p>
                    <div className="relative mb-6">
                      <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Search by first or last name..."
                        value={relSearch}
                        onChange={(e) => setRelSearch(e.target.value)}
                        className="w-full pl-12 pr-6 py-5 bg-brand-bg border border-white/10 rounded-2xl text-white placeholder-white/10 focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all shadow-inner"
                      />
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                      {filteredRelPersons.length > 0 ? (
                        filteredRelPersons.map(p => (
                          <button
                            key={p.id}
                            onClick={() => setRelTo(p.id)}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] hover:bg-white/5 border border-transparent hover:border-brand-accent/20 transition-all group"
                          >
                            <div className="flex items-center gap-5">
                              <div className="w-10 h-10 rounded-full bg-brand-card border border-white/5 flex items-center justify-center text-[10px] font-bold text-white/40 group-hover:text-brand-accent transition-colors">
                                {p.firstName[0]}{p.lastName[0]}
                              </div>
                              <div className="text-sm font-semibold text-white/70 group-hover:text-white">{p.firstName} {p.lastName}</div>
                            </div>
                            <div className="text-[10px] uppercase tracking-widest text-white/20 group-hover:text-brand-accent font-bold">Select Relative</div>
                          </button>
                        ))
                      ) : (
                        <div className="py-16 text-center text-white/20 italic text-xs border-2 border-dashed border-white/5 rounded-3xl">
                          No matches found in the Registry.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-12 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center gap-6 p-8 bg-brand-accent/5 border border-brand-accent/10 rounded-[32px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                      <LinkIcon className="w-24 h-24 text-brand-accent" />
                    </div>
                    <div className="flex -space-x-4 relative">
                      <div className="w-16 h-16 rounded-2xl bg-brand-card border border-brand-accent/30 flex items-center justify-center text-xl font-bold text-brand-accent shadow-2xl z-10">
                        {sourcePerson?.firstName[0]}
                      </div>
                      <div className="w-16 h-16 rounded-2xl bg-brand-card border border-white/10 flex items-center justify-center text-xl font-bold text-white/40 shadow-2xl">
                        {targetPerson?.firstName[0]}
                      </div>
                    </div>
                    <div className="relative">
                      <div className="text-[10px] text-brand-accent font-bold uppercase tracking-[0.2em] mb-1">Defined Path</div>
                      <div className="text-lg font-bold text-white">{sourcePerson?.firstName} & {targetPerson?.firstName}</div>
                      <button onClick={() => setRelTo(null)} className="text-[10px] text-white/30 font-bold uppercase tracking-widest hover:text-brand-accent transition-colors mt-1 block">Change Relative</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    {[
                      { type: 'parent', label: 'Parent Of', desc: `${sourcePerson?.firstName} is the parent of ${targetPerson?.firstName}` },
                      { type: 'child', label: 'Child Of', desc: `${sourcePerson?.firstName} is the child of ${targetPerson?.firstName}` },
                      { type: 'spouse', label: 'Spouse/Marriage', desc: `${sourcePerson?.firstName} and ${targetPerson?.firstName} are married` },
                      { type: 'partner', label: 'Partner/Domestic', desc: `${sourcePerson?.firstName} and ${targetPerson?.firstName} are partners` },
                      { type: 'sibling', label: 'Sibling/Relative', desc: `${sourcePerson?.firstName} and ${targetPerson?.firstName} share lineage` },
                    ].map((bond) => (
                      <button
                        key={bond.type}
                        onClick={() => createRel(bond.type as RelationshipType)}
                        className="p-8 text-left rounded-[32px] bg-white/5 hover:bg-white hover:text-brand-bg border border-white/5 hover:border-white transition-all group shadow-xl relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                          <Plus className="w-8 h-8" />
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent group-hover:text-brand-bg/60 mb-3">{bond.label}</div>
                        <div className="text-xs leading-relaxed text-white/60 group-hover:text-brand-bg/90 font-medium">{bond.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form area */}
        {(isAdding || editingId) ? (
          <div className="max-w-xl mx-auto py-20 px-8">
            <header className="mb-12">
              <div className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Registry Editor</div>
              <h2 className="text-4xl font-serif italic text-white leading-tight">
                {editingId ? 'Edit Historical Record' : 'Create New Profile'}
              </h2>
            </header>
            
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 ml-1">First Name</label>
                  <input
                    required
                    type="text"
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                    className="w-full px-5 py-3.5 bg-brand-surface border border-white/10 rounded-2xl text-white placeholder-white/20 focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all"
                    placeholder="Enter name..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 ml-1">Last Name</label>
                  <input
                    required
                    type="text"
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                    className="w-full px-5 py-3.5 bg-brand-surface border border-white/10 rounded-2xl text-white placeholder-white/20 focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all"
                    placeholder="Enter surname..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 ml-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={e => setFormData({...formData, birthDate: e.target.value})}
                    className="w-full px-5 py-3.5 bg-brand-surface border border-white/10 rounded-2xl text-white focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all [color-scheme:dark]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 ml-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({...formData, gender: e.target.value as any})}
                    className="w-full px-5 py-3.5 bg-brand-surface border border-white/10 rounded-2xl text-white focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all cursor-pointer"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 ml-1">Biographical Details</label>
                <textarea
                  rows={5}
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  className="w-full px-5 py-3.5 bg-brand-surface border border-white/10 rounded-2xl text-white placeholder-white/20 focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent/40 outline-none transition-all font-serif italic text-lg leading-relaxed"
                  placeholder="Record their journey through life..."
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="submit"
                  className="flex-1 bg-white text-brand-bg font-bold text-xs uppercase py-4 rounded-2xl hover:bg-brand-accent hover:shadow-2xl hover:shadow-brand-accent/20 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-3 tracking-[0.2em]"
                >
                  <Save className="w-4 h-4" />
                  {editingId ? 'Update Record' : 'Add to Lineage'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setIsAdding(false); setFormData(emptyPerson); }}
                  className="px-8 py-4 bg-transparent border border-white/10 text-white/60 font-bold text-xs uppercase rounded-2xl hover:bg-white/5 hover:text-white transition-all tracking-[0.1em]"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Current Relationships for Editing */}
            {editingId && (
              <div className="mt-20 pt-16 border-t border-white/10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-accent/40">Established Bonds</h3>
                  <button 
                    onClick={() => setRelFrom(editingId)}
                    className="text-[10px] font-bold text-brand-accent uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" /> New Connection
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.relationships
                    .filter(r => r.person1Id === editingId || r.person2Id === editingId)
                    .map(r => {
                      const otherId = r.person1Id === editingId ? r.person2Id : r.person1Id;
                      const otherPerson = data.persons.find(p => p.id === otherId);
                      return (
                        <div key={r.id} className="flex items-center justify-between p-5 bg-brand-surface rounded-[24px] border border-white/5 shadow-xl group">
                          <div>
                            <div className="text-sm font-semibold text-white/90">{otherPerson?.firstName} {otherPerson?.lastName}</div>
                            <div className="text-[10px] text-brand-accent/50 uppercase tracking-widest mt-0.5 font-bold">{r.type}</div>
                          </div>
                          <button 
                            onClick={() => onDeleteRelationship(r.id)}
                            className="p-2.5 text-white/10 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    })}
                  {data.relationships.filter(r => r.person1Id === editingId || r.person2Id === editingId).length === 0 && (
                    <div className="col-span-2 text-center py-16 border-2 border-dashed border-white/5 rounded-[32px] bg-white/[0.02]">
                      <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-white/10">
                        <LinkIcon className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-white/30 font-medium italic">No connections recorded for this identity.</p>
                      <button onClick={() => setRelFrom(editingId)} className="text-[10px] font-bold text-brand-accent uppercase tracking-[0.2em] mt-4 hover:text-white transition-colors">Generate first bond</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-center p-8">
            <div className="max-w-sm">
              <div className="w-20 h-20 bg-brand-card rounded-3xl shadow-2xl border border-white/10 flex items-center justify-center mx-auto mb-8 text-brand-accent shadow-brand-accent/5">
                <LayoutDashboard className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-serif italic text-white mb-4 leading-tight">Lineage Maintenance</h3>
              <p className="text-sm text-white/40 leading-relaxed font-medium">
                Select an entry from the registry panel to audit their record, or initiate a new identity to expand the reaches of history.
              </p>
              <button 
                onClick={() => setIsAdding(true)}
                className="mt-10 px-8 py-3.5 bg-brand-accent/10 text-brand-accent border border-brand-accent/20 font-bold text-[10px] uppercase rounded-xl hover:bg-brand-accent hover:text-brand-bg transition-all tracking-[0.2em]"
              >
                Create New Entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
