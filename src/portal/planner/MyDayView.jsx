import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Plus,
    Calendar,
    Clock,
    CheckSquare,
    Coffee,
    Video,
    Play,
    Pause,
    RotateCcw,
    ChevronDown,
    ChevronRight,
    Edit3,
    Sun
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import StatusPillBadge from '../shared/StatusPillBadge';
import './plannerRevamp.css';

const TIME_SLOTS = [
    { hour: 8, label: '08:00 AM' },
    { hour: 9, label: '09:00 AM' },
    { hour: 10, label: '10:00 AM' },
    { hour: 11, label: '11:00 AM' },
    { hour: 12, label: '12:00 PM' },
    { hour: 13, label: '01:00 PM' },
    { hour: 14, label: '02:00 PM' },
    { hour: 15, label: '03:00 PM' },
    { hour: 16, label: '04:00 PM' },
    { hour: 17, label: '05:00 PM' },
    { hour: 18, label: '06:00 PM' }
];

const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
};

const MyDayView = ({ onSelectTask }) => {
    const todayKey = new Date().toISOString().split('T')[0];
    const noteStorageKey = `royal_myday_note_${todayKey}`;

    const [tasks, setTasks] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Smart Quick-Add State
    const [quickTitle, setQuickTitle] = useState('');
    const [quickPriority, setQuickPriority] = useState('NORMAL');
    const [quickCategory, setQuickCategory] = useState('WORK');

    // View & Filter State
    const [filter, setFilter] = useState('all'); // 'all' | 'remaining' | 'completed'
    const [showCompleted, setShowCompleted] = useState(true);
    const [dailyNote, setDailyNote] = useState(() => {
        try {
            return localStorage.getItem(noteStorageKey) || '';
        } catch {
            return '';
        }
    });

    // Built-In Pomodoro Focus Timer (25m focus / 5m break)
    const [timerMode, setTimerMode] = useState('focus'); // 'focus' | 'break'
    const [secondsLeft, setSecondsLeft] = useState(25 * 60);
    const [timerRunning, setTimerRunning] = useState(false);

    useEffect(() => {
        if (!timerRunning) return undefined;
        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setTimerRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timerRunning]);

    const loadMyDay = useCallback(async () => {
        try {
            setLoading(true);
            const [taskList, meetingList] = await Promise.all([
                apiClient.planner.tasks.list({ view: 'my-tasks', due_date: todayKey }),
                apiClient.planner.meetings.list()
            ]);
            setTasks(Array.isArray(taskList) ? taskList : []);
            setMeetings(
                (Array.isArray(meetingList) ? meetingList : []).filter((m) =>
                    String(m.start_time || '').startsWith(todayKey)
                )
            );
        } catch (err) {
            console.error('Failed to load My Day:', err);
        } finally {
            setLoading(false);
        }
    }, [todayKey]);

    useEffect(() => {
        let active = true;
        Promise.all([
            apiClient.planner.tasks.list({ view: 'my-tasks', due_date: todayKey }),
            apiClient.planner.meetings.list()
        ])
            .then(([taskList, meetingList]) => {
                if (!active) return;
                setTasks(Array.isArray(taskList) ? taskList : []);
                setMeetings(
                    (Array.isArray(meetingList) ? meetingList : []).filter((m) =>
                        String(m.start_time || '').startsWith(todayKey)
                    )
                );
            })
            .catch((err) => console.error('Failed to load My Day:', err))
            .finally(() => {
                if (active) setLoading(false);
            });

        const onTaskUpdated = () => loadMyDay();
        window.addEventListener('planner:taskUpdated', onTaskUpdated);
        return () => {
            active = false;
            window.removeEventListener('planner:taskUpdated', onTaskUpdated);
        };
    }, [todayKey, loadMyDay]);

    const handleQuickAdd = async (e) => {
        e.preventDefault();
        if (!quickTitle.trim()) return;
        try {
            const newTask = await apiClient.planner.tasks.create({
                title: quickTitle.trim(),
                due_date: todayKey,
                category: quickCategory,
                priority: quickPriority,
                is_personal: quickCategory === 'PERSONAL'
            });
            setTasks((prev) => [newTask, ...prev]);
            setQuickTitle('');
        } catch (err) {
            console.error('Failed to quick-add task:', err);
        }
    };

    const handleToggleTask = async (taskId) => {
        try {
            const updated = await apiClient.planner.tasks.toggleStatus(taskId);
            setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    const handleNoteChange = (val) => {
        setDailyNote(val);
        try {
            localStorage.setItem(noteStorageKey, val);
        } catch {
            // Ignore storage quota errors
        }
    };

    const switchTimerMode = (mode) => {
        setTimerRunning(false);
        setTimerMode(mode);
        setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
    };

    const remainingTasks = useMemo(() => tasks.filter((t) => t.status !== 'COMPLETED'), [tasks]);
    const completedTasks = useMemo(() => tasks.filter((t) => t.status === 'COMPLETED'), [tasks]);
    const completionPct = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
    const currentHour = new Date().getHours();

    return (
        <div className="pl-page">
            {/* Dark-Teal Focus Header + Pomodoro Timer */}
            <div className="pl-header">
                <div className="pl-header-left">
                    <div className="pl-badges">
                        <span className="pl-pill pl-pill-orange">
                            <Sun size={12} /> My Day · Focus Workspace
                        </span>
                        <span className="pl-pill pl-pill-emerald">
                            {completedTasks.length} / {tasks.length} Completed
                        </span>
                    </div>
                    <h1 className="pl-title">
                        {new Date().toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </h1>
                    <p className="pl-subtitle">
                        Stay locked in on today&apos;s deliverables, live meetings, and deep-work sessions.
                    </p>

                    <div className="pl-progress-wrap">
                        <div className="pl-progress-meta">
                            <span>Daily Completion</span>
                            <strong>{completionPct}%</strong>
                        </div>
                        <div className="pl-progress-track">
                            <div className="pl-progress-fill" style={{ width: `${completionPct}%` }} />
                        </div>
                    </div>
                </div>

                {/* Built-in Focus Timer */}
                <div className="pl-header-right">
                    <div className="pl-timer-box">
                        <Clock size={16} color="#ff9c7a" />
                        <span className="pl-timer-digits">{formatTimer(secondsLeft)}</span>
                        <button
                            type="button"
                            className="pl-btn pl-btn-primary"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => setTimerRunning((r) => !r)}
                        >
                            {timerRunning ? <Pause size={13} /> : <Play size={13} />}
                            {timerRunning ? 'Pause' : 'Focus'}
                        </button>
                        <button
                            type="button"
                            className="pl-btn pl-btn-ghost"
                            style={{ padding: '6px 8px' }}
                            onClick={() => switchTimerMode(timerMode)}
                            title="Reset timer"
                        >
                            <RotateCcw size={13} />
                        </button>
                        <button
                            type="button"
                            className="pl-btn pl-btn-ghost"
                            style={{ padding: '6px 9px', fontSize: 11.5 }}
                            onClick={() => switchTimerMode(timerMode === 'focus' ? 'break' : 'focus')}
                        >
                            {timerMode === 'focus' ? '5m Break' : '25m Focus'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Smart Quick-Add Bar */}
            <form onSubmit={handleQuickAdd} className="pl-quick-add">
                <input
                    type="text"
                    className="pl-quick-input"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="Capture a focus task for today and press Enter..."
                />
                <select
                    className="pl-quick-select"
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value)}
                    aria-label="Task priority"
                >
                    <option value="URGENT">Urgent</option>
                    <option value="HIGH">High</option>
                    <option value="NORMAL">Normal</option>
                </select>
                <select
                    className="pl-quick-select"
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value)}
                    aria-label="Task category"
                >
                    <option value="WORK">Work</option>
                    <option value="PERSONAL">Personal</option>
                </select>
                <button type="submit" className="pl-btn pl-btn-primary">
                    <Plus size={15} /> Add to My Day
                </button>
            </form>

            {/* Split Focus Workspace */}
            <div className="pl-grid-2">
                {/* Left: Today's Deliverables */}
                <div className="pl-card">
                    <div className="pl-card-head">
                        <h3 className="pl-card-title">
                            <CheckSquare size={17} color="#e6511e" /> Today&apos;s Deliverables
                        </h3>
                        <div className="pl-chips">
                            {[
                                { id: 'all', label: `All (${tasks.length})` },
                                { id: 'remaining', label: `Remaining (${remainingTasks.length})` },
                                { id: 'completed', label: `Done (${completedTasks.length})` }
                            ].map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    className={`pl-chip ${filter === c.id ? 'active' : ''}`}
                                    onClick={() => setFilter(c.id)}
                                >
                                    {c.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading && tasks.length === 0 ? (
                        <div className="pl-empty">Loading today&apos;s focus list...</div>
                    ) : tasks.length === 0 ? (
                        <div className="pl-empty">
                            <Coffee size={32} color="#94a3b8" style={{ marginBottom: 8 }} />
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>Your daily agenda is clear.</div>
                            <div style={{ marginTop: 3 }}>Use the quick-add bar above to queue your top priorities.</div>
                        </div>
                    ) : (
                        <div className="pl-list">
                            {filter !== 'completed' &&
                                remainingTasks.map((task) => (
                                    <div key={task.id} className="pl-task-row">
                                        <div className="pl-task-left">
                                            <input
                                                type="checkbox"
                                                className="pl-check"
                                                checked={false}
                                                onChange={() => handleToggleTask(task.id)}
                                            />
                                            <div onClick={() => onSelectTask && onSelectTask(task)}>
                                                <div className="pl-task-title">{task.title}</div>
                                                <div className="pl-task-meta">
                                                    <span>{task.reference_code || 'TSK'}</span>
                                                    <span>· {task.category || 'WORK'}</span>
                                                    {task.project_name && <span>· {task.project_name}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <StatusPillBadge status={task.priority || 'NORMAL'} />
                                    </div>
                                ))}

                            {filter !== 'remaining' && completedTasks.length > 0 && (
                                <div style={{ marginTop: filter === 'all' ? 10 : 0 }}>
                                    {filter === 'all' && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCompleted((s) => !s)}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 6,
                                                background: 'none',
                                                border: 'none',
                                                color: '#64748b',
                                                fontSize: 12,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                marginBottom: 8
                                            }}
                                        >
                                            {showCompleted ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            Completed Today ({completedTasks.length})
                                        </button>
                                    )}

                                    {(showCompleted || filter === 'completed') && (
                                        <div className="pl-list">
                                            {completedTasks.map((task) => (
                                                <div key={task.id} className="pl-task-row done">
                                                    <div className="pl-task-left">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-check"
                                                            checked
                                                            onChange={() => handleToggleTask(task.id)}
                                                        />
                                                        <div onClick={() => onSelectTask && onSelectTask(task)}>
                                                            <div className="pl-task-title">{task.title}</div>
                                                            <div className="pl-task-meta">
                                                                <span>{task.reference_code || 'TSK'}</span>
                                                                <span>· Completed</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <StatusPillBadge status={task.priority || 'NORMAL'} />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right: Live Timeline & Persisted Daily Scratchpad */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div className="pl-card">
                        <div className="pl-card-head">
                            <div>
                                <h3 className="pl-card-title">
                                    <Calendar size={17} color="#06272e" /> Today&apos;s Schedule (EAT)
                                </h3>
                                <p className="pl-card-sub">{meetings.length} meeting{meetings.length === 1 ? '' : 's'} scheduled</p>
                            </div>
                        </div>

                        <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                            {TIME_SLOTS.map((slot) => {
                                const slotMeetings = meetings.filter((m) => {
                                    const dt = new Date(m.start_time);
                                    return !Number.isNaN(dt.getTime()) && dt.getHours() === slot.hour;
                                });
                                const isNow = slot.hour === currentHour;
                                return (
                                    <div key={slot.hour} className={`pl-slot ${isNow ? 'is-now' : ''}`}>
                                        <span className="pl-slot-time">
                                            {slot.label}
                                            {isNow && <div style={{ fontSize: 10, fontWeight: 800 }}>NOW</div>}
                                        </span>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {slotMeetings.length > 0 ? (
                                                slotMeetings.map((m) => (
                                                    <div key={m.id} className="pl-meeting-chip">
                                                        <Video size={13} color="#ff9c7a" />
                                                        <span>{m.title}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <span style={{ fontSize: 12, color: '#94a3b8' }}>
                                                    {isNow ? 'Active focus block' : 'Open focus window'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pl-card">
                        <div className="pl-card-head" style={{ marginBottom: 10 }}>
                            <div>
                                <h3 className="pl-card-title">
                                    <Edit3 size={16} color="#e6511e" /> Daily Scratchpad &amp; Reflection
                                </h3>
                                <p className="pl-card-sub">Auto-saved locally for {todayKey}</p>
                            </div>
                        </div>
                        <textarea
                            className="pl-scratchpad"
                            value={dailyNote}
                            onChange={(e) => handleNoteChange(e.target.value)}
                            placeholder="Jot down quick meeting takeaways, blockers, or end-of-day wins..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyDayView;
