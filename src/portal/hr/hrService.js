import { apiClient } from '../../services/apiClient';
import { recordAuditEvent } from '../audit/auditStore';
import { getEmployeeDepartment, getEmployeeName, computeKenyanPayroll } from './hrPermissions';

const KEYS = {
    departments: 'royal_hr_departments_v1',
    attendance: 'royal_hr_attendance_v1',
    leaves: 'royal_hr_leaves_v1',
    payroll: 'royal_hr_payroll_v1',
    performance: 'royal_hr_performance_v1',
    documents: 'royal_hr_documents_v1'
};

const readLocal = (key, fallback = []) => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
};

const writeLocal = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors
    }
};

const activeCompany = () => {
    const user = apiClient.auth.getCurrentUser();
    return {
        id: user?.company_id ?? 1,
        name: user?.company_name || 'Royal Software Solutions Ltd'
    };
};

// --- Employees (Primary Live Backend: /api/v1/hr/employees/) ---
export const fetchEmployees = async () => {
    try {
        const list = await apiClient.hr.listEmployees();
        return { data: Array.isArray(list) ? list : [], source: 'live', error: null };
    } catch (err) {
        return { data: [], source: 'offline', error: err?.message || 'Unable to reach /api/v1/hr/employees/.' };
    }
};

export const saveEmployeeRecord = async (payload, editingId = null) => {
    const comp = activeCompany();
    const res = editingId
        ? await apiClient.hr.updateEmployee(editingId, payload)
        : await apiClient.hr.createEmployee(payload);

    const empName = getEmployeeName(res || payload);
    recordAuditEvent({
        action: editingId ? 'UPDATE' : 'CREATE',
        module: 'HR',
        severity: 'info',
        company_id: comp.id,
        company_name: comp.name,
        entity_type: 'Employee',
        entity_id: String(editingId || res?.id || 'NEW'),
        entity_label: empName,
        summary: `${editingId ? 'Updated' : 'Onboarded'} staff record for ${empName}.`,
        changes: {
            department: { before: '—', after: getEmployeeDepartment(payload) },
            role: { before: '—', after: payload.job_title || payload.role || 'Staff' }
        }
    });
    return res;
};

export const removeEmployeeRecord = async (emp) => {
    const comp = activeCompany();
    await apiClient.hr.deleteEmployee(emp.id);
    const empName = getEmployeeName(emp);
    recordAuditEvent({
        action: 'DELETE',
        module: 'HR',
        severity: 'critical',
        company_id: comp.id,
        company_name: comp.name,
        entity_type: 'Employee',
        entity_id: String(emp.id),
        entity_label: empName,
        summary: `Removed employee record for ${empName}.`,
        changes: { status: { before: emp.status || 'Active', after: 'Deleted' } }
    });
};

// --- Departments ---
export const fetchDepartments = async (employees = []) => {
    try {
        const remote = await apiClient.hr.listDepartments();
        if (Array.isArray(remote) && remote.length > 0) {
            return { data: remote, source: 'live' };
        }
    } catch {
        // Derive from live employees + local additions
    }

    const local = readLocal(KEYS.departments, []);
    const map = new Map();

    local.forEach((d) => {
        map.set(String(d.name).toLowerCase(), { ...d, staffCount: 0 });
    });

    employees.forEach((emp) => {
        const deptName = getEmployeeDepartment(emp);
        const key = deptName.toLowerCase();
        if (!map.has(key)) {
            map.set(key, {
                id: `DEPT-${map.size + 1}`,
                name: deptName,
                head: 'Unassigned',
                budget_kes: 0,
                staffCount: 0
            });
        }
        map.get(key).staffCount += 1;
    });

    return { data: Array.from(map.values()), source: 'derived' };
};

export const saveDepartmentRecord = async (payload) => {
    const comp = activeCompany();
    try {
        const created = await apiClient.hr.createDepartment(payload);
        if (created) return created;
    } catch {
        // Fallback to local persisted list
    }
    const current = readLocal(KEYS.departments, []);
    const item = {
        id: `DEPT-${Date.now()}`,
        name: payload.name.trim(),
        head: payload.head || 'Unassigned',
        budget_kes: Number(payload.budget_kes || 0)
    };
    writeLocal(KEYS.departments, [item, ...current]);
    recordAuditEvent({
        action: 'CREATE',
        module: 'HR',
        severity: 'info',
        company_id: comp.id,
        company_name: comp.name,
        entity_type: 'Department',
        entity_id: item.id,
        entity_label: item.name,
        summary: `Created department ${item.name} (Lead: ${item.head}).`
    });
    return item;
};

