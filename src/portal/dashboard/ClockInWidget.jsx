import { useState, useEffect, useMemo } from 'react';
import { Clock, LogIn, LogOut, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { fetchAttendance, clockInStaff, clockOutStaff } from '../hr/hrService';
import { computeUserAttendanceSummary } from '../hr/hrPermissions';

const formatLiveEat = (date) =>
    date.toLocaleTimeString('en-KE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

const ClockInWidget = ({ user, navigate }) => {
    const [now, setNow] = useState(() => new Date());
    const [logs, setLogs] = useState([]);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let active = true;
        fetchAttendance().then((res) => {
            if (active) setLogs(res.data || []);
        });
        return () => {
            active = false;
        };
    }, []);

    const summary = useMemo(
        () => computeUserAttendanceSummary(user, logs, now),
        [user, logs, now]
    );

    const handleClockIn = async () => {
        setBusy(true);
        setNotice(null);
        try {
            await clockInStaff(user);
            const res = await fetchAttendance();
            setLogs(res.data || []);
            setNotice('Clocked in! Your shift has started.');
        } finally {
            setBusy(false);
        }
    };

    const handleClockOut = async () => {
        setBusy(true);
        setNotice(null);
        try {
            await clockOutStaff(user);
            const res = await fetchAttendance();
            setLogs(res.data || []);
            setNotice('Clocked out! Shift recorded.');
        } finally {
            setBusy(false);
        }
    };

    const rateTone =
        summary.attendanceRate >= 85
            ? '#10b981'
            : summary.attendanceRate >= 65
                ? '#f59e0b'
                : '#e6511e';

    return (
        <section className="dws-clock-card" aria-label="Daily Clock-In and Attendance">
            <div className="dws-clock-left">
                <div className="dws-clock-icon">
                    <Clock size={20} />
                </div>
                <div>
                    <div className="dws-clock-top-row">
                        <span className="dws-clock-time">{formatLiveEat(now)}</span>
                        <span className="dws-clock-tz">EAT</span>
                        {summary.isClockedIn && (
                            <span className="dws-clock-status is-active">
                                <span className="dws-clock-dot" /> On Shift · In {summary.todayEntry?.check_in}
                            </span>
                        )}
                        {summary.isCompleted && (
                            <span className="dws-clock-status is-done">
                                <CheckCircle2 size={12} /> Completed · {summary.todayEntry?.check_in} – {summary.todayEntry?.check_out}
                            </span>
                        )}
                        {!summary.isClockedIn && !summary.isCompleted && (
                            <span className="dws-clock-status is-idle">Not Clocked In</span>
                        )}
                    </div>
                    <div className="dws-clock-sub">
                        {notice || 'Track your daily attendance — synced live with HR & Staff.'}
                    </div>
                </div>
            </div>

            <div className="dws-clock-center">
                <div className="dws-clock-metric-head">
                    <span>My Monthly Attendance</span>
                    <strong style={{ color: rateTone }}>{summary.attendanceRate}%</strong>
                </div>
                <div className="dws-clock-bar">
                    <div
                        className="dws-clock-bar-fill"
                        style={{ width: `${summary.attendanceRate}%`, background: rateTone }}
                    />
                </div>
                <div className="dws-clock-metric-foot">
                    {summary.attendedDays} / {summary.workingDaysToDate} working days
                    {summary.lateDays > 0 ? ` · ${summary.lateDays} late` : ' · On time'}
                </div>
            </div>

            <div className="dws-clock-actions">
                {!summary.isClockedIn && !summary.isCompleted && (
                    <button
                        type="button"
                        className="dws-clock-btn dws-clock-btn-primary"
                        onClick={handleClockIn}
                        disabled={busy}
                    >
                        <LogIn size={15} /> {busy ? 'Clocking In...' : 'Clock In'}
                    </button>
                )}

                {summary.isClockedIn && (
                    <button
                        type="button"
                        className="dws-clock-btn dws-clock-btn-teal"
                        onClick={handleClockOut}
                        disabled={busy}
                    >
                        <LogOut size={15} /> {busy ? 'Clocking Out...' : 'Clock Out'}
                    </button>
                )}

                {summary.isCompleted && (
                    <span className="dws-clock-done-pill">
                        <CheckCircle2 size={14} /> Shift Logged
                    </span>
                )}

                <button
                    type="button"
                    className="dws-clock-link"
                    onClick={() => navigate('/portal/admin/hr?view=attendance')}
                >
                    Log <ArrowUpRight size={13} />
                </button>
            </div>
        </section>
    );
};

export default ClockInWidget;
