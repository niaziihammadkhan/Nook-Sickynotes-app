import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Pin,
  Archive,
  Copy,
  Trash2,
  ExternalLink,
  List,
  ListOrdered,
  CheckSquare,
  AlignLeft,
  Bold,
  Italic,
  Heading2,
  Check,
  X,
  StickyNote,
  Layers,
} from 'lucide-react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { NOTE_TEMPLATES } from '../../data/mockData';
import { useNookStore } from '../../store/useNookStore';
import { NoteMode } from '../../types/nook';
import { formatRelativeTimestamp } from '../../utils/dateUtils';
import { ColorSwatchPicker } from '../ui/ColorSwatchPicker';
import { EmptyState } from '../ui/EmptyState';
import { NoteStyleSelector } from '../ui/NoteStyleSelector';
import { PhysicalStickyNote } from '../ui/PhysicalStickyNote';

export function NotesLibraryView({ isDark }: { isDark: boolean }) {
  const notes = useNookStore((s) => s.notes);
  const selectedNoteId = useNookStore((s) => s.selectedNoteId);
  const noteSearch = useNookStore((s) => s.noteSearch);
  const noteCategoryFilter = useNookStore((s) => s.noteCategoryFilter);
  const showArchivedNotes = useNookStore((s) => s.showArchivedNotes);
  const openFloatingNoteIds = useNookStore((s) => s.openFloatingNoteIds);

  const selectNote = useNookStore((s) => s.selectNote);
  const setNoteSearch = useNookStore((s) => s.setNoteSearch);
  const setNoteCategoryFilter = useNookStore((s) => s.setNoteCategoryFilter);
  const setShowArchivedNotes = useNookStore((s) => s.setShowArchivedNotes);
  const createNote = useNookStore((s) => s.createNote);
  const updateNote = useNookStore((s) => s.updateNote);
  const duplicateNote = useNookStore((s) => s.duplicateNote);
  const deleteNote = useNookStore((s) => s.deleteNote);
  const togglePinNote = useNookStore((s) => s.togglePinNote);
  const toggleArchiveNote = useNookStore((s) => s.toggleArchiveNote);
  const toggleNoteChecklistItem = useNookStore((s) => s.toggleNoteChecklistItem);
  const addNoteChecklistItem = useNookStore((s) => s.addNoteChecklistItem);
  const removeNoteChecklistItem = useNookStore((s) => s.removeNoteChecklistItem);
  const openFloatingNote = useNookStore((s) => s.openFloatingNote);
  const closeFloatingNote = useNookStore((s) => s.closeFloatingNote);
  const showToast = useNookStore((s) => s.showToast);

  const [newChecklistText, setNewChecklistText] = useState('');
  const [newLabelText, setNewLabelText] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const categories = useMemo(() => {
    const unique = new Set<string>(['All', 'Work', 'Personal', 'Ideas', 'Wellbeing']);
    notes.forEach((n) => {
      if (n.category) unique.add(n.category);
    });
    return Array.from(unique);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return [...notes]
      .filter((n) => n.archived === showArchivedNotes)
      .filter((n) => noteCategoryFilter === 'All' || n.category === noteCategoryFilter)
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q) ||
          n.labels.some((l) => l.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, showArchivedNotes, noteCategoryFilter, noteSearch]);

  const activeNote =
    notes.find((n) => n.id === selectedNoteId) ?? filteredNotes[0] ?? null;

  const applyFormatSnippet = (wrapper: string, suffix = wrapper) => {
    if (!activeNote || !textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart ?? activeNote.body.length;
    const end = el.selectionEnd ?? activeNote.body.length;
    const selected = activeNote.body.slice(start, end) || 'text';
    const nextBody =
      activeNote.body.slice(0, start) + wrapper + selected + suffix + activeNote.body.slice(end);
    updateNote(activeNote.id, { body: nextBody });
  };

  const handleCreateFromTemplate = (tplId: string) => {
    const tpl = NOTE_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    createNote({
      title: tpl.title,
      body: tpl.body,
      color: tpl.color,
      style: tpl.style,
      mode: tpl.mode,
      checklistItems: tpl.checklistItems.map((c, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text: c.text,
        checked: c.checked,
      })),
    });
    setShowTemplates(false);
    showToast(`Created from "${tpl.name}" template`);
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote || !newChecklistText.trim()) return;
    addNoteChecklistItem(activeNote.id, newChecklistText);
    setNewChecklistText('');
  };

  const handleAddLabel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote) return;
    const clean = newLabelText.trim();
    if (!clean || activeNote.labels.includes(clean)) return;
    updateNote(activeNote.id, { labels: [...activeNote.labels, clean] });
    setNewLabelText('');
  };

  const activeSwatch = activeNote ? PASTEL_PALETTE[activeNote.color] : null;
  const isFloatingOpen = activeNote ? openFloatingNoteIds.includes(activeNote.id) : false;

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
            My Notes
          </h1>
          <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
            Unlimited local sticky notes · Pop any note out onto your desktop
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className="inline-flex items-center gap-2 rounded-[14px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] px-3.5 py-2 text-sm font-medium text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
            >
              <Layers className="h-4 w-4" />
              Templates
            </button>
            {showTemplates && (
              <div className="absolute right-0 z-30 mt-2 w-72 rounded-[18px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] p-2 nook-shadow-float">
                {NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleCreateFromTemplate(tpl.id)}
                    className="flex w-full items-start gap-3 rounded-[12px] p-2.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                  >
                    <span
                      style={{ backgroundColor: PASTEL_PALETTE[tpl.color].hex }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-black/10"
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#202432] dark:text-[#F5F2EB]">
                        {tpl.name}
                      </div>
                      <div className="text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                        {tpl.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              createNote();
              showToast('New sticky note created');
            }}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#202432] dark:bg-[#F6D88B] px-4 py-2 text-sm font-semibold text-[#F8F5EF] dark:text-[#202432] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-[14px] bg-[#F1ECE2] dark:bg-[#202432] p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setNoteCategoryFilter(cat)}
              className={`rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                noteCategoryFilter === cat
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                  : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5B6172] dark:text-[#A2A9BD]" />
            <input
              type="search"
              value={noteSearch}
              onChange={(e) => setNoteSearch(e.target.value)}
              placeholder="Filter notes..."
              className="h-9 w-full rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] pl-8 pr-3 text-xs text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-[12px] bg-[#F1ECE2] dark:bg-[#202432] p-1">
            <button
              type="button"
              onClick={() => setShowArchivedNotes(false)}
              className={`rounded-[9px] px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                !showArchivedNotes
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB]'
                  : 'text-[#5B6172] dark:text-[#A2A9BD]'
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setShowArchivedNotes(true)}
              className={`rounded-[9px] px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                showArchivedNotes
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB]'
                  : 'text-[#5B6172] dark:text-[#A2A9BD]'
              }`}
            >
              Archived
            </button>
          </div>
        </div>
      </div>

      {/* Master-Detail Notes Workspace */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={<StickyNote className="h-5 w-5" />}
          title={showArchivedNotes ? 'No archived notes' : 'No notes match this filter'}
          description={
            showArchivedNotes
              ? 'Archived notes stay tucked away here whenever you want to revisit them.'
              : 'Create a fresh pastel sticky note or clear your search filter.'
          }
          actionLabel={showArchivedNotes ? 'Show active notes' : 'Create sticky note'}
          onAction={() => {
            if (showArchivedNotes) {
              setShowArchivedNotes(false);
            } else {
              createNote();
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-7 pt-2 lg:grid-cols-12">
          {/* Physical Sticky Note Cards Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6 xl:col-span-5 content-start">
            {filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              const floating = openFloatingNoteIds.includes(note.id);

              return (
                <PhysicalStickyNote
                  key={note.id}
                  noteStyle={note.style ?? 'pinned'}
                  color={note.color}
                  isDark={isDark}
                  selected={isSelected}
                  compact
                  onClick={() => selectNote(note.id)}
                  className="transition-transform duration-150 hover:-translate-y-0.5 min-h-[172px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold">{note.title}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {note.pinned && <Pin className="h-3.5 w-3.5 opacity-75" />}
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed opacity-85">
                      {note.body ||
                        (note.checklistItems.length > 0
                          ? `${note.checklistItems.filter((c) => c.checked).length}/${note.checklistItems.length} items checked`
                          : 'Empty note')}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] opacity-70">
                    <span>
                      {note.category} · {formatRelativeTimestamp(note.updatedAt)}
                    </span>
                    {floating && <span>Floating</span>}
                  </div>
                </PhysicalStickyNote>
              );
            })}
          </div>

          {/* Active Sticky Note Editor */}
          {activeNote && activeSwatch && (
            <PhysicalStickyNote
              noteStyle={activeNote.style ?? 'pinned'}
              color={activeNote.color}
              isDark={isDark}
              className="lg:col-span-6 xl:col-span-7 min-h-[560px]"
            >
              <div>
                {/* Top Editor Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs opacity-75">
                    <span>Saved locally</span>
                    <span aria-hidden="true">·</span>
                    <span>Edited {formatRelativeTimestamp(activeNote.updatedAt)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (isFloatingOpen) {
                          closeFloatingNote(activeNote.id);
                          showToast('Floating window closed');
                        } else {
                          openFloatingNote(activeNote.id);
                          showToast('Opened as floating sticky note');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[10px] bg-black/10 dark:bg-white/10 px-2.5 py-1.5 text-xs font-semibold hover:bg-black/15 dark:hover:bg-white/15 whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {isFloatingOpen ? 'Close Floating' : 'Pop Out'}
                    </button>

                    <button
                      type="button"
                      title={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                      onClick={() => togglePinNote(activeNote.id)}
                      className={`rounded-[10px] p-1.5 hover:bg-black/10 dark:hover:bg-white/10 ${
                        activeNote.pinned ? 'bg-black/10 dark:bg-white/10' : ''
                      }`}
                    >
                      <Pin className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Duplicate note"
                      onClick={() => duplicateNote(activeNote.id)}
                      className="rounded-[10px] p-1.5 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Copy className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title={activeNote.archived ? 'Restore from archive' : 'Archive note'}
                      onClick={() => {
                        toggleArchiveNote(activeNote.id);
                        showToast(activeNote.archived ? 'Note restored' : 'Note archived');
                      }}
                      className="rounded-[10px] p-1.5 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Archive className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Delete note"
                      onClick={() => {
                        deleteNote(activeNote.id);
                        showToast('Note deleted');
                      }}
                      className="rounded-[10px] p-1.5 hover:bg-[#DC2626]/20 hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Editable Title */}
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  placeholder="Note title..."
                  className="mt-4 w-full bg-transparent font-display text-xl font-bold tracking-tight focus:outline-none placeholder:opacity-45"
                />

                {/* Formatting & Mode Toolbar */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { mode: 'text', icon: AlignLeft, label: 'Text' },
                        { mode: 'checklist', icon: CheckSquare, label: 'Checklist' },
                        { mode: 'bullets', icon: List, label: 'Bullets' },
                        { mode: 'numbered', icon: ListOrdered, label: 'Numbered' },
                      ] as { mode: NoteMode; icon: React.ComponentType<{ className?: string }>; label: string }[]
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = activeNote.mode === m.mode;
                      return (
                        <button
                          key={m.mode}
                          type="button"
                          onClick={() => updateNote(activeNote.id, { mode: m.mode })}
                          className={`inline-flex items-center gap-1 rounded-[9px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-black/12 dark:bg-white/15 font-semibold'
                              : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {m.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Bold selection"
                      onClick={() => applyFormatSnippet('**')}
                      className="rounded-[8px] p-1.5 opacity-75 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Italic selection"
                      onClick={() => applyFormatSnippet('_')}
                      className="rounded-[8px] p-1.5 opacity-75 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Insert heading"
                      onClick={() => applyFormatSnippet('## ', '')}
                      className="rounded-[8px] p-1.5 opacity-75 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <Heading2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Note Body */}
                <textarea
                  ref={textareaRef}
                  value={activeNote.body}
                  onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
                  rows={activeNote.mode === 'checklist' ? 5 : 10}
                  placeholder={
                    activeNote.mode === 'bullets'
                      ? 'Write each bullet on a new line...'
                      : activeNote.mode === 'numbered'
                        ? '1. First point...'
                        : 'Write freely...'
                  }
                  className="mt-4 w-full resize-none bg-transparent text-sm leading-relaxed focus:outline-none placeholder:opacity-45"
                />

                {/* Checklist Section */}
                {(activeNote.mode === 'checklist' || activeNote.checklistItems.length > 0) && (
                  <div className="mt-4 space-y-2 pt-3 border-t border-black/10 dark:border-white/10">
                    <div className="text-xs font-semibold opacity-75">Checklist items</div>
                    <div className="space-y-1.5">
                      {activeNote.checklistItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-2 group">
                          <button
                            type="button"
                            onClick={() => toggleNoteChecklistItem(activeNote.id, item.id)}
                            className="flex flex-1 items-center gap-2.5 text-left text-sm"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                                item.checked
                                  ? 'bg-[#202432] border-[#202432] text-white dark:bg-[#F5F2EB] dark:border-[#F5F2EB] dark:text-[#202432]'
                                  : 'border-current opacity-60'
                              }`}
                            >
                              {item.checked && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                            <span className={item.checked ? 'line-through opacity-55' : ''}>
                              {item.text}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeNoteChecklistItem(activeNote.id, item.id)}
                            aria-label="Remove checklist item"
                            className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-1"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddChecklist} className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={newChecklistText}
                        onChange={(e) => setNewChecklistText(e.target.value)}
                        placeholder="Add checklist item..."
                        className="flex-1 rounded-[10px] bg-black/[0.06] dark:bg-white/[0.08] px-3 py-1.5 text-xs placeholder:opacity-60 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-[10px] bg-black/12 dark:bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/20"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Footer Properties: Physical Note Style, Paper Shade, Category, Labels, Dimensions */}
              <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 space-y-4">
                <div>
                  <span className="block text-xs font-medium opacity-75 mb-2">
                    Physical note design
                  </span>
                  <NoteStyleSelector
                    value={activeNote.style ?? 'pinned'}
                    color={activeNote.color}
                    isDark={isDark}
                    onChange={(style) => updateNote(activeNote.id, { style })}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium opacity-75">Paper shade</span>
                    <ColorSwatchPicker
                      value={activeNote.color}
                      onChange={(color) => updateNote(activeNote.id, { color })}
                      size="sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5">
                      <span className="opacity-75">Category</span>
                      <select
                        value={activeNote.category}
                        onChange={(e) => updateNote(activeNote.id, { category: e.target.value })}
                        className="rounded-[9px] bg-black/[0.07] dark:bg-white/[0.09] px-2.5 py-1 text-xs font-medium focus:outline-none"
                      >
                        <option value="Work">Work</option>
                        <option value="Personal">Personal</option>
                        <option value="Ideas">Ideas</option>
                        <option value="Wellbeing">Wellbeing</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-1.5">
                      <span className="opacity-75">Size</span>
                      <select
                        value={`${activeNote.width}x${activeNote.height}`}
                        onChange={(e) => {
                          const [w, h] = e.target.value.split('x').map(Number);
                          updateNote(activeNote.id, { width: w, height: h });
                        }}
                        className="rounded-[9px] bg-black/[0.07] dark:bg-white/[0.09] px-2.5 py-1 text-xs font-medium tabular-nums focus:outline-none"
                      >
                        <option value="280x260">Compact</option>
                        <option value="320x300">Medium</option>
                        <option value="380x360">Large</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="opacity-75">Labels:</span>
                    {activeNote.labels.length === 0 ? (
                      <span className="opacity-55">None</span>
                    ) : (
                      activeNote.labels.map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() =>
                            updateNote(activeNote.id, {
                              labels: activeNote.labels.filter((x) => x !== lbl),
                            })
                          }
                          title="Click to remove label"
                          className="inline-flex items-center gap-1 font-medium opacity-85 hover:opacity-100"
                        >
                          #{lbl}
                          <X className="h-3 w-3 opacity-60" />
                        </button>
                      ))
                    )}
                    <form onSubmit={handleAddLabel} className="inline-flex items-center gap-1">
                      <input
                        type="text"
                        value={newLabelText}
                        onChange={(e) => setNewLabelText(e.target.value)}
                        placeholder="+ label"
                        className="w-20 rounded-[8px] bg-black/[0.06] dark:bg-white/[0.08] px-2 py-0.5 text-xs placeholder:opacity-55 focus:outline-none"
                      />
                    </form>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeNote.alwaysOnTop}
                      onChange={(e) =>
                        updateNote(activeNote.id, { alwaysOnTop: e.target.checked })
                      }
                      className="h-3.5 w-3.5 rounded accent-[#202432]"
                    />
                    <span>Always on top when floating</span>
                  </label>
                </div>
              </div>
            </PhysicalStickyNote>
          )}
        </div>
      )}
    </div>
  );
}
