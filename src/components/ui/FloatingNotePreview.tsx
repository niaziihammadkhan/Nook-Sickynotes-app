import React, { useRef, useState } from 'react';
import { Pin, PinOff, X, Minus, Check, GripHorizontal } from 'lucide-react';
import { useNookStore } from '../../store/useNookStore';
import { Note } from '../../types/nook';
import { PhysicalStickyNote } from './PhysicalStickyNote';

interface FloatingNoteWindowProps {
  note: Note;
  isDark: boolean;
  index?: number;
  standalone?: boolean;
}

export function FloatingNoteWindow({
  note,
  isDark,
  index = 0,
  standalone = false,
}: FloatingNoteWindowProps) {
  const updateNote = useNookStore((s) => s.updateNote);
  const closeFloatingNote = useNookStore((s) => s.closeFloatingNote);
  const toggleNoteChecklistItem = useNookStore((s) => s.toggleNoteChecklistItem);
  const updateFloatingNoteBounds = useNookStore((s) => s.updateFloatingNoteBounds);
  const showToast = useNookStore((s) => s.showToast);
  const windowTransparency = useNookStore((s) => s.settings.windowTransparency);

  const [minimized, setMinimized] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: Math.min(Math.max(40, note.floatingX - index * 24), Math.max(40, window.innerWidth - 360)),
    y: Math.min(Math.max(68, note.floatingY + index * 24), Math.max(68, window.innerHeight - 360)),
  }));
  const [size, setSize] = useState(() => ({
    width: Math.min(Math.max(250, note.width), 460),
    height: Math.min(Math.max(240, note.height), 520),
  }));

  const dragOrigin = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );
  const resizeOrigin = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const handleDragDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (standalone || (e.target as HTMLElement).closest('button, input, textarea')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.startX;
    const dy = e.clientY - dragOrigin.current.startY;
    const nextX = Math.max(12, Math.min(window.innerWidth - 260, dragOrigin.current.origX + dx));
    const nextY = Math.max(44, Math.min(window.innerHeight - 80, dragOrigin.current.origY + dy));
    setPos({ x: nextX, y: nextY });
  };

  const handleDragUp = () => {
    if (!dragOrigin.current) return;
    dragOrigin.current = null;
    updateFloatingNoteBounds(note.id, { floatingX: pos.x, floatingY: pos.y });
  };

  const handleResizeDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: size.width,
      origH: size.height,
    };
  };

  const handleResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeOrigin.current) return;
    const dx = e.clientX - resizeOrigin.current.startX;
    const dy = e.clientY - resizeOrigin.current.startY;
    setSize({
      width: Math.max(240, Math.min(480, resizeOrigin.current.origW + dx)),
      height: Math.max(220, Math.min(540, resizeOrigin.current.origH + dy)),
    });
  };

  const handleResizeUp = () => {
    if (!resizeOrigin.current) return;
    resizeOrigin.current = null;
    updateFloatingNoteBounds(note.id, { width: size.width, height: size.height });
  };

  const wrapperStyle: React.CSSProperties = standalone
    ? {
        width: '100%',
        height: '100%',
        padding: '18px 14px 14px',
        backgroundColor: 'transparent',
        opacity: windowTransparency / 100,
      }
    : {
        left: pos.x,
        top: pos.y,
        width: minimized ? 260 : size.width,
        height: minimized ? 'auto' : size.height,
        opacity: windowTransparency / 100,
        backgroundColor: 'transparent',
      };

  return (
    <div
      style={wrapperStyle}
      className={standalone ? 'h-full w-full' : 'fixed z-40 transition-[height] duration-150'}
    >
      <PhysicalStickyNote
        noteStyle={note.style ?? 'pinned'}
        color={note.color}
        isDark={isDark}
        compact
        className="h-full w-full"
        topBar={
          <div
            onPointerDown={handleDragDown}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragUp}
            style={standalone ? ({ WebkitAppRegion: 'drag' } as React.CSSProperties) : undefined}
            className="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10 cursor-grab active:cursor-grabbing select-none"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <GripHorizontal className="h-3.5 w-3.5 opacity-50 shrink-0" />
              <input
                type="text"
                value={note.title}
                onChange={(e) => updateNote(note.id, { title: e.target.value })}
                style={standalone ? ({ WebkitAppRegion: 'no-drag' } as React.CSSProperties) : undefined}
                className="w-full truncate bg-transparent text-xs font-bold tracking-tight focus:outline-none"
              />
            </div>

            <div
              className="flex items-center gap-0.5 shrink-0"
              style={standalone ? ({ WebkitAppRegion: 'no-drag' } as React.CSSProperties) : undefined}
            >
              <button
                type="button"
                title={note.alwaysOnTop ? 'Disable always-on-top' : 'Keep always on top'}
                onClick={() => {
                  const next = !note.alwaysOnTop;
                  updateFloatingNoteBounds(note.id, { alwaysOnTop: next });
                  if (window.nookAPI?.isElectron) {
                    void window.nookAPI.floatingNotes.setAlwaysOnTop(note.id, next);
                  }
                  showToast(next ? 'Sticky note pinned on top' : 'Always-on-top disabled');
                }}
                className="rounded-[6px] p-1 hover:bg-black/10 dark:hover:bg-white/10"
              >
                {note.alwaysOnTop ? (
                  <Pin className="h-3.5 w-3.5" />
                ) : (
                  <PinOff className="h-3.5 w-3.5 opacity-60" />
                )}
              </button>
              {!standalone && (
                <button
                  type="button"
                  title={minimized ? 'Expand note' : 'Collapse note'}
                  onClick={() => setMinimized((m) => !m)}
                  className="rounded-[6px] p-1 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                title="Close floating window (keeps note in library)"
                onClick={() => {
                  closeFloatingNote(note.id);
                  showToast('Floating window closed — note kept in My Notes');
                }}
                className="rounded-[6px] p-1 hover:bg-black/10 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        }
      >
        {!minimized && (
          <div className="flex flex-1 flex-col justify-between pt-2.5 min-h-0">
            <div className="flex-1 space-y-2.5 overflow-y-auto nook-scrollbar pr-1">
              <textarea
                value={note.body}
                onChange={(e) => updateNote(note.id, { body: e.target.value })}
                rows={note.checklistItems.length > 0 ? 3 : 6}
                placeholder="Write directly on this floating note..."
                className="w-full resize-none bg-transparent text-xs leading-relaxed focus:outline-none placeholder:opacity-50"
              />
              {note.checklistItems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                  {note.checklistItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleNoteChecklistItem(note.id, item.id)}
                      className="flex w-full items-start gap-2 text-left text-xs"
                    >
                      <span
                        className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border ${
                          item.checked
                            ? 'bg-[#202432] border-[#202432] text-white dark:bg-[#F5F2EB] dark:border-[#F5F2EB] dark:text-[#202432]'
                            : 'border-current opacity-60'
                        }`}
                      >
                        {item.checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      <span className={item.checked ? 'line-through opacity-55' : ''}>
                        {item.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-2 flex items-center justify-between pt-1.5 text-[11px] opacity-65">
              <span>{note.alwaysOnTop ? 'Always on top' : note.category}</span>
              {!standalone && (
                <div
                  onPointerDown={handleResizeDown}
                  onPointerMove={handleResizeMove}
                  onPointerUp={handleResizeUp}
                  title="Drag to resize note"
                  className="h-3.5 w-3.5 cursor-nwse-resize opacity-55 hover:opacity-100"
                >
                  <svg viewBox="0 0 12 12" className="h-full w-full">
                    <path
                      d="M11 3 L3 11 M11 7 L7 11"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        )}
      </PhysicalStickyNote>
    </div>
  );
}

export function FloatingNotePreview({ isDark }: { isDark: boolean }) {
  const notes = useNookStore((s) => s.notes);
  const openFloatingNoteIds = useNookStore((s) => s.openFloatingNoteIds);

  if (typeof window !== 'undefined' && window.nookAPI?.isElectron) {
    return null;
  }

  const openNotes = notes.filter((n) => openFloatingNoteIds.includes(n.id) && !n.archived);
  if (openNotes.length === 0) return null;

  return (
    <>
      {openNotes.map((note, idx) => (
        <FloatingNoteWindow key={note.id} note={note} isDark={isDark} index={idx} />
      ))}
    </>
  );
}
