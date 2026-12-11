import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckSquare, StickyNote, X } from 'lucide-react';
import { useNookStore } from '../../store/useNookStore';
import { PastelColorKey, NoteStyle, TaskPriority } from '../../types/nook';
import { getTodayIso } from '../../utils/dateUtils';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import { NoteStyleSelector } from './NoteStyleSelector';

export function CommandQuickModal({ isDark }: { isDark: boolean }) {
  const quickModal = useNookStore((s) => s.quickModal);
  const closeQuickModal = useNookStore((s) => s.closeQuickModal);
  const createNote = useNookStore((s) => s.createNote);
  const createTask = useNookStore((s) => s.createTask);
  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const showToast = useNookStore((s) => s.showToast);
  const defaultNoteColor = useNookStore((s) => s.settings.defaultNoteColor);
  const defaultNoteStyle = useNookStore((s) => s.settings.defaultNoteStyle);
  const animationIntensity = useNookStore((s) => s.settings.animationIntensity);

  const [tab, setTab] = useState<'note' | 'task'>(quickModal.tab);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteColor, setNoteColor] = useState<PastelColorKey>(defaultNoteColor);
  const [noteStyle, setNoteStyle] = useState<NoteStyle>(defaultNoteStyle);
  const [noteCategory, setNoteCategory] = useState('Personal');
  const [openFloating, setOpenFloating] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState(getTodayIso());
  const [taskDueTime, setTaskDueTime] = useState('15:00');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskCategory, setTaskCategory] = useState('Work');

  const openFloatingNote = useNookStore((s) => s.openFloatingNote);

  useEffect(() => {
    if (quickModal.open) {
      setTab(quickModal.tab);
      setNoteColor(defaultNoteColor);
      setNoteStyle(defaultNoteStyle);
      setTaskDueDate(quickModal.presetDate ?? getTodayIso());
      setNoteTitle('');
      setNoteBody('');
      setTaskTitle('');
      setTaskDesc('');
      setOpenFloating(false);
    }
  }, [quickModal.open, quickModal.tab, quickModal.presetDate, defaultNoteColor, defaultNoteStyle]);

  useEffect(() => {
    if (!quickModal.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickModal.open, closeQuickModal]);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createNote({
      title: noteTitle.trim() || 'Untitled note',
      body: noteBody.trim(),
      color: noteColor,
      style: noteStyle,
      category: noteCategory,
    });
    if (openFloating) {
      openFloatingNote(created.id);
      showToast('Floating sticky note opened');
    } else {
      setActiveSection('notes');
      showToast('Note saved to library');
    }
    closeQuickModal();
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    createTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      dueDate: taskDueDate || null,
      dueTime: taskDueTime || null,
      priority: taskPriority,
      category: taskCategory,
    });
    showToast('Task added');
    closeQuickModal();
  };

  const duration = animationIntensity === 'none' ? 0 : animationIntensity === 'reduced' ? 0.1 : 0.18;

  return (
    <AnimatePresence>
      {quickModal.open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#202432]/35 dark:bg-black/60 backdrop-blur-[2px] p-4"
          onClick={closeQuickModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[22px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] p-6 nook-shadow-float"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/[0.07] dark:border-white/[0.08]">
              <div className="flex items-center gap-1 rounded-[14px] bg-[#F1ECE2] dark:bg-[#282D3E] p-1">
                <button
                  type="button"
                  onClick={() => setTab('note')}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'note'
                      ? 'bg-[#FFFDF9] dark:bg-[#202432] text-[#202432] dark:text-[#F5F2EB] shadow-xs'
                      : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
                  }`}
                >
                  <StickyNote className="h-4 w-4" />
                  Quick Note
                </button>
                <button
                  type="button"
                  onClick={() => setTab('task')}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'task'
                      ? 'bg-[#FFFDF9] dark:bg-[#202432] text-[#202432] dark:text-[#F5F2EB] shadow-xs'
                      : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
                  }`}
                >
                  <CheckSquare className="h-4 w-4" />
                  Quick Task
                </button>
              </div>
              <button
                type="button"
                onClick={closeQuickModal}
                aria-label="Close quick modal"
                className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {tab === 'note' ? (
              <form onSubmit={handleSubmitNote} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                    Note title
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Idea, reminder, or rough draft..."
                    className="w-full rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5 text-sm text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none focus:ring-2 focus:ring-[#202432]/25 dark:focus:ring-[#F6D88B]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                    Content
                  </label>
                  <textarea
                    rows={4}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Write your thoughts freely..."
                    className="w-full resize-none rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5 text-sm leading-relaxed text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none focus:ring-2 focus:ring-[#202432]/25 dark:focus:ring-[#F6D88B]/40"
                  />
                </div>
                <div className="space-y-3 pt-1">
                  <div>
                    <span className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-2">
                      Physical note design
                    </span>
                    <NoteStyleSelector
                      value={noteStyle}
                      color={noteColor}
                      isDark={isDark}
                      onChange={setNoteStyle}
                      compact
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-2">
                        Paper shade
                      </span>
                      <ColorSwatchPicker value={noteColor} onChange={setNoteColor} size="sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                        Category
                      </label>
                      <select
                        value={noteCategory}
                        onChange={(e) => setNoteCategory(e.target.value)}
                        className="rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-1.5 text-sm text-[#202432] dark:text-[#F5F2EB]"
                      >
                        <option value="Personal">Personal</option>
                        <option value="Work">Work</option>
                        <option value="Ideas">Ideas</option>
                        <option value="Wellbeing">Wellbeing</option>
                      </select>
                    </div>
                  </div>
                </div>
                <label className="flex items-center gap-2.5 text-sm text-[#202432] dark:text-[#F5F2EB] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={openFloating}
                    onChange={(e) => setOpenFloating(e.target.checked)}
                    className="h-4 w-4 rounded border-black/20 accent-[#202432] dark:accent-[#F6D88B]"
                  />
                  Pop out immediately as floating desktop note
                </label>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeQuickModal}
                    className="rounded-[14px] px-4 py-2 text-sm font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-[14px] bg-[#202432] dark:bg-[#F6D88B] px-5 py-2 text-sm font-medium text-[#F8F5EF] dark:text-[#202432] hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Save Note
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitTask} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                    Task title
                  </label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="What needs your attention?"
                    className="w-full rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5 text-sm text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none focus:ring-2 focus:ring-[#202432]/25 dark:focus:ring-[#F6D88B]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                    Details (optional)
                  </label>
                  <input
                    type="text"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Context or short note..."
                    className="w-full rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2 text-sm text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none focus:ring-2 focus:ring-[#202432]/25 dark:focus:ring-[#F6D88B]/40"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                      Due date
                    </label>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-sm text-[#202432] dark:text-[#F5F2EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                      Time
                    </label>
                    <input
                      type="time"
                      value={taskDueTime}
                      onChange={(e) => setTaskDueTime(e.target.value)}
                      className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-sm text-[#202432] dark:text-[#F5F2EB]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                      Priority
                    </label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                      className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-sm text-[#202432] dark:text-[#F5F2EB]"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                      Category
                    </label>
                    <select
                      value={taskCategory}
                      onChange={(e) => setTaskCategory(e.target.value)}
                      className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-sm text-[#202432] dark:text-[#F5F2EB]"
                    >
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Finance">Finance</option>
                      <option value="Routine">Routine</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeQuickModal}
                    className="rounded-[14px] px-4 py-2 text-sm font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-[14px] bg-[#202432] dark:bg-[#F6D88B] px-5 py-2 text-sm font-medium text-[#F8F5EF] dark:text-[#202432] hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
