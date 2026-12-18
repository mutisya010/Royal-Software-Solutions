import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Users,
    UserPlus,
    Building2,
    Clock,
    Calendar,
    DollarSign,
    TrendingUp,
    FileText,
    Search,
    Download,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Edit3,
    Trash2,
    Eye,
    Lock,
    ShieldCheck,
    X,
    Upload,
    LayoutGrid,
    List
} from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';
import { apiClient } from '../services/apiClient';
import {
    getHrPermissions,
    getEmployeeName,
    getEmployeeDepartment,
    scopeEmployeesForUser,
    formatKes,
    computePerStaffAttendance
} from './hr/hrPermissions';
import {
    fetchEmployees,
    saveEmployeeRecord,
    removeEmployeeRecord,
    fetchDepartments,
    saveDepartmentRecord,
    fetchAttendance,
    clockInStaff,
    clockOutStaff,
    fetchLeaves,
    submitLeaveRequest,
    updateLeaveStatus,
    fetchPayroll,
    runMonthlyPayroll,
    fetchPerformance,
    addPerformanceReview,
    fetchHrDocuments,
    uploadHrDocument
} from './hr/hrService';
import './hr/hrStaff.css';

const VIEW_META = {
    dashboard: { title: 'HR & Staff Command Center', desc: 'Live headcount, department structure, attendance, and statutory payroll metrics.' },
    employees: { title: 'Staff Directory', desc: 'Manage employee profiles, roles, departments, and Kenyan statutory identifiers.' },
    departments: { title: 'Departments & Units', desc: 'Organize teams, department leads, and annual KES departmental budgets.' },
    attendance: { title: 'Attendance & Time Tracking', desc: 'Live staff clock-in/out logs and daily presence tracking (EAT).' },
    leave: { title: 'Leave Management', desc: 'Submit leave requests and manage HR/manager approvals.' },
    payroll: { title: 'Statutory Payroll (KES)', desc: 'Kenya PAYE, NSSF, SHA/SHIF, and Housing Levy calculation and monthly runs.' },
    performance: { title: 'Performance Reviews', desc: 'Track quarterly staff appraisals, KPI ratings, and career progression.' },
    documents: { title: 'HR Documents & Policies', desc: 'Central repository for contracts, HR handbooks, and statutory compliance filings.' },
    reports: { title: 'HR Analytics & Exports', desc: 'Export workforce, attendance, and payroll summaries in CSV format.' }
};

const initialsOf = (name) =>
    String(name || 'ST')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('');

const EMPTY_EMP_FORM = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    job_title: '',
    department: 'Operations',
    employment_type: 'Full-Time',
    status: 'Active',
    basic_salary: '',
    kra_pin: '',
    nssf_number: '',
    sha_number: '',
    date_joined: new Date().toISOString().slice(0, 10)
};

