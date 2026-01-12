
import React, { useState, useEffect } from 'react';
import ProjectForm from './components/ProjectForm';
import ProjectCard from './components/ProjectCard';
import LandingPage from './components/LandingPage';
import AuthForm from './components/AuthForm';
import { generateProjectIdeas } from './services/geminiService';
import { auth, saveHistoryToCloud, fetchHistoryFromCloud, clearCloudHistory, deleteHistoryItemFromCloud } from './services/firebaseService';
import { onAuthStateChanged, signOut } from "firebase/auth";
import { GeneratorOptions, ProjectIdea, HistoryItem } from './types';
import { 
  Layout, 
  Plus, 
  Trash2, 
  Box, 
  ChevronRight,
  Menu,
  X,
  RefreshCw,
  LogIn,
  LogOut,
  AlertCircle,
  Check,
  XCircle,
  Bookmark,
  ShieldCheck
} from 'lucide-react';

type ViewState = 'landing' | 'home' | 'results' | 'auth';

const App: React.FC = () => {
  const [ideas, setIdeas] = useState<ProjectIdea[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [lastOptions, setLastOptions] = useState<GeneratorOptions | null>(null);
  const [view, setView] = useState<ViewState>('landing');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Sync with Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsLoggedIn(true);
        setUserId(user.uid);
        setUserEmail(user.email);
        const cloudData = await fetchHistoryFromCloud(user.uid);
        setHistory(cloudData);
      } else {
        setIsLoggedIn(false);
        setUserId(null);
        setUserEmail(null);
        setHistory([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGenerate = async (options: GeneratorOptions) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    setLoading(true);
    setError(null);
    setLastOptions(options);
    try {
      const generatedIdeas = await generateProjectIdeas(options);
      setIdeas(generatedIdeas);
      setView('results');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (lastOptions) {
      handleGenerate(lastOptions);
    }
  };

  const handleLoginSuccess = (email: string) => {
    setView('home');
    setError(null);
    setShowLoginModal(false);
  };

  const handleToggleFavorite = async (project: ProjectIdea, shouldSave: boolean) => {
    if (!userId) {
      setError("Please sign in to save projects.");
      return false;
    }

    if (shouldSave) {
      try {
        const newItem = {
          timestamp: Date.now(),
          options: lastOptions || { industry: 'Web Application', complexity: 'Advanced', focusArea: 'Modern Tech' } as any,
          ideas: [project]
        };
        const savedId = await saveHistoryToCloud(userId, newItem);
        const historyEntry = { ...newItem, id: savedId };
        setHistory(prev => [historyEntry, ...prev].slice(0, 20));
        return true;
      } catch (err) {
        console.error("Failed to save favorite:", err);
        setError("Failed to save project.");
        return false;
      }
    } else {
      const existingItem = history.find(h => h.ideas[0]?.title === project.title);
      if (existingItem) {
        try {
          await deleteHistoryItemFromCloud(existingItem.id);
          setHistory(prev => prev.filter(h => h.id !== existingItem.id));
          if (activeHistoryId === existingItem.id) setActiveHistoryId(null);
          return true;
        } catch (err) {
          console.error("Failed to remove favorite:", err);
          setError("Failed to remove project.");
          return false;
        }
      }
    }
    return false;
  };

  const handleSidebarDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteHistoryItemFromCloud(id);
      setHistory(prev => prev.filter(h => h.id !== id));
      if (activeHistoryId === id) setActiveHistoryId(null);
      setDeletingId(null);
    } catch (err) {
      console.error("Failed to remove item:", err);
      setError("Failed to remove project.");
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    if (deletingId) return; 
    setIdeas(item.ideas);
    setActiveHistoryId(item.id);
    setLastOptions(item.options);
    setView('results');
    setIsMobileMenuOpen(false);
  };

  const handleNewProject = () => {
    setView('home');
    setActiveHistoryId(null);
    setIdeas([]);
    setError(null);
    setIsMobileMenuOpen(false);
  };

  const executeLogout = async () => {
    try {
      await signOut(auth);
      setView('landing');
      setShowLogoutConfirm(false);
    } catch (e) {
      console.error("Logout error", e);
    }
  };

  const executeClearAll = async () => {
    if (userId) {
      try {
        await clearCloudHistory(userId);
        setHistory([]);
        setShowClearAllConfirm(false);
        handleNewProject();
      } catch (err) {
        console.error("Failed to clear all:", err);
        setError("Failed to clear projects.");
      }
    }
  };

  if (view === 'landing') {
    return <LandingPage onStart={() => setView('home')} />;
  }

  return (
    <div className="app-layout">
      {/* Modals & Overlays */}
      {showLoginModal && (
        <>
          <div className="modal-overlay" onClick={() => setShowLoginModal(false)} />
          <div className="centered-modal-container">
            <div className="modal-window animate-fade-in">
              <div className="modal-header">
                <div className="modal-title-group">
                  <ShieldCheck size={20} className="text-primary" />
                  <h3>Sign In Required</h3>
                </div>
                <button className="modal-close-btn" onClick={() => setShowLoginModal(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body">
                <p>You need to be logged in to generate project concepts and to save them.</p>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn-modal-secondary" 
                  onClick={() => setShowLoginModal(false)}
                >
                  Close
                </button>
                <button 
                  className="btn-modal-primary" 
                  onClick={() => {
                    setView('auth');
                    setShowLoginModal(false);
                  }}
                >
                  <LogIn size={16} /> Login Now
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
            <div className="brand" onClick={handleNewProject}>
            <div className="brand-icon">
                <Box color="white" size={20} />
            </div>
            <div className="brand-text">
                <h1>DevArchitect</h1>
                <p>Project Builder</p>
            </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>SAVED PROJECTS</span>
            {isLoggedIn && history.length > 0 && (
                <div className="clear-all-zone">
                  {showClearAllConfirm ? (
                    <div className="inline-confirm-row animate-fade-in" style={{ gap: '0.25rem' }}>
                      <button className="text-accent" onClick={executeClearAll} title="Confirm Clear All"><Check size={14}/></button>
                      <button className="text-muted" onClick={() => setShowClearAllConfirm(false)} title="Cancel"><XCircle size={14}/></button>
                    </div>
                  ) : (
                    <button 
                        onClick={() => setShowClearAllConfirm(true)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        title="Clear All Saved Projects"
                    >
                        <Trash2 size={14} color="#71717a" />
                    </button>
                  )}
                </div>
            )}
            </div>
        </div>

        <div className="history-container">
            {!isLoggedIn ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <LogIn size={24} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                    <p>Login to see your saved projects.</p>
                </div>
            ) : history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <Bookmark size={24} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                    <p>No saved projects yet.</p>
                </div>
            ) : (
                <div className="history-list">
                    {history.map((item) => (
                        <div 
                            key={item.id} 
                            className={`history-item ${activeHistoryId === item.id ? 'active' : ''}`}
                            onClick={() => loadFromHistory(item)}
                        >
                            <Layout size={16} className="flex-shrink-0" />
                            <div className="history-info">
                                <span className="history-title">{item.ideas[0]?.title}</span>
                                <span className="history-date">
                                    {new Date(item.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="history-actions">
                                {deletingId === item.id ? (
                                    <div className="inline-confirm-row">
                                        <button className="text-accent" onClick={(e) => handleSidebarDelete(item.id, e)} title="Confirm Delete"><Check size={14}/></button>
                                        <button className="text-muted" onClick={(e) => { e.stopPropagation(); setDeletingId(null); }} title="Cancel"><XCircle size={14}/></button>
                                    </div>
                                ) : (
                                    <button 
                                      className="delete-item-btn" 
                                      onClick={(e) => { e.stopPropagation(); setDeletingId(item.id); }}
                                      title="Delete Project"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                )}
                                {activeHistoryId === item.id && !deletingId && <ChevronRight size={14} />}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        
        <div className="sidebar-footer">
            {isLoggedIn ? (
               <div className="logout-zone">
                  {showLogoutConfirm ? (
                    <div className="logout-confirm-box animate-fade-in">
                        <p className="logout-prompt">Ready to leave?</p>
                        <div className="logout-actions">
                            <button className="confirm-logout-btn" onClick={executeLogout}>
                                <Check size={14} /> Yes
                            </button>
                            <button className="cancel-logout-btn" onClick={() => setShowLogoutConfirm(false)}>
                                <XCircle size={14} /> No
                            </button>
                        </div>
                    </div>
                  ) : (
                    <div className="history-item" onClick={() => setShowLogoutConfirm(true)}>
                        <LogOut size={16} />
                        <div className="history-info">
                            <span className="history-title">Logout</span>
                            <span className="history-date">{userEmail}</span>
                        </div>
                    </div>
                  )}
               </div>
            ) : (
              <div className="history-item" onClick={() => setView('auth')}>
                  <LogIn size={16} />
                  <div className="history-info">
                      <span className="history-title">Sign In</span>
                      <span className="history-date">Account & Saved Projects</span>
                  </div>
              </div>
            )}
        </div>
      </aside>

      <main className="main-content">
        <div className="top-bar">
            <button className="mobile-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div></div>
            {view === 'results' && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                   <button 
                      className="btn-new" 
                      onClick={handleRegenerate} 
                      disabled={loading}
                      title="Regenerate"
                    >
                      <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                      {loading ? 'Building...' : 'Regenerate'}
                   </button>
                   <button className="btn-new" onClick={handleNewProject}>
                       <Plus size={16} /> New Project
                   </button>
                </div>
            )}
        </div>

        {error && (
            <div style={{ 
                background: 'rgba(220, 38, 38, 0.1)', 
                border: '1px solid rgba(220, 38, 38, 0.2)', 
                padding: '1rem', 
                borderRadius: '8px',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                color: '#fca5a5'
            }}>
                <AlertCircle size={20} />
                <div style={{ flex: 1 }}>{error}</div>
            </div>
        )}

        {view === 'auth' && (
          <AuthForm 
            onBack={() => setView('home')} 
            onSuccess={handleLoginSuccess}
          />
        )}

        {view === 'home' && (
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        What do you want to build?
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                        AI-powered project architecture & specifications.
                    </p>
                </div>
                <ProjectForm onSubmit={handleGenerate} isLoading={loading} />
            </div>
        )}

        {view === 'results' && (
            <div className="animate-fade-in">
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 600 }}>Generated Specifications</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Tailored project architectures for your portfolio. Use bookmarks to save ideas.</p>
                </div>
                <div className="results-container">
                    {ideas.map((idea, index) => {
                        const isSaved = history.some(h => h.ideas[0]?.title === idea.title);
                        return (
                          <ProjectCard 
                            key={index} 
                            project={idea} 
                            initialIsFavorite={isSaved}
                            onToggleFavorite={handleToggleFavorite}
                          />
                        );
                    })}
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
