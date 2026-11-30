import React, { useState, useEffect } from 'react';
import { Search, X, Briefcase, Users, Building2, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { ApiService } from '../../services/api';
import { Job, Applicant, Client } from '../../types';

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setGlobalSearch, navigate } = useAppStore();
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    if (searchOpen) {
      ApiService.getJobs().then(setJobs);
      ApiService.getApplicants().then(setApplicants);
      ApiService.getClients().then(setClients);
    }
  }, [searchOpen]);

  // Keyboard shortcut listener (Cmd/Ctrl + K and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setGlobalSearch(!searchOpen);
      }
      if (e.key === 'Escape' && searchOpen) {
        setGlobalSearch(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, setGlobalSearch]);

  if (!searchOpen) return null;

  const filteredJobs = query.trim()
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(query.toLowerCase()) ||
          j.skills.some((s) => s.toLowerCase().includes(query.toLowerCase())) ||
          j.client.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 4)
    : [];

  const filteredApplicants = query.trim()
    ? applicants.filter(
        (a) =>
          a.name.toLowerCase().includes(query.toLowerCase()) ||
          a.currentDesignation.toLowerCase().includes(query.toLowerCase()) ||
          a.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 5)
    : [];

  const filteredClients = query.trim()
    ? clients.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())).slice(0, 3)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#080D1C]/60 backdrop-blur-sm transition-opacity duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) setGlobalSearch(false);
      }}
    >
      <div className="glass-elevated w-full max-w-2xl rounded-2xl overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-theme">
          <Search className="w-5 h-5 text-theme-primary dark:text-blue-300 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search candidates, skills (Rust, AWS), jobs, clients..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-theme-ink placeholder:text-theme-muted focus:outline-none border-0 shadow-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-theme-muted hover:text-theme-ink hover:bg-theme-surface-hover transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd
            onClick={() => setGlobalSearch(false)}
            className="px-2 py-1 text-[11px] font-mono bg-theme-bg text-theme-muted border border-theme rounded-lg cursor-pointer hover:text-theme-ink"
          >
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {!query && (
            <div className="py-8 text-center text-xs text-theme-muted">
              <p>Type keywords to search across candidates, job postings, and accounts.</p>
              <div className="mt-3.5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuery('Rust')}
                  className="px-3 py-1.5 bg-theme-surface dark:bg-theme-surface-elevated text-theme-ink border border-theme rounded-xl text-xs font-medium cursor-pointer hover:border-theme-primary hover:text-theme-primary transition-colors"
                >
                  Skill: Rust
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('Architect')}
                  className="px-3 py-1.5 bg-theme-surface dark:bg-theme-surface-elevated text-theme-ink border border-theme rounded-xl text-xs font-medium cursor-pointer hover:border-theme-primary hover:text-theme-primary transition-colors"
                >
                  Title: Architect
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('CloudScale')}
                  className="px-3 py-1.5 bg-theme-surface dark:bg-theme-surface-elevated text-theme-ink border border-theme rounded-xl text-xs font-medium cursor-pointer hover:border-theme-primary hover:text-theme-primary transition-colors"
                >
                  Client: CloudScale
                </button>
              </div>
            </div>
          )}

          {/* Candidates */}
          {filteredApplicants.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-theme-muted uppercase mb-2 px-1">
                Candidates ({filteredApplicants.length})
              </div>
              <div className="space-y-1">
                {filteredApplicants.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      navigate('applicant-detail', a.id);
                      setGlobalSearch(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-theme-surface-hover cursor-pointer transition-colors duration-150"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={a.avatar} alt={a.name} className="w-8 h-8 rounded-full object-cover ring-1 ring-theme-primary/30 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-theme-ink truncate">{a.name}</div>
                        <div className="text-[11px] text-theme-secondary truncate">{a.currentDesignation} · {a.location}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {a.matchScore}% Match
                      </span>
                      <ChevronRight className="w-4 h-4 text-theme-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Jobs */}
          {filteredJobs.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-theme-muted uppercase mb-2 px-1">
                Job Postings ({filteredJobs.length})
              </div>
              <div className="space-y-1">
                {filteredJobs.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => {
                      navigate('job-detail', j.id);
                      setGlobalSearch(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-theme-surface-hover cursor-pointer transition-colors duration-150"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Briefcase className="w-4 h-4 text-theme-primary shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-theme-ink truncate">{j.title}</div>
                        <div className="text-[11px] text-theme-secondary truncate">{j.client} · {j.location}</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold text-theme-ink tabular-nums shrink-0">${j.billRate}/hr</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clients */}
          {filteredClients.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-theme-muted uppercase mb-2 px-1">
                Accounts ({filteredClients.length})
              </div>
              <div className="space-y-1">
                {filteredClients.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      navigate('clients');
                      setGlobalSearch(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-theme-surface-hover cursor-pointer transition-colors duration-150"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Building2 className="w-4 h-4 text-theme-primary shrink-0" />
                      <div className="text-xs font-semibold text-theme-ink truncate">{c.name}</div>
                    </div>
                    <span className="text-xs text-theme-secondary shrink-0">{c.industry}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {query && filteredApplicants.length === 0 && filteredJobs.length === 0 && filteredClients.length === 0 && (
            <div className="py-8 text-center text-xs text-theme-muted">
              No matching candidates, jobs, or accounts found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
