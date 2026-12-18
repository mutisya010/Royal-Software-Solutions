import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    CheckCircle2,
    Clock,
    AlertTriangle,
    Calendar,
    Flame,
    TrendingUp,
    Briefcase,
    Plus,
    ArrowRight,
    Sparkles,
    RefreshCw,
    Sun
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import StatusPillBadge from '../shared/StatusPillBadge';
import './plannerRevamp.css';

const getTimeGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

const PlannerDashboard = ({ onNavigateView, onOpenCreateTask }) => {
    const [dashData, setDashData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [taskFilter, setTaskFilter] = useState('all'); // 'all' | 'today' | 'overdue'

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            const data = await apiClient.planner.dashboard.get();
            setDashData(data);
        } catch (err) {
            console.error('Failed to load planner dashboard:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        apiClient.planner.dashboard
            .get()
            .then((data) => {
                if (active) setDashData(data);
            })
            .catch((err) => console.error('Failed to load planner dashboard:', err))
            .finally(() => {
                if (active) setLoading(false);
            });

        const onUpdated = () => loadDashboard();
        window.addEventListener('planner:taskUpdated', onUpdated);
        return () => {
            active = false;
            window.removeEventListener('planner:taskUpdated', onUpdated);
        };
    }, [loadDashboard]);

    const handleToggleTask = async (taskId) => {
        try {
            await apiClient.planner.tasks.toggleStatus(taskId);
            loadDashboard();
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    const handleToggleHabit = async (habitId) => {
        try {
            await apiClient.planner.habits.toggleToday(habitId);
            loadDashboard();
        } catch (err) {
            console.error('Failed to toggle habit:', err);
        }
    };

    const stats = dashData?.stats || {};
    const agendaTasks = useMemo(() => dashData?.agenda_tasks || [], [dashData]);
    const overdueTasks = useMemo(() => dashData?.overdue_tasks || [], [dashData]);
    const habits = useMemo(() => dashData?.habits || [], [dashData]);
    const goals = useMemo(() => dashData?.goals || [], [dashData]);

    const todayDone = agendaTasks.filter((t) => t.status === 'COMPLETED').length;
    const todayTotal = agendaTasks.length;
    const todayPct = todayTotal > 0 ? Math.round((todayDone / todayTotal) * 100) : 0;

    const currentUser = useMemo(() => apiClient.auth.getCurrentUser(), []);
    const greetingName =
        dashData?.user_name ||
        currentUser?.first_name ||
        (currentUser?.full_name ? currentUser.full_name.split(' ')[0] : null) ||
        currentUser?.username ||
        'Team Member';

    const combinedTasks = useMemo(() => {
        if (taskFilter === 'today') return agendaTasks.map((t) => ({ ...t, _isOverdue: false }));
        if (taskFilter === 'overdue') return overdueTasks.map((t) => ({ ...t, _isOverdue: true }));
        const seen = new Set();
        const merged = [];
        overdueTasks.forEach((t) => {
            seen.add(t.id);
            merged.push({ ...t, _isOverdue: true });
        });
        agendaTasks.forEach((t) => {
            if (!seen.has(t.id)) merged.push({ ...t, _isOverdue: false });
        });
        return merged;
    }, [agendaTasks, overdueTasks, taskFilter]);

    if (loading && !dashData) {
        return (
            <div className="pl-card" style={{ padding: '44px 24px', textAlign: 'center', color: '#64748b' }}>
                <RefreshCw size={24} className="spin" style={{ marginBottom: 10 }} />
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Loading Hybrid Planner Overview...</div>
            </div>
        );
    }

    return (
        <div className="pl-page">
            {/* Dark-Teal Command Header */}
            <div className="pl-header">
                <div className="pl-header-left">
                    <div className="pl-badges">
                        <span className="pl-pill pl-pill-orange">
                            <Sparkles size={12} /> Hybrid Planner
                        </span>
                        <span className="pl-pill pl-pill-muted">
                            {new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                    </div>
                    <h1 className="pl-title">
                        {getTimeGreeting()}, {greetingName}
                    </h1>
                    <p className="pl-subtitle">
                        {overdueTasks.length > 0
                            ? `You have ${overdueTasks.length} overdue item${overdueTasks.length > 1 ? 's' : ''} and ${stats.due_today_count || 0} deliverable${(stats.due_today_count || 0) === 1 ? '' : 's'} due today.`
                            : `Your schedule is on track — ${stats.due_today_count || 0} deliverable${(stats.due_today_count || 0) === 1 ? '' : 's'} queued for today.`}
                    </p>

                    <div className="pl-progress-wrap">
                        <div className="pl-progress-meta">
                            <span>Today&apos;s Execution Progress</span>
                            <strong>{todayDone} / {todayTotal} ({todayPct}%)</strong>
                        </div>
                        <div className="pl-progress-track">
                            <div className="pl-progress-fill" style={{ width: `${todayPct}%` }} />
                        </div>
                    </div>
                </div>

                <div className="pl-header-right">
                    <button type="button" className="pl-btn pl-btn-ghost" onClick={() => onNavigateView('my-day')}>
                        <Sun size={15} /> Open My Day
                    </button>
                    <button type="button" className="pl-btn pl-btn-ghost" onClick={() => onNavigateView('calendar')}>
                        <Calendar size={15} /> Calendar
                    </button>
                    <button type="button" className="pl-btn pl-btn-primary" onClick={onOpenCreateTask}>
                        <Plus size={15} /> New Task
                    </button>
                </div>
            </div>

            {/* Clean 4-Card KPI Strip (No Duplicate Numbers) */}
            <div className="pl-kpi-grid">
                <div className="pl-kpi-card" onClick={() => onNavigateView('my-day')}>
                    <div>
                        <div className="pl-kpi-label">Due Today</div>
                        <div className="pl-kpi-value">{stats.due_today_count || 0}</div>
                        <div className="pl-kpi-sub">{stats.my_pending_tasks || 0} total pending</div>
                    </div>
                    <div className="pl-kpi-icon pl-kpi-icon-orange"><Clock size={18} /></div>
                </div>

                <div className="pl-kpi-card" onClick={() => setTaskFilter('overdue')}>
                    <div>
                        <div className="pl-kpi-label">Overdue</div>
                        <div className="pl-kpi-value" style={{ color: (stats.overdue_count || 0) > 0 ? '#dc2626' : '#06272e' }}>
                            {stats.overdue_count || 0}
                        </div>
                        <div className="pl-kpi-sub">Needs attention</div>
                    </div>
                    <div className="pl-kpi-icon pl-kpi-icon-red"><AlertTriangle size={18} /></div>
                </div>

                <div className="pl-kpi-card" onClick={() => onNavigateView('projects')}>
                    <div>
                        <div className="pl-kpi-label">Active Projects</div>
                        <div className="pl-kpi-value">{stats.active_projects_count || 0}</div>
                        <div className="pl-kpi-sub">In-flight workstreams</div>
                    </div>
                    <div className="pl-kpi-icon"><Briefcase size={18} /></div>
                </div>

                <div className="pl-kpi-card" onClick={() => onNavigateView('analytics')}>
                    <div>
                        <div className="pl-kpi-label">Completed (7d)</div>
                        <div className="pl-kpi-value">{stats.completed_this_week || 0}</div>
                        <div className="pl-kpi-sub">Weekly delivery velocity</div>
                    </div>
                    <div className="pl-kpi-icon pl-kpi-icon-emerald"><CheckCircle2 size={18} /></div>
                </div>
            </div>

            {/* 2-Column Actionable Workspace */}
            <div className="pl-grid-2">
                {/* Left: Priority Execution Queue */}
                <div className="pl-card">
                    <div className="pl-card-head">
                        <div>
                            <h3 className="pl-card-title">Priority Execution Queue</h3>
                            <p className="pl-card-sub">Check off completed deliverables or switch to full task view</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <div className="pl-chips">
                                {[
                                    { id: 'all', label: `All (${overdueTasks.length + agendaTasks.length})` },
                                    { id: 'today', label: `Today (${agendaTasks.length})` },
                                    { id: 'overdue', label: `Overdue (${overdueTasks.length})` }
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        className={`pl-chip ${taskFilter === f.id ? 'active' : ''}`}
                                        onClick={() => setTaskFilter(f.id)}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                className="pl-btn pl-btn-outline"
                                style={{ padding: '5px 10px', fontSize: 12 }}
                                onClick={() => onNavigateView('tasks')}
                            >
                                All Tasks <ArrowRight size={12} />
                            </button>
                        </div>
                    </div>

                    {combinedTasks.length === 0 ? (
                        <div className="pl-empty">
                            <CheckCircle2 size={30} color="#10b981" style={{ marginBottom: 8 }} />
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>All clear for this filter!</div>
                            <div style={{ marginTop: 3 }}>Click &ldquo;New Task&rdquo; above to queue your next priority.</div>
                        </div>
                    ) : (
                        <div className="pl-list">
                            {combinedTasks.map((task) => {
                                const isDone = task.status === 'COMPLETED';
                                return (
                                    <div
                                        key={task.id}
                                        className={`pl-task-row ${task._isOverdue && !isDone ? 'overdue' : ''} ${isDone ? 'done' : ''}`}
                                    >
                                        <div className="pl-task-left">
                                            <input
                                                type="checkbox"
                                                className="pl-check"
                                                checked={isDone}
                                                onChange={() => handleToggleTask(task.id)}
                                            />
                                            <div>
                                                <div className="pl-task-title">{task.title}</div>
                                                <div className="pl-task-meta">
                                                    <span>{task.reference_code || 'TSK'}</span>
                                                    {task.project_name && <span>· {task.project_name}</span>}
                                                    {task._isOverdue && (
                                                        <span style={{ color: '#dc2626', fontWeight: 700 }}>
                                                            · Overdue ({task.due_date})
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <StatusPillBadge status={task.priority || 'NORMAL'} />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right: Habits + Strategic Goals */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {/* Habits */}
                    <div className="pl-card">
                        <div className="pl-card-head">
                            <div>
                                <h3 className="pl-card-title">
                                    <Flame size={17} color="#e6511e" /> Daily Habits
                                </h3>
                                <p className="pl-card-sub">Keep your consistency streak alive</p>
                            </div>
                            <button
                                type="button"
                                className="pl-btn pl-btn-outline"
                                style={{ padding: '5px 10px', fontSize: 12 }}
                                onClick={() => onNavigateView('habits')}
                            >
                                Manage
                            </button>
                        </div>

                        {habits.length === 0 ? (
                            <div className="pl-empty">No habits configured yet.</div>
                        ) : (
                            <div className="pl-list">
                                {habits.slice(0, 4).map((h) => (
                                    <div key={h.id} className={`pl-task-row ${h.completed_today ? 'done' : ''}`}>
                                        <div className="pl-task-left">
                                            <input
                                                type="checkbox"
                                                className="pl-check"
                                                checked={Boolean(h.completed_today)}
                                                onChange={() => handleToggleHabit(h.id)}
                                            />
                                            <div>
                                                <div className="pl-task-title">{h.title}</div>
                                                <div className="pl-task-meta">{h.frequency || 'Daily'}</div>
                                            </div>
                                        </div>
                                        <span className="habit-streak-pill">
                                            <Flame size={12} color="#e6511e" /> {h.current_streak || 0}d
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Strategic Goals */}
                    <div className="pl-card">
                        <div className="pl-card-head">
                            <div>
                                <h3 className="pl-card-title">
                                    <TrendingUp size={17} color="#06272e" /> Strategic Goals &amp; OKRs
                                </h3>
                                <p className="pl-card-sub">Active quarterly target progress</p>
                            </div>
                            <button
                                type="button"
                                className="pl-btn pl-btn-outline"
                                style={{ padding: '5px 10px', fontSize: 12 }}
                                onClick={() => onNavigateView('goals')}
                            >
                                View All
                            </button>
                        </div>

                        {goals.length === 0 ? (
                            <div className="pl-empty">No active goals tracked yet.</div>
                        ) : (
                            <div className="pl-list">
                                {goals.slice(0, 4).map((g) => (
                                    <div key={g.id} style={{ padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                                            <strong style={{ color: '#0f172a' }}>{g.title}</strong>
                                            <strong style={{ color: '#06272e' }}>{g.progress_pct || 0}%</strong>
                                        </div>
                                        <div style={{ height: 7, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                                            <div style={{ width: `${g.progress_pct || 0}%`, height: '100%', background: '#06272e', borderRadius: 999 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlannerDashboard;