const HRStaff = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeView = VIEW_META[searchParams.get('view')] ? searchParams.get('view') : 'dashboard';
    const currentUser = apiClient.auth.getCurrentUser();
    const perms = useMemo(() => getHrPermissions(currentUser), [currentUser]);
    const companyName = currentUser?.company_name || 'Royal Software Solutions Ltd';

    const [rawEmployees, setRawEmployees] = useState([]);
    const [empSource, setEmpSource] = useState('live');
    const [departments, setDepartments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [payrollRows, setPayrollRows] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [hrDocs, setHrDocs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    // Filters
    const [search, setSearch] = useState('');
    const [deptFilter, setDeptFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [dirLayout, setDirLayout] = useState('table'); // 'table' | 'cards'

    // Modals & Drawers
    const [empModalOpen, setEmpModalOpen] = useState(false);
    const [editingEmp, setEditingEmp] = useState(null);
    const [empForm, setEmpForm] = useState(EMPTY_EMP_FORM);
    const [savingEmp, setSavingEmp] = useState(false);
    const [viewingEmp, setViewingEmp] = useState(null);

    const [deptModalOpen, setDeptModalOpen] = useState(false);
    const [deptForm, setDeptForm] = useState({ name: '', head: '', budget_kes: '' });

    const [leaveModalOpen, setLeaveModalOpen] = useState(false);
    const [leaveForm, setLeaveForm] = useState({
        leave_type: 'Annual Leave',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
        reason: ''
    });

    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [reviewForm, setReviewForm] = useState({ employee_name: '', period: 'Q4 2026', rating: '4.5', notes: '' });

    const [docModalOpen, setDocModalOpen] = useState(false);
    const [docForm, setDocForm] = useState({ title: '', category: 'Employment Contract', file: null });

    const showToast = (message, type = 'success') => setToast({ message, type });

    const loadAllHrData = useCallback(async () => {
        setLoading(true);
        const empRes = await fetchEmployees();
        setRawEmployees(empRes.data);
        setEmpSource(empRes.source);

        const [deptRes, attRes, lvRes, payRes, perfRes, docRes] = await Promise.all([
            fetchDepartments(empRes.data),
            fetchAttendance(),
            fetchLeaves(),
            fetchPayroll(empRes.data),
            fetchPerformance(),
            fetchHrDocuments()
        ]);

        setDepartments(deptRes.data);
        setAttendance(attRes.data);
        setLeaves(lvRes.data);
        setPayrollRows(payRes.data);
        setReviews(perfRes.data);
        setHrDocs(docRes.data);
        setLoading(false);
    }, []);

    useEffect(() => {
        let mounted = true;
        fetchEmployees().then(async (empRes) => {
            if (!mounted) return;
            setRawEmployees(empRes.data);
            setEmpSource(empRes.source);
            const [deptRes, attRes, lvRes, payRes, perfRes, docRes] = await Promise.all([
                fetchDepartments(empRes.data),
                fetchAttendance(),
                fetchLeaves(),
                fetchPayroll(empRes.data),
                fetchPerformance(),
                fetchHrDocuments()
            ]);
            if (!mounted) return;
            setDepartments(deptRes.data);
            setAttendance(attRes.data);
            setLeaves(lvRes.data);
            setPayrollRows(payRes.data);
            setReviews(perfRes.data);
            setHrDocs(docRes.data);
            setLoading(false);
        });
        return () => {
            mounted = false;
        };
    }, []);

    const scopedEmployees = useMemo(
        () => scopeEmployeesForUser(rawEmployees, currentUser, perms),
        [rawEmployees, currentUser, perms]
    );

    const filteredEmployees = useMemo(() => {
        const q = search.trim().toLowerCase();
        return scopedEmployees.filter((emp) => {
            const name = getEmployeeName(emp).toLowerCase();
            const email = String(emp.email || '').toLowerCase();
            const role = String(emp.job_title || emp.role || '').toLowerCase();
            const dept = getEmployeeDepartment(emp);
            const status = emp.status || (emp.is_active === false ? 'Inactive' : 'Active');

            if (deptFilter !== 'All' && dept !== deptFilter) return false;
            if (statusFilter !== 'All' && status.toLowerCase() !== statusFilter.toLowerCase()) return false;
            if (q && !name.includes(q) && !email.includes(q) && !role.includes(q) && !dept.toLowerCase().includes(q)) {
                return false;
            }
            return true;
        });
    }, [scopedEmployees, search, deptFilter, statusFilter]);

    const metrics = useMemo(() => {
        const total = scopedEmployees.length;
        const active = scopedEmployees.filter(
            (e) => e.is_active !== false && String(e.status || 'Active').toLowerCase() === 'active'
        ).length;
        const pendingLeaves = leaves.filter((l) => String(l.status || '').toLowerCase() === 'pending').length;
        const totalNetPayroll = payrollRows.reduce((sum, r) => sum + Number(r.netPay || r.net_pay || 0), 0);

        const deptMap = {};
        scopedEmployees.forEach((e) => {
            const d = getEmployeeDepartment(e);
            deptMap[d] = (deptMap[d] || 0) + 1;
        });
        const deptChart = Object.entries(deptMap).map(([name, staff]) => ({ name, staff }));

        return { total, active, pendingLeaves, totalNetPayroll, deptChart, deptNames: Object.keys(deptMap) };
    }, [scopedEmployees, leaves, payrollRows]);

    const attendanceAnalysis = useMemo(
        () => computePerStaffAttendance(scopedEmployees, attendance),
        [scopedEmployees, attendance]
    );

    const handleExportAttendanceCsv = () => {
        const headers = ['Staff Member', 'Department', 'Attended Days', 'Working Days', 'On Time', 'Late', 'Absent', 'Attendance %', 'Punctuality %'];
        const rows = attendanceAnalysis.perStaff.map((s) => [
            s.name,
            s.department,
            s.attendedDays,
            s.workingDaysToDate,
            s.onTimeDays,
            s.lateDays,
            s.absentDays,
            `${s.attendanceRate}%`,
            `${s.punctualityRate}%`
        ]);
        const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `royal-staff-attendance-rates-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported per-staff attendance percentages for ${attendanceAnalysis.perStaff.length} staff.`);
    };

    const openAddEmployee = () => {
        setEditingEmp(null);
        setEmpForm(EMPTY_EMP_FORM);
        setEmpModalOpen(true);
    };

    const openEditEmployee = (emp) => {
        setEditingEmp(emp);
        setEmpForm({
            first_name: emp.first_name || getEmployeeName(emp).split(' ')[0] || '',
            last_name: emp.last_name || getEmployeeName(emp).split(' ').slice(1).join(' ') || '',
            email: emp.email || '',
            phone: emp.phone || emp.phone_number || '',
            job_title: emp.job_title || emp.role || '',
            department: getEmployeeDepartment(emp),
            employment_type: emp.employment_type || 'Full-Time',
            status: emp.status || 'Active',
            basic_salary: emp.basic_salary || emp.salary || '',
            kra_pin: emp.kra_pin || emp.tax_pin || '',
            nssf_number: emp.nssf_number || '',
            sha_number: emp.sha_number || '',
            date_joined: emp.date_joined || new Date().toISOString().slice(0, 10)
        });
        setEmpModalOpen(true);
    };

    const handleSaveEmployee = async (e) => {
        e.preventDefault();
        setSavingEmp(true);
        try {
            const payload = {
                ...empForm,
                full_name: `${empForm.first_name} ${empForm.last_name}`.trim(),
                basic_salary: empForm.basic_salary ? Number(empForm.basic_salary) : 0
            };
            await saveEmployeeRecord(payload, editingEmp?.id || null);
            setEmpModalOpen(false);
            showToast(editingEmp ? 'Employee record updated.' : 'New employee onboarded successfully.');
            await loadAllHrData();
        } catch (err) {
            showToast(err?.message || 'Failed to save employee to backend.', 'error');
        } finally {
            setSavingEmp(false);
        }
    };

    const handleDeleteEmployee = async (emp) => {
        if (!perms.canDeleteEmployee) return;
        if (!window.confirm(`Remove ${getEmployeeName(emp)} from staff directory?`)) return;
        try {
            await removeEmployeeRecord(emp);
            setViewingEmp(null);
            showToast('Employee removed.');
            await loadAllHrData();
        } catch (err) {
            showToast(err?.message || 'Could not delete employee.', 'error');
        }
    };

    const handleClockIn = async () => {
        await clockInStaff(currentUser);
        showToast('Clocked in successfully (EAT).');
        const att = await fetchAttendance();
        setAttendance(att.data);
    };

    const handleClockOut = async () => {
        await clockOutStaff(currentUser);
        showToast('Clocked out recorded (EAT).');
        const att = await fetchAttendance();
        setAttendance(att.data);
    };

    const handleSaveDepartment = async (e) => {
        e.preventDefault();
        if (!deptForm.name.trim()) return;
        await saveDepartmentRecord(deptForm);
        setDeptModalOpen(false);
        setDeptForm({ name: '', head: '', budget_kes: '' });
        showToast('Department saved.');
        const res = await fetchDepartments(rawEmployees);
        setDepartments(res.data);
    };

    const handleSubmitLeave = async (e) => {
        e.preventDefault();
        await submitLeaveRequest(leaveForm, currentUser);
        setLeaveModalOpen(false);
        setLeaveForm({
            leave_type: 'Annual Leave',
            start_date: new Date().toISOString().slice(0, 10),
            end_date: new Date().toISOString().slice(0, 10),
            reason: ''
        });
        showToast('Leave request submitted for approval.');
        const res = await fetchLeaves();
        setLeaves(res.data);
    };

    const handleLeaveDecision = async (leave, decision) => {
        await updateLeaveStatus(leave, decision);
        showToast(`Leave request ${decision.toLowerCase()}.`);
        const res = await fetchLeaves();
        setLeaves(res.data);
    };

    const handleRunPayroll = async () => {
        if (!perms.canRunPayroll) return;
        const period = new Date().toLocaleDateString('en-KE', { month: 'long', year: 'numeric' });
        await runMonthlyPayroll(period, scopedEmployees);
        showToast(`Processed statutory KES payroll for ${period}.`);
        const res = await fetchPayroll(scopedEmployees);
        setPayrollRows(res.data);
    };

    const handleAddReview = async (e) => {
        e.preventDefault();
        if (!reviewForm.employee_name.trim()) return;
        await addPerformanceReview(reviewForm);
        setReviewModalOpen(false);
        setReviewForm({ employee_name: '', period: 'Q4 2026', rating: '4.5', notes: '' });
        showToast('Performance review logged.');
        const res = await fetchPerformance();
        setReviews(res.data);
    };

    const handleUploadDoc = async (e) => {
        e.preventDefault();
        if (!docForm.title.trim()) return;
        await uploadHrDocument({ title: docForm.title, category: docForm.category }, docForm.file);
        setDocModalOpen(false);
        setDocForm({ title: '', category: 'Employment Contract', file: null });
        showToast('HR document saved.');
        const res = await fetchHrDocuments();
        setHrDocs(res.data);
    };

    const handleExportEmployeesCsv = () => {
        const headers = ['Name', 'Role', 'Department', 'Email', 'Phone', 'Status', 'Date Joined'];
        const rows = scopedEmployees.map((e) => [
            getEmployeeName(e),
            e.job_title || e.role || 'Staff',
            getEmployeeDepartment(e),
            e.email || '',
            e.phone || e.phone_number || '',
            e.status || 'Active',
            e.date_joined || ''
        ]);
        const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `royal-staff-directory-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported ${scopedEmployees.length} staff records to CSV.`);
    };

    const meta = VIEW_META[activeView];

    const renderRestricted = (featureName) => (
        <div className="hr-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <Lock size={28} color="#dc2626" style={{ marginBottom: 10 }} />
            <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>{featureName} Restricted</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: '#64748b' }}>
                Your account does not have clearance to view {featureName.toLowerCase()}. Contact HR or an Administrator.
            </p>
        </div>
    );

    return (
        <div className="hr-page">
            {/* Dark-Teal Command Header */}
            <div className="hr-header">
                <div className="hr-header-left">
                    <div className="hr-badges">
                        <span className="hr-pill hr-pill-orange">
                            <ShieldCheck size={12} /> {perms.scopeLabel}
                        </span>
                        <span className="hr-pill hr-pill-muted">
                            <Building2 size={12} /> {companyName}
                        </span>
                        <span className="hr-pill hr-pill-emerald">
                            {empSource === 'live' ? 'Live /api/v1/hr/ Connected' : 'Offline Sync Mode'}
                        </span>
                    </div>
                    <h2 className="hr-title">{meta.title}</h2>
                    <p className="hr-subtitle">{meta.desc}</p>
                </div>

                <div className="hr-header-actions">
                    <button type="button" className="hr-btn hr-btn-ghost" onClick={loadAllHrData} disabled={loading}>
                        <RefreshCw size={14} /> {loading ? 'Syncing...' : 'Refresh'}
                    </button>
                    {activeView === 'attendance' && (
                        <>
                            <button type="button" className="hr-btn hr-btn-primary" onClick={handleClockIn}>
                                <Clock size={14} /> Clock In
                            </button>
                            <button type="button" className="hr-btn hr-btn-ghost" onClick={handleClockOut}>
                                Clock Out
                            </button>
                        </>
                    )}
                    {activeView === 'leave' && (
                        <button type="button" className="hr-btn hr-btn-primary" onClick={() => setLeaveModalOpen(true)}>
                            <Calendar size={14} /> Request Leave
                        </button>
                    )}
                    {activeView === 'departments' && perms.canManageDepartments && (
                        <button type="button" className="hr-btn hr-btn-primary" onClick={() => setDeptModalOpen(true)}>
                            <Building2 size={14} /> Add Department
                        </button>
                    )}
                    {activeView === 'payroll' && perms.canRunPayroll && (
                        <button type="button" className="hr-btn hr-btn-primary" onClick={handleRunPayroll}>
                            <DollarSign size={14} /> Run Monthly Payroll
                        </button>
                    )}
                    {(activeView === 'dashboard' || activeView === 'employees') && perms.canCreateEmployee && (
                        <button type="button" className="hr-btn hr-btn-primary" onClick={openAddEmployee}>
                            <UserPlus size={14} /> Add Employee
                        </button>
                    )}
                </div>
            </div>

            {toast && (
                <div className={`hr-banner ${toast.type === 'error' ? 'hr-banner-error' : 'hr-banner-success'}`}>
                    <span>{toast.message}</span>
                    <button type="button" onClick={() => setToast(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* VIEW 1: DASHBOARD OVERVIEW */}
            {activeView === 'dashboard' && (
                <>
                    <div className="hr-kpi-grid">
                        <div className="hr-kpi-card">
                            <div>
                                <div className="hr-kpi-label">Total Staff</div>
                                <div className="hr-kpi-value">{metrics.total}</div>
                                <div className="hr-kpi-sub">{metrics.active} active employees</div>
                            </div>
                            <div className="hr-kpi-icon"><Users size={18} /></div>
                        </div>
                        <div className="hr-kpi-card">
                            <div>
                                <div className="hr-kpi-label">Departments</div>
                                <div className="hr-kpi-value">{departments.length}</div>
                                <div className="hr-kpi-sub">Active operational units</div>
                            </div>
                            <div className="hr-kpi-icon hr-kpi-icon-orange"><Building2 size={18} /></div>
                        </div>
                        <div className="hr-kpi-card">
                            <div>
                                <div className="hr-kpi-label">Pending Leaves</div>
                                <div className="hr-kpi-value">{metrics.pendingLeaves}</div>
                                <div className="hr-kpi-sub">Awaiting HR/Lead review</div>
                            </div>
                            <div className="hr-kpi-icon hr-kpi-icon-amber"><Calendar size={18} /></div>
                        </div>
                        <div className="hr-kpi-card">
                            <div>
                                <div className="hr-kpi-label">{perms.canViewPayroll ? 'Est. Monthly Net' : 'Avg Attendance Rate'}</div>
                                <div className="hr-kpi-value">
                                    {perms.canViewPayroll ? formatKes(metrics.totalNetPayroll) : `${attendanceAnalysis.avgAttendanceRate}%`}
                                </div>
                                <div className="hr-kpi-sub">
                                    {perms.canViewPayroll
                                        ? `Avg attendance: ${attendanceAnalysis.avgAttendanceRate}%`
                                        : `${attendanceAnalysis.workingDaysToDate} working days this month`}
                                </div>
                            </div>
                            <div className="hr-kpi-icon hr-kpi-icon-emerald">
                                {perms.canViewPayroll ? <DollarSign size={18} /> : <Clock size={18} />}
                            </div>
                        </div>
                    </div>

                    <div className="hr-grid-2">
                        <div className="hr-card">
                            <h3 style={{ margin: '0 0 14px', fontSize: 15, color: '#06272e' }}>Headcount by Department</h3>
                            {metrics.deptChart.length === 0 ? (
                                <div className="hr-empty">No staff records synced yet. Add your first employee to see live headcount charts.</div>
                            ) : (
                                <div style={{ width: '100%', height: 240 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={metrics.deptChart}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                                            <Tooltip />
                                            <Bar dataKey="staff" fill="#06272e" radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        <div className="hr-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                <h3 style={{ margin: 0, fontSize: 15, color: '#06272e' }}>Quick Navigation</h3>
                                {perms.canExport && (
                                    <button type="button" className="hr-btn hr-btn-outline" style={{ padding: '6px 10px', fontSize: 12 }} onClick={handleExportEmployeesCsv}>
                                        <Download size={13} /> Export Staff CSV
                                    </button>
                                )}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                {[
                                    { label: 'Staff Directory', view: 'employees', icon: Users },
                                    { label: 'Attendance', view: 'attendance', icon: Clock },
                                    { label: 'Leave Tracking', view: 'leave', icon: Calendar },
                                    ...(perms.canViewPayroll ? [{ label: 'KES Payroll', view: 'payroll', icon: DollarSign }] : [])
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.view}
                                            type="button"
                                            className="hr-btn hr-btn-outline"
                                            style={{ justifyContent: 'flex-start', padding: '12px 14px' }}
                                            onClick={() => setSearchParams({ view: item.view })}
                                        >
                                            <Icon size={15} color="#e6511e" /> {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* VIEW 2: EMPLOYEES DIRECTORY */}
            {activeView === 'employees' && (
                <>
                    <div className="hr-toolbar">
                        <div className="hr-search-wrap">
                            <Search size={14} className="hr-search-icon" />
                            <input
                                type="text"
                                className="hr-input"
                                placeholder="Search by name, email, job title, or department..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <select className="hr-select" style={{ width: 'auto' }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                            <option value="All">All Departments</option>
                            {metrics.deptNames.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <select className="hr-select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="On Leave">On Leave</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                            <button type="button" className={`hr-btn ${dirLayout === 'table' ? 'hr-btn-teal' : 'hr-btn-outline'}`} style={{ padding: '8px 10px' }} onClick={() => setDirLayout('table')} aria-label="Table view">
                                <List size={14} />
                            </button>
                            <button type="button" className={`hr-btn ${dirLayout === 'cards' ? 'hr-btn-teal' : 'hr-btn-outline'}`} style={{ padding: '8px 10px' }} onClick={() => setDirLayout('cards')} aria-label="Card view">
                                <LayoutGrid size={14} />
                            </button>
                        </div>
                        {perms.canExport && (
                            <button type="button" className="hr-btn hr-btn-outline" onClick={handleExportEmployeesCsv}>
                                <Download size={14} /> CSV
                            </button>
                        )}
                    </div>

                    {filteredEmployees.length === 0 ? (
                        <div className="hr-card hr-empty">
                            <Users size={30} color="#94a3b8" />
                            <h4 style={{ margin: '10px 0 4px', color: '#0f172a' }}>No staff records found</h4>
                            <p style={{ margin: 0, fontSize: 13 }}>
                                {scopedEmployees.length === 0
                                    ? 'Click "Add Employee" to onboard staff directly into /api/v1/hr/employees/.'
                                    : 'Try adjusting your search or department filters.'}
                            </p>
                        </div>
                    ) : dirLayout === 'table' ? (
                        <div className="hr-panel">
                            <div className="hr-table-scroll">
                                <table className="hr-table">
                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>Role &amp; Department</th>
                                            <th>Contact</th>
                                            {perms.canViewPayroll && <th>Basic Salary</th>}
                                            <th>Status</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredEmployees.map((emp) => {
                                            const name = getEmployeeName(emp);
                                            const status = emp.status || (emp.is_active === false ? 'Inactive' : 'Active');
                                            return (
                                                <tr key={emp.id}>
                                                    <td>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div className="hr-avatar">{initialsOf(name)}</div>
                                                            <div>
                                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{name}</div>
                                                                <div style={{ fontSize: 11.5, color: '#64748b' }}>ID #{emp.id}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div style={{ fontWeight: 600 }}>{emp.job_title || emp.role || 'Staff'}</div>
                                                        <div style={{ fontSize: 12, color: '#64748b' }}>{getEmployeeDepartment(emp)}</div>
                                                    </td>
                                                    <td>
                                                        <div>{emp.email || '—'}</div>
                                                        <div style={{ fontSize: 12, color: '#64748b' }}>{emp.phone || emp.phone_number || '—'}</div>
                                                    </td>
                                                    {perms.canViewPayroll && (
                                                        <td style={{ fontWeight: 700, color: '#06272e' }}>
                                                            {formatKes(emp.basic_salary || emp.salary || 0)}
                                                        </td>
                                                    )}
                                                    <td>
                                                        <span className={`hr-status hr-status-${status.toLowerCase().replace(/\s+/g, '_')}`}>
                                                            {status}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div style={{ display: 'inline-flex', gap: 6 }}>
                                                            <button type="button" className="hr-btn hr-btn-outline" style={{ padding: '6px 9px' }} onClick={() => setViewingEmp(emp)} title="View profile">
                                                                <Eye size={13} />
                                                            </button>
                                                            {perms.canEditEmployee && (
                                                                <button type="button" className="hr-btn hr-btn-outline" style={{ padding: '6px 9px' }} onClick={() => openEditEmployee(emp)} title="Edit">
                                                                    <Edit3 size={13} />
                                                                </button>
                                                            )}
                                                            {perms.canDeleteEmployee && (
                                                                <button type="button" className="hr-btn hr-btn-danger-soft" style={{ padding: '6px 9px' }} onClick={() => handleDeleteEmployee(emp)} title="Delete">
                                                                    <Trash2 size={13} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="hr-grid-3">
                            {filteredEmployees.map((emp) => {
                                const name = getEmployeeName(emp);
                                const status = emp.status || 'Active';
                                return (
                                    <div key={emp.id} className="hr-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div className="hr-avatar">{initialsOf(name)}</div>
                                                <div>
                                                    <div style={{ fontWeight: 700 }}>{name}</div>
                                                    <div style={{ fontSize: 12, color: '#64748b' }}>{emp.job_title || emp.role || 'Staff'}</div>
                                                </div>
                                            </div>
                                            <span className={`hr-status hr-status-${status.toLowerCase().replace(/\s+/g, '_')}`}>{status}</span>
                                        </div>
                                        <div style={{ fontSize: 12.5, color: '#475569' }}>
                                            <div><strong>Dept:</strong> {getEmployeeDepartment(emp)}</div>
                                            <div><strong>Email:</strong> {emp.email || '—'}</div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                                            <button type="button" className="hr-btn hr-btn-outline" style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: 12 }} onClick={() => setViewingEmp(emp)}>
                                                View Profile
                                            </button>
                                            {perms.canEditEmployee && (
                                                <button type="button" className="hr-btn hr-btn-teal" style={{ padding: '7px 10px', fontSize: 12 }} onClick={() => openEditEmployee(emp)}>
                                                    Edit
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {/* VIEW 3: DEPARTMENTS */}
            {activeView === 'departments' && (
                <div className="hr-grid-3">
                    {departments.length === 0 ? (
                        <div className="hr-card hr-empty" style={{ gridColumn: '1 / -1' }}>
                            No departments yet. Create a department to organize staff and budgets.
                        </div>
                    ) : (
                        departments.map((d) => (
                            <div key={d.id || d.name} className="hr-card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                    <strong style={{ fontSize: 15, color: '#06272e' }}>{d.name}</strong>
                                    <span className="hr-status hr-status-active">{d.staffCount ?? d.staff_count ?? 0} Staff</span>
                                </div>
                                <div style={{ fontSize: 13, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <div><strong>Lead:</strong> {d.head || d.manager_name || 'Unassigned'}</div>
                                    {perms.canViewPayroll && (
                                        <div><strong>Annual Budget:</strong> {formatKes(d.budget_kes || d.budget || 0)}</div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* VIEW 4: ATTENDANCE */}
            {activeView === 'attendance' && (
                <>
                    {/* Per-Staff Monthly Attendance Percentage Analysis */}
                    <div className="hr-panel">
                        <div className="hr-panel-head">
                            <div>
                                <strong style={{ color: '#06272e' }}>Per-Staff Attendance Percentage (Current Month)</strong>
                                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                    Calculated over {attendanceAnalysis.workingDaysToDate} working days elapsed · Team average:{' '}
                                    <strong style={{ color: '#06272e' }}>{attendanceAnalysis.avgAttendanceRate}%</strong>
                                </div>
                            </div>
                            {perms.canExport && attendanceAnalysis.perStaff.length > 0 && (
                                <button
                                    type="button"
                                    className="hr-btn hr-btn-outline"
                                    style={{ padding: '6px 12px', fontSize: 12 }}
                                    onClick={handleExportAttendanceCsv}
                                >
                                    <Download size={13} /> Export Attendance % CSV
                                </button>
                            )}
                        </div>
                        {attendanceAnalysis.perStaff.length === 0 ? (
                            <div className="hr-empty">
                                No staff attendance records yet. Clock in from the Dashboard or above to start calculating per-staff rates.
                            </div>
                        ) : (
                            <div className="hr-table-scroll">
                                <table className="hr-table">
                                    <thead>
                                        <tr>
                                            <th>Staff Member</th>
                                            <th>Attended / Working Days</th>
                                            <th>On Time / Late / Absent</th>
                                            <th>Punctuality</th>
                                            <th style={{ minWidth: 190 }}>Attendance Rate (%)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceAnalysis.perStaff.map((st) => {
                                            const barColor =
                                                st.attendanceRate >= 85
                                                    ? '#10b981'
                                                    : st.attendanceRate >= 65
                                                        ? '#f59e0b'
                                                        : '#e6511e';
                                            return (
                                                <tr key={st.key}>
                                                    <td>
                                                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{st.name}</div>
                                                        <div style={{ fontSize: 12, color: '#64748b' }}>{st.department}</div>
                                                    </td>
                                                    <td style={{ fontWeight: 600 }}>
                                                        {st.attendedDays} / {st.workingDaysToDate} days
                                                    </td>
                                                    <td style={{ fontSize: 12.5, color: '#475569' }}>
                                                        <span style={{ color: '#047857', fontWeight: 600 }}>{st.onTimeDays} on time</span>
                                                        {' · '}
                                                        <span style={{ color: '#c2410c', fontWeight: 600 }}>{st.lateDays} late</span>
                                                        {' · '}
                                                        <span style={{ color: '#64748b' }}>{st.absentDays} absent</span>
                                                    </td>
                                                    <td style={{ fontWeight: 600 }}>{st.punctualityRate}%</td>
                                                    <td>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div style={{ flex: 1, height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                                                                <div style={{ width: `${st.attendanceRate}%`, height: '100%', background: barColor, borderRadius: 999 }} />
                                                            </div>
                                                            <strong style={{ minWidth: 38, textAlign: 'right', color: barColor }}>
                                                                {st.attendanceRate}%
                                                            </strong>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Raw Daily Clock-In / Clock-Out Log */}
                    <div className="hr-panel">
                        <div className="hr-panel-head">
                            <strong style={{ color: '#06272e' }}>Daily Attendance Log (EAT)</strong>
                            <span style={{ fontSize: 12.5, color: '#64748b' }}>{attendance.length} records</span>
                        </div>
                        {attendance.length === 0 ? (
                            <div className="hr-empty">No attendance logs yet. Use <strong>Clock In</strong> above to start today&apos;s shift.</div>
                        ) : (
                            <div className="hr-table-scroll">
                                <table className="hr-table">
                                    <thead>
                                        <tr>
                                            <th>Staff Member</th>
                                            <th>Date</th>
                                            <th>Check In</th>
                                            <th>Check Out</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendance.map((row) => (
                                            <tr key={row.id}>
                                                <td style={{ fontWeight: 600 }}>{row.employee_name || 'Staff'}</td>
                                                <td>{row.date}</td>
                                                <td>{row.check_in || '—'}</td>
                                                <td>{row.check_out || '—'}</td>
                                                <td>
                                                    <span className={`hr-status hr-status-${String(row.status || 'present').toLowerCase()}`}>
                                                        {row.status || 'Present'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* VIEW 5: LEAVE TRACKING */}
            {activeView === 'leave' && (
                <div className="hr-panel">
                    <div className="hr-panel-head">
                        <strong style={{ color: '#06272e' }}>Leave Requests &amp; Approvals</strong>
                        <button type="button" className="hr-btn hr-btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setLeaveModalOpen(true)}>
                            <Calendar size={13} /> New Request
                        </button>
                    </div>
                    {leaves.length === 0 ? (
                        <div className="hr-empty">No leave requests submitted yet.</div>
                    ) : (
                        <div className="hr-table-scroll">
                            <table className="hr-table">
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Leave Type</th>
                                        <th>Dates</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        {perms.canApproveLeave && <th style={{ textAlign: 'right' }}>Decision</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaves.map((lv) => (
                                        <tr key={lv.id}>
                                            <td style={{ fontWeight: 600 }}>{lv.employee_name}</td>
                                            <td>{lv.leave_type}</td>
                                            <td style={{ whiteSpace: 'nowrap' }}>{lv.start_date} → {lv.end_date}</td>
                                            <td>{lv.reason || '—'}</td>
                                            <td>
                                                <span className={`hr-status hr-status-${String(lv.status || 'pending').toLowerCase()}`}>
                                                    {lv.status || 'Pending'}
                                                </span>
                                            </td>
                                            {perms.canApproveLeave && (
                                                <td style={{ textAlign: 'right' }}>
                                                    {String(lv.status || '').toLowerCase() === 'pending' ? (
                                                        <div style={{ display: 'inline-flex', gap: 6 }}>
                                                            <button type="button" className="hr-btn hr-btn-teal" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => handleLeaveDecision(lv, 'Approved')}>
                                                                <CheckCircle2 size={12} /> Approve
                                                            </button>
                                                            <button type="button" className="hr-btn hr-btn-danger-soft" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => handleLeaveDecision(lv, 'Rejected')}>
                                                                <XCircle size={12} /> Reject
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span style={{ fontSize: 12, color: '#94a3b8' }}>Finalized</span>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* VIEW 6: STATUTORY PAYROLL (KES — PERMISSION GATED) */}
            {activeView === 'payroll' && (
                !perms.canViewPayroll ? renderRestricted('Statutory Payroll') : (
                    <div className="hr-panel">
                        <div className="hr-panel-head">
                            <div>
                                <strong style={{ color: '#06272e' }}>Kenya Statutory Payroll Register (KES)</strong>
                                <div style={{ fontSize: 12, color: '#64748b' }}>Includes PAYE, NSSF Tier I+II, SHA/SHIF (2.75%), and Housing Levy (1.5%).</div>
                            </div>
                        </div>
                        {payrollRows.length === 0 ? (
                            <div className="hr-empty">No employees with salary records found. Add employees with basic salary to compute payroll.</div>
                        ) : (
                            <div className="hr-table-scroll">
                                <table className="hr-table">
                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>Period</th>
                                            <th>Gross (KES)</th>
                                            <th>PAYE</th>
                                            <th>NSSF / SHA / Levy</th>
                                            <th>Net Pay (KES)</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payrollRows.map((row) => (
                                            <tr key={row.id}>
                                                <td>
                                                    <div style={{ fontWeight: 700 }}>{row.employee_name}</div>
                                                    <div style={{ fontSize: 11.5, color: '#64748b' }}>PIN: {row.kra_pin || '—'}</div>
                                                </td>
                                                <td>{row.period}</td>
                                                <td style={{ fontWeight: 600 }}>{formatKes(row.gross)}</td>
                                                <td>{formatKes(row.paye)}</td>
                                                <td style={{ fontSize: 12, color: '#475569' }}>
                                                    {formatKes((row.nssf || 0) + (row.sha || 0) + (row.housingLevy || 0))}
                                                </td>
                                                <td style={{ fontWeight: 800, color: '#06272e' }}>{formatKes(row.netPay)}</td>
                                                <td>
                                                    <span className={`hr-status hr-status-${String(row.status || 'draft').toLowerCase()}`}>
                                                        {row.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )
            )}

            {/* VIEW 7: PERFORMANCE */}
            {activeView === 'performance' && (
                <div className="hr-panel">
                    <div className="hr-panel-head">
                        <strong style={{ color: '#06272e' }}>Staff Performance Reviews</strong>
                        {perms.canEditEmployee && (
                            <button type="button" className="hr-btn hr-btn-primary" style={{ padding: '7px 12px', fontSize: 12.5 }} onClick={() => setReviewModalOpen(true)}>
                                <TrendingUp size={13} /> Log Appraisal
                            </button>
                        )}
                    </div>
                    {reviews.length === 0 ? (
                        <div className="hr-empty">No performance appraisals logged yet.</div>
                    ) : (
                        <div className="hr-table-scroll">
                            <table className="hr-table">
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Review Cycle</th>
                                        <th>Rating</th>
                                        <th>Manager Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reviews.map((r) => (
                                        <tr key={r.id}>
                                            <td style={{ fontWeight: 700 }}>{r.employee_name}</td>
                                            <td>{r.period}</td>
                                            <td><span className="hr-status hr-status-active">{r.rating} / 5.0</span></td>
                                            <td>{r.notes || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* VIEW 8: HR DOCUMENTS */}
            {activeView === 'documents' && (
                <div className="hr-panel">
                    <div className="hr-panel-head">
                        <strong style={{ color: '#06272e' }}>HR Contracts &amp; Policy Repository</strong>
                        {perms.canManageDocuments && (
                            <button type="button" className="hr-btn hr-btn-primary" style={{ padding: '7px 12px', fontSize: 12.5 }} onClick={() => setDocModalOpen(true)}>
                                <Upload size={13} /> Upload Document
                            </button>
                        )}
                    </div>
                    {hrDocs.length === 0 ? (
                        <div className="hr-empty">No HR policies or contracts uploaded yet.</div>
                    ) : (
                        <div className="hr-table-scroll">
                            <table className="hr-table">
                                <thead>
                                    <tr>
                                        <th>Document Title</th>
                                        <th>Category</th>
                                        <th>File</th>
                                        <th>Uploaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hrDocs.map((doc) => (
                                        <tr key={doc.id}>
                                            <td style={{ fontWeight: 600 }}><FileText size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />{doc.title}</td>
                                            <td>{doc.category}</td>
                                            <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{doc.file_name || 'file.pdf'}</td>
                                            <td>{doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString('en-KE') : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* VIEW 9: HR REPORTS (PERMISSION GATED) */}
            {activeView === 'reports' && (
                !perms.canViewReports ? renderRestricted('HR Reports') : (
                    <div className="hr-grid-2">
                        <div className="hr-card">
                            <h3 style={{ margin: '0 0 8px', color: '#06272e', fontSize: 15 }}>Workforce Directory Export</h3>
                            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
                                Export all {scopedEmployees.length} scoped employees with roles, departments, and contact details.
                            </p>
                            <button type="button" className="hr-btn hr-btn-primary" onClick={handleExportEmployeesCsv}>
                                <Download size={14} /> Download Staff CSV
                            </button>
                        </div>
                        <div className="hr-card">
                            <h3 style={{ margin: '0 0 8px', color: '#06272e', fontSize: 15 }}>Compliance Summary</h3>
                            <p style={{ margin: 0, fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
                                <strong>Active Employees:</strong> {metrics.active} / {metrics.total}<br />
                                <strong>Pending Leave Requests:</strong> {metrics.pendingLeaves}<br />
                                <strong>Departments Tracked:</strong> {departments.length}
                            </p>
                        </div>
                    </div>
                )
            )}

            {/* ADD / EDIT EMPLOYEE MODAL */}
            {empModalOpen && (
                <div className="hr-backdrop" onClick={() => setEmpModalOpen(false)}>
                    <form className="hr-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveEmployee}>
                        <div className="hr-modal-head">
                            <strong>{editingEmp ? 'Edit Employee Profile' : 'Onboard New Employee'}</strong>
                            <button type="button" onClick={() => setEmpModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-grid-2">
                                <div className="hr-field">
                                    <label>First Name *</label>
                                    <input className="hr-input" required value={empForm.first_name} onChange={(e) => setEmpForm((f) => ({ ...f, first_name: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Last Name *</label>
                                    <input className="hr-input" required value={empForm.last_name} onChange={(e) => setEmpForm((f) => ({ ...f, last_name: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Work Email *</label>
                                    <input type="email" className="hr-input" required value={empForm.email} onChange={(e) => setEmpForm((f) => ({ ...f, email: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Phone Number</label>
                                    <input className="hr-input" placeholder="+254 7..." value={empForm.phone} onChange={(e) => setEmpForm((f) => ({ ...f, phone: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Job Title *</label>
                                    <input className="hr-input" required value={empForm.job_title} onChange={(e) => setEmpForm((f) => ({ ...f, job_title: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Department</label>
                                    <input className="hr-input" value={empForm.department} onChange={(e) => setEmpForm((f) => ({ ...f, department: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Basic Salary (KES)</label>
                                    <input type="number" className="hr-input" value={empForm.basic_salary} onChange={(e) => setEmpForm((f) => ({ ...f, basic_salary: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>Status</label>
                                    <select className="hr-select" value={empForm.status} onChange={(e) => setEmpForm((f) => ({ ...f, status: e.target.value }))}>
                                        <option value="Active">Active</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                                <div className="hr-field">
                                    <label>KRA PIN</label>
                                    <input className="hr-input" placeholder="A00..." value={empForm.kra_pin} onChange={(e) => setEmpForm((f) => ({ ...f, kra_pin: e.target.value }))} />
                                </div>
                                <div className="hr-field">
                                    <label>SHA / NSSF No.</label>
                                    <input className="hr-input" value={empForm.sha_number} onChange={(e) => setEmpForm((f) => ({ ...f, sha_number: e.target.value }))} />
                                </div>
                            </div>
                        </div>
                        <div className="hr-modal-foot">
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setEmpModalOpen(false)}>Cancel</button>
                            <button type="submit" className="hr-btn hr-btn-primary" disabled={savingEmp}>
                                {savingEmp ? 'Saving...' : (editingEmp ? 'Update Employee' : 'Save Employee')}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* VIEW EMPLOYEE PROFILE DRAWER */}
            {viewingEmp && (
                <div className="hr-backdrop hr-backdrop-drawer" onClick={() => setViewingEmp(null)}>
                    <div className="hr-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="hr-modal-head">
                            <div>
                                <div style={{ fontSize: 11, color: '#ff9c7a', fontWeight: 700, textTransform: 'uppercase' }}>
                                    {getEmployeeDepartment(viewingEmp)}
                                </div>
                                <strong style={{ fontSize: 16 }}>{getEmployeeName(viewingEmp)}</strong>
                            </div>
                            <button type="button" onClick={() => setViewingEmp(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={18} />
                            </button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-card" style={{ background: '#f8fafc' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                                    <div><div style={{ color: '#64748b', fontSize: 11 }}>Role</div><strong>{viewingEmp.job_title || viewingEmp.role || 'Staff'}</strong></div>
                                    <div><div style={{ color: '#64748b', fontSize: 11 }}>Status</div><strong>{viewingEmp.status || 'Active'}</strong></div>
                                    <div><div style={{ color: '#64748b', fontSize: 11 }}>Email</div><strong>{viewingEmp.email || '—'}</strong></div>
                                    <div><div style={{ color: '#64748b', fontSize: 11 }}>Phone</div><strong>{viewingEmp.phone || viewingEmp.phone_number || '—'}</strong></div>
                                    <div><div style={{ color: '#64748b', fontSize: 11 }}>KRA PIN</div><strong>{viewingEmp.kra_pin || '—'}</strong></div>
                                    {perms.canViewPayroll && (
                                        <div><div style={{ color: '#64748b', fontSize: 11 }}>Basic Salary</div><strong>{formatKes(viewingEmp.basic_salary || viewingEmp.salary || 0)}</strong></div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="hr-modal-foot">
                            {perms.canEditEmployee && (
                                <button type="button" className="hr-btn hr-btn-primary" onClick={() => { const e = viewingEmp; setViewingEmp(null); openEditEmployee(e); }}>
                                    <Edit3 size={14} /> Edit Profile
                                </button>
                            )}
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setViewingEmp(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ADD DEPARTMENT MODAL */}
            {deptModalOpen && (
                <div className="hr-backdrop" onClick={() => setDeptModalOpen(false)}>
                    <form className="hr-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveDepartment}>
                        <div className="hr-modal-head">
                            <strong>Create Department</strong>
                            <button type="button" onClick={() => setDeptModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={17} /></button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-field"><label>Department Name *</label><input className="hr-input" required value={deptForm.name} onChange={(e) => setDeptForm((f) => ({ ...f, name: e.target.value }))} /></div>
                            <div className="hr-field"><label>Department Lead</label><input className="hr-input" value={deptForm.head} onChange={(e) => setDeptForm((f) => ({ ...f, head: e.target.value }))} /></div>
                            <div className="hr-field"><label>Annual Budget (KES)</label><input type="number" className="hr-input" value={deptForm.budget_kes} onChange={(e) => setDeptForm((f) => ({ ...f, budget_kes: e.target.value }))} /></div>
                        </div>
                        <div className="hr-modal-foot">
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setDeptModalOpen(false)}>Cancel</button>
                            <button type="submit" className="hr-btn hr-btn-primary">Save Department</button>
                        </div>
                    </form>
                </div>
            )}

            {/* LEAVE REQUEST MODAL */}
            {leaveModalOpen && (
                <div className="hr-backdrop" onClick={() => setLeaveModalOpen(false)}>
                    <form className="hr-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmitLeave}>
                        <div className="hr-modal-head">
                            <strong>Submit Leave Request</strong>
                            <button type="button" onClick={() => setLeaveModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={17} /></button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-field">
                                <label>Leave Type</label>
                                <select className="hr-select" value={leaveForm.leave_type} onChange={(e) => setLeaveForm((f) => ({ ...f, leave_type: e.target.value }))}>
                                    <option value="Annual Leave">Annual Leave</option>
                                    <option value="Sick Leave">Sick Leave</option>
                                    <option value="Compassionate Leave">Compassionate Leave</option>
                                    <option value="Maternity / Paternity">Maternity / Paternity</option>
                                </select>
                            </div>
                            <div className="hr-grid-2">
                                <div className="hr-field"><label>Start Date *</label><input type="date" className="hr-input" required value={leaveForm.start_date} onChange={(e) => setLeaveForm((f) => ({ ...f, start_date: e.target.value }))} /></div>
                                <div className="hr-field"><label>End Date *</label><input type="date" className="hr-input" required value={leaveForm.end_date} onChange={(e) => setLeaveForm((f) => ({ ...f, end_date: e.target.value }))} /></div>
                            </div>
                            <div className="hr-field"><label>Reason</label><input className="hr-input" value={leaveForm.reason} onChange={(e) => setLeaveForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Brief note for HR / Manager" /></div>
                        </div>
                        <div className="hr-modal-foot">
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setLeaveModalOpen(false)}>Cancel</button>
                            <button type="submit" className="hr-btn hr-btn-primary">Submit Request</button>
                        </div>
                    </form>
                </div>
            )}

            {/* PERFORMANCE REVIEW MODAL */}
            {reviewModalOpen && (
                <div className="hr-backdrop" onClick={() => setReviewModalOpen(false)}>
                    <form className="hr-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleAddReview}>
                        <div className="hr-modal-head">
                            <strong>Log Performance Appraisal</strong>
                            <button type="button" onClick={() => setReviewModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={17} /></button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-field"><label>Employee Name *</label><input className="hr-input" required value={reviewForm.employee_name} onChange={(e) => setReviewForm((f) => ({ ...f, employee_name: e.target.value }))} /></div>
                            <div className="hr-grid-2">
                                <div className="hr-field"><label>Cycle</label><input className="hr-input" value={reviewForm.period} onChange={(e) => setReviewForm((f) => ({ ...f, period: e.target.value }))} /></div>
                                <div className="hr-field"><label>Rating (1.0 - 5.0)</label><input type="number" step="0.1" min="1" max="5" className="hr-input" value={reviewForm.rating} onChange={(e) => setReviewForm((f) => ({ ...f, rating: e.target.value }))} /></div>
                            </div>
                            <div className="hr-field"><label>Notes</label><input className="hr-input" value={reviewForm.notes} onChange={(e) => setReviewForm((f) => ({ ...f, notes: e.target.value }))} /></div>
                        </div>
                        <div className="hr-modal-foot">
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setReviewModalOpen(false)}>Cancel</button>
                            <button type="submit" className="hr-btn hr-btn-primary">Save Appraisal</button>
                        </div>
                    </form>
                </div>
            )}

            {/* UPLOAD HR DOCUMENT MODAL */}
            {docModalOpen && (
                <div className="hr-backdrop" onClick={() => setDocModalOpen(false)}>
                    <form className="hr-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleUploadDoc}>
                        <div className="hr-modal-head">
                            <strong>Upload HR Document</strong>
                            <button type="button" onClick={() => setDocModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={17} /></button>
                        </div>
                        <div className="hr-modal-body">
                            <div className="hr-field"><label>Document Title *</label><input className="hr-input" required value={docForm.title} onChange={(e) => setDocForm((f) => ({ ...f, title: e.target.value }))} /></div>
                            <div className="hr-field">
                                <label>Category</label>
                                <select className="hr-select" value={docForm.category} onChange={(e) => setDocForm((f) => ({ ...f, category: e.target.value }))}>
                                    <option value="Employment Contract">Employment Contract</option>
                                    <option value="HR Policy">HR Policy</option>
                                    <option value="Statutory Filing">Statutory Filing (KRA/NSSF/SHA)</option>
                                </select>
                            </div>
                            <div className="hr-field"><label>File (PDF / DOCX)</label><input type="file" className="hr-input" onChange={(e) => setDocForm((f) => ({ ...f, file: e.target.files?.[0] || null }))} /></div>
                        </div>
                        <div className="hr-modal-foot">
                            <button type="button" className="hr-btn hr-btn-outline" onClick={() => setDocModalOpen(false)}>Cancel</button>
                            <button type="submit" className="hr-btn hr-btn-primary">Upload</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default HRStaff;
