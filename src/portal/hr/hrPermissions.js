import { hasPermission, isAdminUser } from '../navigationConfig';

const normalizeRoles = (user) => {
    if (!user) return [];
    const list = Array.isArray(user.roles) ? user.roles : (user.role ? [user.role] : []);
    return list.map((r) => String(r).toLowerCase().trim()).filter(Boolean);
};

/**
 * Granular RBAC for HR & Staff Management.
 * - Admin / HR Manager: full directory, departments, leave approvals, payroll, reports.
 * - Department Lead: department-scoped staff, attendance, leave approvals (no payroll).
 * - Standard Staff: self-service (own profile, clock-in/out, leave requests, own payslips).
 */
export const getHrPermissions = (user) => {
    if (!user) {
        return {
            scope: 'none',
            scopeLabel: 'Restricted',
            canViewAllEmployees: false,
            canCreateEmployee: false,
            canEditEmployee: false,
            canDeleteEmployee: false,
            canManageDepartments: false,
            canApproveLeave: false,
            canViewPayroll: false,
            canRunPayroll: false,
            canManageDocuments: false,
            canViewReports: false,
            canExport: false
        };
    }

    const roles = normalizeRoles(user);
    const isSuper = Boolean(user.is_superuser);
    const isAdmin = isSuper || isAdminUser(user);
    const isHr = roles.some((r) => r === 'hr' || r.includes('human resource') || r.includes('hr manager'));
    const isFinance = roles.some((r) => r.includes('finance') || r.includes('accountant'));
    const isLead = roles.some((r) => r.includes('manager') || r.includes('lead') || r.includes('director') || r.includes('supervisor'));

    const fullHr = isAdmin || isHr;
    const scope = fullHr ? 'all' : (isLead ? 'department' : 'self');
    const scopeLabel =
        scope === 'all'
            ? 'Full HR Administration'
            : scope === 'department'
                ? 'Department Lead Scope'
                : 'Employee Self-Service';

    return {
        scope,
        scopeLabel,
        canViewAllEmployees: fullHr || hasPermission(user, 'hr.view_employee'),
        canCreateEmployee: fullHr || hasPermission(user, 'hr.add_employee'),
        canEditEmployee: fullHr || hasPermission(user, 'hr.change_employee'),
        canDeleteEmployee: isAdmin || hasPermission(user, 'hr.delete_employee'),
        canManageDepartments: fullHr || hasPermission(user, 'hr.change_department'),
        canApproveLeave: fullHr || isLead || hasPermission(user, 'hr.approve_leave'),
        canViewPayroll: fullHr || isFinance || hasPermission(user, 'hr.view_payroll') || hasPermission(user, 'accounts.can_view_financials'),
        canRunPayroll: isAdmin || isHr || hasPermission(user, 'hr.run_payroll'),
        canManageDocuments: fullHr || hasPermission(user, 'hr.add_document'),
        canViewReports: fullHr || hasPermission(user, 'hr.view_reports'),
        canExport: fullHr || isLead || isFinance
    };
};

export const getEmployeeName = (emp) => {
    if (!emp) return 'Staff Member';
    if (emp.full_name) return emp.full_name;
    const joined = [emp.first_name, emp.last_name].filter(Boolean).join(' ').trim();
    if (joined) return joined;
    return emp.name || emp.username || emp.email || `Employee #${emp.id ?? ''}`;
};

export const getEmployeeDepartment = (emp) => {
    if (!emp) return 'General';
    if (typeof emp.department === 'object' && emp.department !== null) {
        return emp.department.name || 'General';
    }
    return emp.department_name || emp.department || emp.dept || 'General';
};

export const scopeEmployeesForUser = (employees, user, perms) => {
    if (!Array.isArray(employees) || !perms || perms.scope === 'none') return [];
    if (perms.scope === 'all' || perms.canViewAllEmployees) return employees;

    const userDept = String(user?.department_name || user?.department || '').toLowerCase();
    if (perms.scope === 'department' && userDept) {
        return employees.filter((e) => getEmployeeDepartment(e).toLowerCase() === userDept);
    }

    const uid = user?.id != null ? String(user.id) : '';
    const uemail = String(user?.email || '').toLowerCase();
    return employees.filter((e) => {
        if (uid && (String(e.user_id || '') === uid || String(e.user || '') === uid || String(e.id || '') === uid)) return true;
        if (uemail && String(e.email || '').toLowerCase() === uemail) return true;
        return false;
    });
};