// --- Attendance ---
export const fetchAttendance = async () => {
    try {
        const remote = await apiClient.hr.listAttendance();
        if (Array.isArray(remote)) return { data: remote, source: 'live' };
    } catch {
        // Fallback to persisted local attendance
    }
    return { data: readLocal(KEYS.attendance, []), source: 'local' };
};

export const clockInStaff = async (user) => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const timeStr = now.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true });
    const staffName = user?.full_name || user?.username || user?.email || 'Staff Member';

    try {
        const res = await apiClient.hr.clockIn({ date: today, check_in: timeStr });
        if (res) return res;
    } catch {
        // Local persistence fallback
    }

    const list = readLocal(KEYS.attendance, []);
    const entry = {
        id: `ATT-${Date.now()}`,
        employee_name: staffName,
        employee_email: user?.email || '',
        date: today,
        check_in: timeStr,
        check_out: '—',
        status: now.getHours() >= 9 && now.getMinutes() > 15 ? 'Late' : 'Present'
    };
    writeLocal(KEYS.attendance, [entry, ...list]);
    return entry;
};

export const clockOutStaff = async (user) => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const timeStr = now.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true });

    try {
        const res = await apiClient.hr.clockOut({ date: today, check_out: timeStr });
        if (res) return res;
    } catch {
        // Local persistence fallback
    }

    const list = readLocal(KEYS.attendance, []);
    const next = list.map((item) => {
        if (item.date === today && item.employee_email === (user?.email || '') && item.check_out === '—') {
            return { ...item, check_out: timeStr };
        }
        return item;
    });
    writeLocal(KEYS.attendance, next);
    return next;
};

// --- Leave Tracking ---
export const fetchLeaves = async () => {
    try {
        const remote = await apiClient.hr.listLeaves();
        if (Array.isArray(remote)) return { data: remote, source: 'live' };
    } catch {
        // Fallback to local leave store
    }
    return { data: readLocal(KEYS.leaves, []), source: 'local' };
};

export const submitLeaveRequest = async (payload, user) => {
    const staffName = user?.full_name || user?.username || user?.email || 'Staff Member';
    try {
        const res = await apiClient.hr.createLeave(payload);
        if (res) return res;
    } catch {
        // Local fallback
    }
    const list = readLocal(KEYS.leaves, []);
    const item = {
        id: `LV-${Date.now()}`,
        employee_name: payload.employee_name || staffName,
        employee_email: user?.email || '',
        leave_type: payload.leave_type || 'Annual Leave',
        start_date: payload.start_date,
        end_date: payload.end_date,
        reason: payload.reason || '',
        status: 'Pending',
        created_at: new Date().toISOString()
    };
    writeLocal(KEYS.leaves, [item, ...list]);
    return item;
};

export const updateLeaveStatus = async (leave, decision) => {
    const comp = activeCompany();
    try {
        if (decision === 'Approved') await apiClient.hr.approveLeave(leave.id);
        else await apiClient.hr.rejectLeave(leave.id);
    } catch {
        // Local fallback
    }
    const list = readLocal(KEYS.leaves, []);
    const next = list.map((l) => (String(l.id) === String(leave.id) ? { ...l, status: decision } : l));
    writeLocal(KEYS.leaves, next);

    recordAuditEvent({
        action: 'UPDATE',
        module: 'HR',
        severity: 'info',
        company_id: comp.id,
        company_name: comp.name,
        entity_type: 'LeaveRequest',
        entity_id: String(leave.id),
        entity_label: `${leave.employee_name} — ${leave.leave_type}`,
        summary: `${decision} ${leave.leave_type} request for ${leave.employee_name} (${leave.start_date} to ${leave.end_date}).`,
        changes: { status: { before: leave.status || 'Pending', after: decision } }
    });
    return next;
};

