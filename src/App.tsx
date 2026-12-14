import React, { useCallback, useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2,
} from 'lucide-react';
import { SLIDE_LIST } from './data/slidesData';
import { SlideCanvas } from './components/SlideCanvas';
import { GoogleSlidesModal } from './components/GoogleSlidesModal';
import { exportEditablePptx } from './lib/pptxExporter';
import { clearCachedToken, googleSignIn, initAuth, logout } from './lib/firebaseAuth';

type ViewMode = 'stage' | 'grid';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>('stage');
  const [showSidebar, setShowSidebar] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // PowerPoint (.pptx) export state
  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [pptxNotice, setPptxNotice] = useState<string | null>(null);

  // Google Workspace Auth & Google Slides modal state
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isGoogleSlidesOpen, setIsGoogleSlidesOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
  };

  const handleAuthExpired = useCallback(() => {
    clearCachedToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice('Your Google session expired. Please sign in again.');
  }, []);

  const goPrev = useCallback(() => {
    setCurrentSlide((prev) => (prev > 1 ? prev - 1 : prev));
  }, []);

  const goNext = useCallback(() => {
    setCurrentSlide((prev) => (prev < 10 ? prev + 1 : prev));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isGoogleSlidesOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      } else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey) {
        setIsFullscreen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, isFullscreen, isGoogleSlidesOpen]);

  const handleDownloadPptx = async () => {
    if (isExportingPptx) return;
    setIsExportingPptx(true);
    setPptxNotice('Generating editable .pptx...');
    try {
      await exportEditablePptx((_, label) => setPptxNotice(label));
      setTimeout(() => setPptxNotice(null), 4000);
    } catch (err) {
      console.error('PPTX export error:', err);
      setPptxNotice(err instanceof Error ? err.message : 'Failed to generate .pptx file.');
    } finally {
      setIsExportingPptx(false);
    }
  };

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02050d]">
        <div className="w-full max-w-[177.78vh] px-2">
          <SlideCanvas
            slideNumber={currentSlide}
            onNavigateSlide={setCurrentSlide}
            className="shadow-2xl"
          />
        </div>
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 rounded-lg border border-cyan-400/30 bg-[#050d20]/90 px-4 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentSlide === 1}
            className="rounded p-1.5 text-slate-200 hover:bg-cyan-400/15 disabled:opacity-35 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-tech text-xs text-cyan-200 whitespace-nowrap">
            {String(currentSlide).padStart(2, '0')} / 10
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={currentSlide === 10}
            className="rounded p-1.5 text-slate-200 hover:bg-cyan-400/15 disabled:opacity-35 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="ml-2 inline-flex items-center gap-1.5 rounded border border-cyan-400/35 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-400/15 transition-colors whitespace-nowrap"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#040914] text-slate-100">
      {/* Three-Zone Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-8 border-b border-cyan-500/20 bg-[#050c1d] px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            setViewMode('stage');
            setCurrentSlide(1);
          }}
          className="font-display text-base font-bold tracking-wider text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
        >
          Digital PF Meter
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => setViewMode('stage')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'stage'
                ? 'border-cyan-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-100'
            }`}
          >
            Slide Deck
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'grid'
                ? 'border-cyan-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-100'
            }`}
          >
            All 10 Slides
          </button>
          <button
            type="button"
            onClick={handleDownloadPptx}
            disabled={isExportingPptx}
            className="inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-cyan-300 hover:text-cyan-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isExportingPptx ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Download .PPTX
          </button>
          <button
            type="button"
            onClick={() => setIsGoogleSlidesOpen(true)}
            className="inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-cyan-400" />
            Google Slides
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-[#040917] hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Present
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {viewMode === 'stage' ? (
          <>
            {/* Collapsible Slide Filmstrip Sidebar */}
            {showSidebar && (
              <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-cyan-500/15 bg-[#050d1e]">
                <div className="flex items-center justify-between border-b border-cyan-500/15 px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Slides · 10
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSidebar(false)}
                    aria-label="Hide slide sidebar"
                    className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {SLIDE_LIST.map((slide) => {
                    const isActive = slide.id === currentSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setCurrentSlide(slide.id)}
                        className={`w-full text-left rounded-lg border p-2 transition-all ${
                          isActive
                            ? 'border-cyan-400 bg-cyan-950/35 shadow-[0_0_14px_rgba(0,229,255,0.2)]'
                            : 'border-slate-800/90 bg-[#060f24] hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="overflow-hidden rounded border border-cyan-500/20">
                          <SlideCanvas slideNumber={slide.id} interactive={false} />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                          <span className="text-xs font-medium text-slate-200 truncate">
                            {slide.title}
                          </span>
                          <span className="font-mono-tech text-[11px] text-cyan-400 shrink-0">
                            {String(slide.id).padStart(2, '0')}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}

            {/* Main 16:9 Slide Stage */}
            <main className="relative flex flex-1 flex-col items-center justify-between p-4 md:p-6 overflow-hidden">
              {/* Compact stage toolbar */}
              <div className="flex w-full max-w-[1160px] items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {!showSidebar && (
                    <button
                      type="button"
                      onClick={() => setShowSidebar(true)}
                      className="hidden lg:inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white transition-colors"
                    >
                      <PanelLeftOpen className="h-3.5 w-3.5" />
                      Slides
                    </button>
                  )}
                  <div className="truncate text-sm text-slate-300">
                    <span className="font-mono-tech text-cyan-400 mr-2">
                      {String(currentSlide).padStart(2, '0')} / 10
                    </span>
                    <span className="font-medium text-white">
                      {SLIDE_LIST[currentSlide - 1].title}
                    </span>
                  </div>
                </div>

                {/* Mobile quick actions */}
                <div className="flex items-center gap-2 md:hidden">
                  <button
                    type="button"
                    onClick={handleDownloadPptx}
                    disabled={isExportingPptx}
                    className="inline-flex items-center gap-1 rounded border border-cyan-400/40 px-2.5 py-1 text-xs font-medium text-cyan-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .PPTX
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsGoogleSlidesOpen(true)}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200"
                  >
                    Slides
                  </button>
                </div>

                {pptxNotice && (
                  <div className="hidden md:block text-xs text-cyan-300 font-medium truncate">
                    {pptxNotice}
                  </div>
                )}
              </div>

              {/* Centered 16:9 Slide Frame */}
              <div className="my-auto flex w-full max-w-[1160px] items-center justify-center py-3">
                <div className="w-full max-h-[calc(100vh-200px)] aspect-video rounded-xl border border-cyan-400/35 shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden">
                  <SlideCanvas slideNumber={currentSlide} onNavigateSlide={setCurrentSlide} />
                </div>
              </div>

              {/* Bottom Slide Scrubber */}
              <div className="flex w-full max-w-[1160px] items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentSlide === 1}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#061024] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white disabled:opacity-35 transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <div className="flex items-center gap-1.5 overflow-x-auto px-2">
                  {SLIDE_LIST.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentSlide(s.id)}
                      className={`h-8 min-w-[32px] rounded-md px-2 font-mono-tech text-xs transition-colors ${
                        s.id === currentSlide
                          ? 'bg-cyan-400 text-[#040917] font-bold'
                          : 'bg-[#08132b] text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {s.id}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={currentSlide === 10}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#061024] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white disabled:opacity-35 transition-colors whitespace-nowrap"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </main>
          </>
        ) : (
          /* 10-Slide Overview Grid */
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="mx-auto max-w-[1360px] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/20 pb-4">
                <div>
                  <h1 className="font-display text-xl font-bold tracking-wide text-white">
                    ALL 10 REDESIGNED SLIDES
                  </h1>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Click any slide to open it in full stage view, or export the entire deck to editable .PPTX or Google Slides.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPptx}
                    disabled={isExportingPptx}
                    className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/20 disabled:opacity-50 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    {isExportingPptx ? 'Exporting .PPTX...' : 'Download Editable .PPTX'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsGoogleSlidesOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#040917] hover:bg-cyan-300 transition-colors"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Export to Google Slides
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {SLIDE_LIST.map((slide) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setCurrentSlide(slide.id);
                      setViewMode('stage');
                    }}
                    className="group text-left rounded-xl border border-cyan-500/25 bg-[#061024] p-3 hover:border-cyan-400 hover:shadow-[0_0_24px_rgba(0,229,255,0.2)] transition-all"
                  >
                    <div className="overflow-hidden rounded-lg border border-cyan-500/20">
                      <SlideCanvas slideNumber={slide.id} interactive={false} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 px-1">
                      <span className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors">
                        {String(slide.id).padStart(2, '0')}. {slide.title}
                      </span>
                      <span className="text-xs text-slate-400 shrink-0">{slide.layoutTag}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </main>
        )}
      </div>

      {/* Google Slides Integration Modal */}
      <GoogleSlidesModal
        isOpen={isGoogleSlidesOpen}
        onClose={() => setIsGoogleSlidesOpen(false)}
        isCheckingAuth={isCheckingAuth}
        needsAuth={needsAuth}
        user={user}
        token={token}
        isSigningIn={isSigningIn}
        authNotice={authNotice}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onAuthExpired={handleAuthExpired}
      />
    </div>
  );
}