export const formatKes = (amount) => {
    const n = Number(amount || 0);
    return `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
};

/**
 * Estimates Kenyan statutory payroll deductions (PAYE, NSSF Tier I+II, SHA/SHIF 2.75%, Housing Levy 1.5%).
 */
export const computeKenyanPayroll = (grossKes) => {
    const gross = Math.max(0, Number(grossKes || 0));
    const nssf = Math.min(2160, Math.round(gross * 0.06));
    const sha = Math.round(gross * 0.0275);
    const housingLevy = Math.round(gross * 0.015);
    const taxable = Math.max(0, gross - nssf);

    let payeRaw = 0;
    if (taxable <= 24000) {
        payeRaw = taxable * 0.1;
    } else if (taxable <= 32333) {
        payeRaw = 24000 * 0.1 + (taxable - 24000) * 0.25;
    } else {
        payeRaw = 24000 * 0.1 + 8333 * 0.25 + (taxable - 32333) * 0.3;
    }
    const personalRelief = 2400;
    const paye = Math.max(0, Math.round(payeRaw - personalRelief));
    const totalDeductions = paye + nssf + sha + housingLevy;
    const netPay = Math.max(0, gross - totalDeductions);

    return { gross, paye, nssf, sha, housingLevy, totalDeductions, netPay };
};

/**
 * Counts Mon–Fri working days elapsed in the current month up to refDate (minimum 1).
 */
export const countWorkingDaysToDate = (refDate = new Date()) => {
    const year = refDate.getFullYear();
    const month = refDate.getMonth();
    const todayDay = refDate.getDate();
    let count = 0;
    for (let d = 1; d <= todayDay; d += 1) {
        const dayOfWeek = new Date(year, month, d).getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) count += 1;
    }
    return Math.max(1, count);
};

const isAttendanceCounted = (row) => {
    const st = String(row?.status || '').toLowerCase();
    if (st === 'present' || st === 'late') return true;
    return Boolean(row?.check_in && row.check_in !== '—' && row.check_in !== '-');
};

/**
 * Computes per-staff attendance percentage for the current month.
 */
export const computePerStaffAttendance = (employees = [], attendanceLogs = [], refDate = new Date()) => {
    const workingDaysToDate = countWorkingDaysToDate(refDate);
    const monthPrefix = `${refDate.getFullYear()}-${String(refDate.getMonth() + 1).padStart(2, '0')}`;
    const monthLogs = (Array.isArray(attendanceLogs) ? attendanceLogs : []).filter((row) =>
        String(row?.date || '').startsWith(monthPrefix)
    );

    const staffMap = new Map();

    // Seed with all scoped employees so 0% / absent staff are also visible
    (Array.isArray(employees) ? employees : []).forEach((emp) => {
        const email = String(emp.email || '').toLowerCase();
        const name = getEmployeeName(emp);
        const key = email || `id:${emp.id}` || name.toLowerCase();
        staffMap.set(key, {
            key,
            employee_id: emp.id,
            name,
            email,
            department: getEmployeeDepartment(emp),
            role: emp.job_title || emp.role || 'Staff',
            attendedDates: new Set(),
            lateDates: new Set(),
            lastCheckIn: null
        });
    });

    // Fold monthly attendance logs into staff buckets
    monthLogs.forEach((row) => {
        const email = String(row.employee_email || row.email || '').toLowerCase();
        const name = row.employee_name || row.name || 'Staff Member';
        let bucket = (email && staffMap.get(email)) || null;
        if (!bucket && row.employee_id != null) {
            bucket = Array.from(staffMap.values()).find((b) => String(b.employee_id) === String(row.employee_id)) || null;
        }
        if (!bucket) {
            bucket = Array.from(staffMap.values()).find((b) => b.name.toLowerCase() === name.toLowerCase()) || null;
        }
        if (!bucket) {
            const key = email || name.toLowerCase();
            bucket = {
                key,
                employee_id: row.employee_id ?? key,
                name,
                email,
                department: row.department || 'Staff',
                role: 'Staff',
                attendedDates: new Set(),
                lateDates: new Set(),
                lastCheckIn: null
            };
            staffMap.set(key, bucket);
        }

        if (isAttendanceCounted(row) && row.date) {
            bucket.attendedDates.add(row.date);
            if (String(row.status || '').toLowerCase() === 'late') {
                bucket.lateDates.add(row.date);
            }
            if (!bucket.lastCheckIn || row.date >= bucket.lastCheckIn.date) {
                bucket.lastCheckIn = { date: row.date, time: row.check_in || '—' };
            }
        }
    });

    const perStaff = Array.from(staffMap.values())
        .map((b) => {
            const attendedDays = b.attendedDates.size;
            const lateDays = b.lateDates.size;
            const onTimeDays = Math.max(0, attendedDays - lateDays);
            const absentDays = Math.max(0, workingDaysToDate - attendedDays);
            const attendanceRate = Math.min(100, Math.round((attendedDays / workingDaysToDate) * 100));
            const punctualityRate = attendedDays > 0 ? Math.round((onTimeDays / attendedDays) * 100) : 0;
            return {
                key: b.key,
                employee_id: b.employee_id,
                name: b.name,
                email: b.email,
                department: b.department,
                role: b.role,
                attendedDays,
                onTimeDays,
                lateDays,
                absentDays,
                workingDaysToDate,
                attendanceRate,
                punctualityRate,
                lastCheckIn: b.lastCheckIn
            };
        })
        .sort((a, b) => b.attendanceRate - a.attendanceRate);

    const avgAttendanceRate =
        perStaff.length > 0
            ? Math.round(perStaff.reduce((s, r) => s + r.attendanceRate, 0) / perStaff.length)
            : 0;

    return { workingDaysToDate, perStaff, avgAttendanceRate };
};

/**
 * Computes today's clock-in state and current-month attendance % for the logged-in user.
 */
export const computeUserAttendanceSummary = (user, attendanceLogs = [], refDate = new Date()) => {
    const workingDaysToDate = countWorkingDaysToDate(refDate);
    const todayStr = refDate.toISOString().slice(0, 10);
    const monthPrefix = todayStr.slice(0, 7);

    const uemail = String(user?.email || '').toLowerCase();
    const uname = String(
        user?.full_name ||
        [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
        user?.username ||
        user?.name ||
        ''
    ).toLowerCase();

    const myLogs = (Array.isArray(attendanceLogs) ? attendanceLogs : []).filter((row) => {
        const remail = String(row?.employee_email || row?.email || '').toLowerCase();
        const rname = String(row?.employee_name || row?.name || '').toLowerCase();
        if (uemail && remail && remail === uemail) return true;
        if (uname && rname && rname === uname) return true;
        return false;
    });

    const todayEntry = myLogs.find((r) => r.date === todayStr) || null;
    const monthLogs = myLogs.filter((r) => String(r.date || '').startsWith(monthPrefix) && isAttendanceCounted(r));
    const uniqueDays = new Set(monthLogs.map((r) => r.date));
    const lateDays = new Set(monthLogs.filter((r) => String(r.status || '').toLowerCase() === 'late').map((r) => r.date)).size;
    const attendedDays = uniqueDays.size;
    const attendanceRate = Math.min(100, Math.round((attendedDays / workingDaysToDate) * 100));

    return {
        todayEntry,
        isClockedIn: Boolean(todayEntry && (!todayEntry.check_out || todayEntry.check_out === '—')),
        isCompleted: Boolean(todayEntry && todayEntry.check_out && todayEntry.check_out !== '—'),
        attendedDays,
        lateDays,
        workingDaysToDate,
        attendanceRate
    };
};