// --- Payroll ---
export const fetchPayroll = async (employees = []) => {
    try {
        const remote = await apiClient.hr.listPayroll();
        if (Array.isArray(remote) && remote.length > 0) return { data: remote, source: 'live' };
    } catch {
        // Derive statutory payroll preview from live employees
    }
    const localRuns = readLocal(KEYS.payroll, []);
    if (localRuns.length > 0) return { data: localRuns, source: 'local' };

    const derived = employees.map((emp) => {
        const gross = Number(emp.basic_salary || emp.salary || 0);
        const calc = computeKenyanPayroll(gross);
        return {
            id: `PAY-${emp.id}`,
            employee_id: emp.id,
            employee_name: getEmployeeName(emp),
            department: getEmployeeDepartment(emp),
            kra_pin: emp.kra_pin || emp.tax_pin || '—',
            period: new Date().toLocaleDateString('en-KE', { month: 'long', year: 'numeric' }),
            ...calc,
            status: 'Draft'
        };
    });
    return { data: derived, source: 'derived' };
};

export const runMonthlyPayroll = async (period, employees = []) => {
    const comp = activeCompany();
    try {
        const remote = await apiClient.hr.runPayroll({ period });
        if (remote) return remote;
    } catch {
        // Persist local run
    }
    const rows = employees.map((emp) => {
        const gross = Number(emp.basic_salary || emp.salary || 0);
        const calc = computeKenyanPayroll(gross);
        return {
            id: `PAY-${emp.id}-${Date.now()}`,
            employee_id: emp.id,
            employee_name: getEmployeeName(emp),
            department: getEmployeeDepartment(emp),
            kra_pin: emp.kra_pin || emp.tax_pin || '—',
            period,
            ...calc,
            status: 'Processed'
        };
    });
    writeLocal(KEYS.payroll, rows);
    const totalNet = rows.reduce((s, r) => s + r.netPay, 0);
    recordAuditEvent({
        action: 'CREATE',
        module: 'HR',
        severity: 'warning',
        company_id: comp.id,
        company_name: comp.name,
        entity_type: 'PayrollRun',
        entity_id: period,
        entity_label: `${period} Payroll`,
        summary: `Processed ${period} statutory payroll for ${rows.length} staff (Net: KES ${totalNet.toLocaleString('en-KE')}).`,
        changes: { staff_count: { before: 0, after: rows.length } }
    });
    return rows;
};

// --- Performance & HR Documents ---
export const fetchPerformance = async () => {
    try {
        const remote = await apiClient.hr.listPerformance();
        if (Array.isArray(remote)) return { data: remote, source: 'live' };
    } catch {
        // Local fallback
    }
    return { data: readLocal(KEYS.performance, []), source: 'local' };
};

export const addPerformanceReview = async (payload) => {
    try {
        const res = await apiClient.hr.createPerformance(payload);
        if (res) return res;
    } catch {
        // Local fallback
    }
    const list = readLocal(KEYS.performance, []);
    const item = {
        id: `PERF-${Date.now()}`,
        ...payload,
        created_at: new Date().toISOString()
    };
    writeLocal(KEYS.performance, [item, ...list]);
    return item;
};

export const fetchHrDocuments = async () => {
    try {
        const remote = await apiClient.hr.listDocuments();
        if (Array.isArray(remote)) return { data: remote, source: 'live' };
    } catch {
        // Local fallback
    }
    return { data: readLocal(KEYS.documents, []), source: 'local' };
};

export const uploadHrDocument = async (meta, file = null) => {
    try {
        if (file) {
            const fd = new FormData();
            fd.append('title', meta.title);
            fd.append('category', meta.category);
            fd.append('file', file);
            const res = await apiClient.hr.uploadDocument(fd);
            if (res) return res;
        }
    } catch {
        // Local fallback
    }
    const list = readLocal(KEYS.documents, []);
    const item = {
        id: `DOC-${Date.now()}`,
        title: meta.title,
        category: meta.category || 'Policy',
        file_name: file?.name || `${meta.title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        uploaded_at: new Date().toISOString()
    };
    writeLocal(KEYS.documents, [item, ...list]);
    return item;
};
