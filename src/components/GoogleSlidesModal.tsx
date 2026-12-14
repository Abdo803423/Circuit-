import React, { useCallback, useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  AuthExpiredError,
  deleteDrivePresentation,
  exportToGoogleSlides,
  listAppPresentations,
  type DrivePresentationFile,
} from '../lib/googleSlidesExporter';

interface GoogleSlidesModalProps {
  isOpen: boolean;
  onClose: () => void;
  isCheckingAuth: boolean;
  needsAuth: boolean;
  user: User | null;
  token: string | null;
  isSigningIn: boolean;
  authNotice: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onAuthExpired: () => void;
}

type ConfirmAction =
  | { type: 'delete'; file: DrivePresentationFile }
  | { type: 'overwrite'; file: DrivePresentationFile };

export const GoogleSlidesModal: React.FC<GoogleSlidesModalProps> = ({
  isOpen,
  onClose,
  isCheckingAuth,
  needsAuth,
  user,
  token,
  isSigningIn,
  authNotice,
  onSignIn,
  onSignOut,
  onAuthExpired,
}) => {
  const [files, setFiles] = useState<DrivePresentationFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [exportLabel, setExportLabel] = useState('');
  const [exportResult, setExportResult] = useState<{ url: string; title: string } | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadFiles = useCallback(async () => {
    if (!token) return;
    setIsLoadingFiles(true);
    setFilesError(null);
    try {
      const list = await listAppPresentations(token);
      setFiles(list);
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        onAuthExpired();
      } else {
        setFilesError(err instanceof Error ? err.message : 'Unable to fetch Google Slides files.');
      }
    } finally {
      setIsLoadingFiles(false);
    }
  }, [token, onAuthExpired]);

  useEffect(() => {
    if (isOpen && token && !needsAuth) {
      loadFiles();
    }
  }, [isOpen, token, needsAuth, loadFiles]);

  if (!isOpen) return null;

  const handleCreateNew = async () => {
    if (!token) return;
    setIsExporting(true);
    setExportError(null);
    setExportResult(null);
    setExportPct(5);
    setExportLabel('Starting export to Google Slides...');
    try {
      const res = await exportToGoogleSlides(token, (pct, label) => {
        setExportPct(pct);
        setExportLabel(label);
      });
      setExportResult({ url: res.url, title: res.title });
      await loadFiles();
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        onAuthExpired();
      } else {
        setExportError(err instanceof Error ? err.message : 'Export to Google Slides failed.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmProceed = async () => {
    if (!confirmAction || !token) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'delete') {
      setIsDeleting(true);
      setFilesError(null);
      try {
        await deleteDrivePresentation(token, action.file.id);
        await loadFiles();
      } catch (err) {
        if (err instanceof AuthExpiredError) {
          onAuthExpired();
        } else {
          setFilesError(err instanceof Error ? err.message : 'Failed to delete presentation.');
        }
      } finally {
        setIsDeleting(false);
      }
    } else if (action.type === 'overwrite') {
      setIsExporting(true);
      setExportError(null);
      setExportResult(null);
      setExportPct(5);
      setExportLabel(`Updating "${action.file.name}"...`);
      try {
        const res = await exportToGoogleSlides(
          token,
          (pct, label) => {
            setExportPct(pct);
            setExportLabel(label);
          },
          action.file.id
        );
        setExportResult({ url: res.url, title: res.title });
        await loadFiles();
      } catch (err) {
        if (err instanceof AuthExpiredError) {
          onAuthExpired();
        } else {
          setExportError(err instanceof Error ? err.message : 'Failed to update presentation.');
        }
      } finally {
        setIsExporting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-xl border border-cyan-400/35 bg-[#07122B] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-white">
              GOOGLE SLIDES EXPORT
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Create or manage your 10-slide presentation directly in Google Slides
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google Slides panel"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5">
          {isCheckingAuth ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-300">
              <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
              <span className="text-sm">Checking Google Workspace session...</span>
            </div>
          ) : needsAuth ? (
            <div className="rounded-lg border border-cyan-400/25 bg-[#050d20] p-6 text-center space-y-4">
              <div className="mx-auto max-w-md space-y-2">
                <h3 className="font-display text-base font-bold text-cyan-200 tracking-wide">
                  CONNECT GOOGLE SLIDES & GOOGLE DRIVE
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Sign in with your Google account to create an editable 10-slide presentation in
                  Google Slides and store the project photographs and Proteus diagrams in your Drive.
                </p>
              </div>
              {authNotice && (
                <div className="mx-auto max-w-md rounded-md border border-amber-400/40 bg-amber-950/40 px-4 py-2.5 text-sm text-amber-200">
                  {authNotice}
                </div>
              )}
              <div className="pt-1 flex justify-center">
                <GoogleSignInButton
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  label={isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                />
              </div>
            </div>
          ) : (
            <>
              {/* Signed-in user bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-cyan-400/20 bg-[#050d20] px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {user?.displayName || 'Google Account Connected'}
                  </div>
                  <div className="text-xs text-slate-400 truncate">{user?.email}</div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>

              {/* Create new Google Slides action */}
              <div className="rounded-lg border border-cyan-400/25 bg-[#050d20] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Export 10-Slide Futuristic Deck
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Creates a new editable Google Slides presentation with all equations and original project images.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateNew}
                    disabled={isExporting}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#040917] hover:bg-cyan-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isExporting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {isExporting ? 'Exporting...' : 'Create in Google Slides'}
                  </button>
                </div>

                {isExporting && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs text-cyan-200">
                      <span>{exportLabel}</span>
                      <span className="font-mono-tech">{exportPct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-cyan-400 transition-all duration-300"
                        style={{ width: `${exportPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {exportError && (
                  <div className="rounded-md border border-rose-400/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                    {exportError}
                  </div>
                )}

                {exportResult && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-emerald-400/40 bg-emerald-950/35 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Presentation created in Google Slides.</span>
                    </div>
                    <a
                      href={exportResult.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-400/20 border border-emerald-400/50 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-400/30 transition-colors"
                    >
                      Open in Google Slides
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Existing presentations created by this app */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Your Exported Google Slides Decks
                  </h3>
                  <button
                    type="button"
                    onClick={loadFiles}
                    disabled={isLoadingFiles}
                    className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                {filesError && (
                  <div className="rounded-md border border-rose-400/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                    {filesError}
                  </div>
                )}

                {isLoadingFiles ? (
                  <div className="space-y-2">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-14 w-full animate-pulse rounded-lg border border-slate-800 bg-slate-900/60"
                      />
                    ))}
                  </div>
                ) : files.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-[#050d20]/70 px-4 py-6 text-center text-sm text-slate-400">
                    No Google Slides presentations have been created from this app yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cyan-400/20 bg-[#050d20] px-4 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-white truncate">{file.name}</div>
                          {file.modifiedTime && (
                            <div className="text-xs text-slate-400">
                              Modified {new Date(file.modifiedTime).toLocaleString()}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-cyan-400/35 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/15 transition-colors"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={isExporting || isDeleting}
                            onClick={() => setConfirmAction({ type: 'overwrite', file })}
                            className="rounded border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-white transition-colors"
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            disabled={isExporting || isDeleting}
                            onClick={() => setConfirmAction({ type: 'delete', file })}
                            aria-label={`Delete ${file.name}`}
                            className="rounded border border-rose-500/35 p-1.5 text-rose-300 hover:bg-rose-500/15 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Explicit Confirmation Dialog for Mutating / Deleting User Drive Files */}
        {confirmAction && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/80 p-6">
            <div className="w-full max-w-md rounded-xl border border-amber-400/40 bg-[#081532] p-6 space-y-4 shadow-2xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-white">
                    {confirmAction.type === 'delete'
                      ? 'Delete Google Slides Presentation?'
                      : 'Overwrite Google Slides Presentation?'}
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {confirmAction.type === 'delete'
                      ? `Are you sure you want to permanently delete "${confirmAction.file.name}" from your Google Drive?`
                      : `This will replace all existing slides in "${confirmAction.file.name}" with the 10 redesigned Digital Power Factor Meter slides.`}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmProceed}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    confirmAction.type === 'delete'
                      ? 'bg-rose-500 text-white hover:bg-rose-400'
                      : 'bg-cyan-400 text-[#040917] hover:bg-cyan-300'
                  }`}
                >
                  {confirmAction.type === 'delete' ? 'Delete' : 'Confirm Update'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
