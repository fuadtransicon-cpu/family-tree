/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useFamilyStore } from './store/familyStore';
import { AdminPanel } from './components/Admin/AdminPanel';
import { ViewerPanel } from './components/Viewer/ViewerPanel';
import { LayoutDashboard, Users, TreeDeciduous, Info } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'viewer' | 'admin'>('viewer');
  const familyStore = useFamilyStore();

  return (
    <div className="flex flex-col h-screen bg-brand-bg text-brand-text">
      {/* Top Navigation */}
      <header className="h-16 bg-brand-bg/80 backdrop-blur-md border-b border-brand-border flex items-center justify-between px-8 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-accent rounded flex items-center justify-center shadow-lg shadow-brand-accent/20">
            <div className="w-4 h-4 border-2 border-brand-bg rounded-full"></div>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">
              AncestryNode <span className="text-brand-accent font-normal">/ Family Tree</span>
            </h1>
          </div>
        </div>

        <nav className="flex items-center gap-1 p-1 bg-white/5 rounded-lg">
          <button
            onClick={() => setView('viewer')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
              view === 'viewer' 
                ? 'bg-brand-accent text-brand-bg' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            Viewer Mode
          </button>
          <button
            onClick={() => setView('admin')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
              view === 'admin' 
                ? 'bg-brand-accent text-brand-bg' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            Admin View
          </button>
        </nav>

        <div className="flex items-center gap-6">
          <div className="h-4 w-[1px] bg-white/10"></div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-500 border border-white/20"></div>
            <span className="text-xs font-medium text-white/80">Elias Sterling</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden">
        {view === 'viewer' ? (
          <ViewerPanel data={familyStore.data} />
        ) : (
          <AdminPanel 
            data={familyStore.data}
            onAddPerson={familyStore.addPerson}
            onUpdatePerson={familyStore.updatePerson}
            onDeletePerson={familyStore.deletePerson}
            onAddRelationship={familyStore.addRelationship}
            onDeleteRelationship={familyStore.deleteRelationship}
          />
        )}
      </main>
    </div>
  );
}
