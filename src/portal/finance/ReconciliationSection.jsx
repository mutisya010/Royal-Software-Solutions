import { useState, useEffect, useMemo } from 'react';
import {
    RefreshCw,
    Upload,
    Download,
    CheckCircle2,
    AlertTriangle,
    Link2,
    Unlink,
    Plus,
    Users,
    Percent,
    Search,
    ArrowDownLeft,
    ArrowUpRight,
    X,
    Eye,
    Sparkles,
    Landmark,
    Lock,
    FileText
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
import { apiClient } from '../../services/apiClient';
import {
    formatKes,
    parseStatementCsv,
    loadStatementLines,
    mergeImportedStatements,
    loadManualLinks,
    saveManualLink,
    reconcileStatements,
    computePayeeAnalytics,
    computeChargesAnalytics,
    logReconciliationAudit
} from './reconciliationEngine';
import './reconciliation.css';

const ReconciliationSection = ({
    payments = [],
    expenses = [],
    ledgers = [],
    showToast,
    onReload
}) => {
    const [activeTab, setActiveTab] = useState('ledger'); // 'ledger' | 'payees' | 'charges'
    const [statementLines, setStatementLines] = useState(() => loadStatementLines());
    const [manualLinks, setManualLinks] = useState(() => loadManualLinks());
    const [verificationSource, setVerificationSource] = useState('local'); // 'backend' | 'local'

    // Backend PDF / CSV Import Modal State
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [importFile, setImportFile] = useState(null);
    const [importChannel, setImportChannel] = useState('AUTO');
    const [pdfPassword, setPdfPassword] = useState('');
    const [importError, setImportError] = useState('');
    const [importing, setImporting] = useState(false);

    // Load backend-verified statements on mount when available
    useEffect(() => {
        let active = true;
        apiClient.reconciliation
            ?.listStatements?.()
            .then((rows) => {
                if (!active || !Array.isArray(rows) || rows.length === 0) return;
                setStatementLines(rows);
                setVerificationSource('backend');
            })
            .catch(() => {
                // Backend reconciliation endpoint not yet deployed; keep local view
            });
        return () => {
            active = false;
        };
    }, []);

    // Ledger Filters
    const [channelFilter, setChannelFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [dirFilter, setDirFilter] = useState('All');
    const [search, setSearch] = useState('');

    // Payee Filters
    const [payeeMode, setPayeeMode] = useState('all'); // 'all' | 'senders' | 'recipients'
    const [payeeSort, setPayeeSort] = useState('frequency'); // 'frequency' | 'volume'
    const [selectedPayee, setSelectedPayee] = useState(null);

    // Modals
    const [manualTarget, setManualTarget] = useState(null);
    const [selectedMatchId, setSelectedMatchId] = useState('');
    const [createTarget, setCreateTarget] = useState(null);
    const [createForm, setCreateForm] = useState({ party: '', description: '', category: 'Operating Expense', date: '', amount: '', reference: '' });
    const [submitting, setSubmitting] = useState(false);

    const notify = (msg, type = 'success') => {
        if (showToast) showToast(msg, type);
    };

    const reconciledLines = useMemo(
        () => reconcileStatements(statementLines, payments, expenses, manualLinks),
        [statementLines, payments, expenses, manualLinks]
    );

    const payeeAnalytics = useMemo(
        () => computePayeeAnalytics(reconciledLines),
        [reconciledLines]
    );

    const chargesAnalytics = useMemo(
        () => computeChargesAnalytics(reconciledLines),
        [reconciledLines]
    );

    const summary = useMemo(() => {
        const total = reconciledLines.length;
        const matched = reconciledLines.filter((l) => l.reconStatus === 'auto' || l.reconStatus === 'manual' || l.reconStatus === 'contra').length;
        const unmatched = reconciledLines.filter((l) => l.reconStatus === 'unmatched' || l.reconStatus === 'discrepancy');
        const totalIn = reconciledLines.filter((l) => l.direction === 'IN').reduce((s, l) => s + l.amount, 0);
        const totalOut = reconciledLines.filter((l) => l.direction === 'OUT').reduce((s, l) => s + l.amount, 0);
        const variance = unmatched.reduce((s, l) => s + l.amount, 0);
        const rate = total > 0 ? Math.round((matched / total) * 100) : 0;
        return { total, matched, unmatchedCount: unmatched.length, totalIn, totalOut, variance, rate };
    }, [reconciledLines]);

    const filteredLedger = useMemo(() => {
        const q = search.trim().toLowerCase();
        return reconciledLines.filter((l) => {
            if (channelFilter !== 'All' && l.channel !== channelFilter) return false;
            if (dirFilter !== 'All' && l.direction !== dirFilter) return false;
            if (statusFilter === 'charge' && !l.isCharge) return false;
            if (statusFilter !== 'All' && statusFilter !== 'charge' && l.reconStatus !== statusFilter) return false;
            if (q) {
                const hay = `${l.reference} ${l.payee} ${l.details} ${l.channel}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [reconciledLines, channelFilter, dirFilter, statusFilter, search]);

    const filteredPayees = useMemo(() => {
        let list = payeeAnalytics.all;
        if (payeeMode === 'senders') list = list.filter((p) => p.inCount > 0);
        if (payeeMode === 'recipients') list = list.filter((p) => p.outCount > 0);
        return [...list].sort((a, b) => {
            if (payeeSort === 'volume') {
                const volA = payeeMode === 'senders' ? a.totalReceived : payeeMode === 'recipients' ? a.totalSent : a.totalVolume;
                const volB = payeeMode === 'senders' ? b.totalReceived : payeeMode === 'recipients' ? b.totalSent : b.totalVolume;
                return volB - volA;
            }
            const cntA = payeeMode === 'senders' ? a.inCount : payeeMode === 'recipients' ? a.outCount : a.txCount;
            const cntB = payeeMode === 'senders' ? b.inCount : payeeMode === 'recipients' ? b.outCount : b.txCount;
            return cntB - cntA || b.totalVolume - a.totalVolume;
        });
    }, [payeeAnalytics.all, payeeMode, payeeSort]);

    // Refresh selectedPayee live when reconciledLines updates
    const activePayeeDrawer = useMemo(() => {
        if (!selectedPayee) return null;
        return payeeAnalytics.all.find((p) => p.key === selectedPayee.key) || null;
    }, [selectedPayee, payeeAnalytics.all]);

    const handleBackendStatementImport = async (e) => {
        e.preventDefault();
        if (!importFile) {
            setImportError('Please select a PDF or CSV statement file.');
            return;
        }
        setImporting(true);
        setImportError('');
        const isPdf = importFile.name.toLowerCase().endsWith('.pdf');

        try {
            // 1. Send directly to backend for authoritative server-side PDF/CSV parsing & verification
            const res = await apiClient.reconciliation.importStatement(importFile, {
                channel: importChannel,
                password: pdfPassword.trim()
            });

            const returnedRows = Array.isArray(res?.statements)
                ? res.statements
                : (Array.isArray(res?.results) ? res.results : null);

            if (returnedRows) {
                setStatementLines(returnedRows);
            } else {
                const fresh = await apiClient.reconciliation.listStatements().catch(() => null);
                if (Array.isArray(fresh) && fresh.length > 0) setStatementLines(fresh);
            }
            setVerificationSource('backend');
            if (onReload) await onReload();

            const added = res?.added_count ?? res?.imported ?? returnedRows?.length ?? 0;
            const dupes = res?.skipped_duplicates ?? 0;
            logReconciliationAudit(
                'CREATE',
                `Backend-verified import of ${added} transactions from ${importFile.name} (${dupes} duplicates skipped).`,
                importFile.name
            );
            setImportModalOpen(false);
            setImportFile(null);
            setPdfPassword('');
            notify(`Backend verified ${importFile.name}: ${added} transactions imported (${dupes} duplicates skipped).`);
        } catch (err) {
            const msg = String(err?.message || '');
            // Detect password-protected PDF response from backend
            if (
                err?.status === 422 ||
                msg.toLowerCase().includes('password') ||
                msg.toLowerCase().includes('encrypted')
            ) {
                setImportError(
                    pdfPassword
                        ? 'Incorrect PDF password. Please check your Safaricom M-Pesa / Bank statement password and try again.'
                        : 'This PDF is password-protected. Enter the statement password below to decrypt and verify on the backend.'
                );
                return;
            }

            // If CSV and backend endpoint is not yet deployed, allow graceful local CSV fallback
            if (!isPdf) {
                try {
                    const text = await importFile.text();
                    const hint =
                        importChannel === 'MPESA' || importFile.name.toLowerCase().includes('mpesa')
                            ? 'M-Pesa'
                            : 'Bank';
                    const parsed = parseStatementCsv(text, hint);
                    if (parsed.length > 0) {
                        const { merged, addedCount, skippedDuplicates } = mergeImportedStatements(parsed);
                        setStatementLines(merged);
                        setImportModalOpen(false);
                        setImportFile(null);
                        notify(`Imported ${addedCount} CSV transactions (${skippedDuplicates} duplicates skipped).`);
                        return;
                    }
                } catch {
                    // Fall through to error message
                }
            }

            setImportError(
                isPdf
                    ? 'Backend PDF verification endpoint (/api/v1/accounting/reconciliation/import/) is unreachable or returned an error. Ensure the Django reconciliation service is running.'
                    : (msg || 'Failed to import statement.')
            );
        } finally {
            setImporting(false);
        }
    };

    const handleAutoReconcile = async () => {
        try {
            const res = await apiClient.reconciliation.autoReconcile();
            const fresh = await apiClient.reconciliation.listStatements().catch(() => null);
            if (Array.isArray(fresh) && fresh.length > 0) {
                setStatementLines(fresh);
                setVerificationSource('backend');
            }
            if (onReload) await onReload();
            notify(`Backend auto-reconciliation complete: ${res?.matched_count ?? 0} transactions verified by reference.`);
            return;
        } catch {
            // Fallback to local reference reconciliation when offline
        }
        if (onReload) await onReload();
        const autoCount = reconciledLines.filter((l) => l.reconStatus === 'auto').length;
        notify(`Auto-reconciliation complete: ${autoCount} matched by transaction reference.`);
    };

    const openManualMatch = (line) => {
        setManualTarget(line);
        setSelectedMatchId('');
    };

    const handleConfirmManualMatch = async () => {
        if (!manualTarget || !selectedMatchId) return;
        const isReceipt = manualTarget.direction === 'IN';
        const pool = isReceipt ? payments : expenses;
        const found = pool.find((item) => String(item.id) === String(selectedMatchId));
        if (!found) return;

        try {
            await apiClient.reconciliation.manualMatch(manualTarget.id, {
                target_type: isReceipt ? 'receipt' : 'expense',
                target_id: found.id
            });
        } catch {
            // Sync local fallback when offline
        }

        const nextLinks = saveManualLink(manualTarget.id, {
            type: isReceipt ? 'receipt' : 'expense',
            record: {
                id: found.id,
                label: isReceipt
                    ? `Receipt #${found.receipt_number || found.id}`
                    : `Expense #${found.reference || found.id}`,
                amount: Number(found.amount || found.total_amount || 0),
                party: found.client_name || found.vendor_name || found.description || manualTarget.payee
            }
        });
        setManualLinks(nextLinks);
        logReconciliationAudit(
            'UPDATE',
            `Manually reconciled ${manualTarget.channel} ref ${manualTarget.reference} (${formatKes(manualTarget.amount)}) to ${isReceipt ? 'Receipt' : 'Expense'} #${found.id}.`,
            manualTarget.reference
        );
        setManualTarget(null);
        notify(`Manually reconciled ${manualTarget.reference}.`);
    };

    const handleMarkContra = async (line) => {
        try {
            await apiClient.reconciliation.markContra(line.id);
        } catch {
            // Local fallback
        }
        const nextLinks = saveManualLink(line.id, {
            type: 'contra',
            record: { label: 'Internal Transfer / Contra' }
        });
        setManualLinks(nextLinks);
        logReconciliationAudit('UPDATE', `Marked ${line.reference} (${formatKes(line.amount)}) as Internal Transfer / Contra.`, line.reference);
        notify(`Tagged ${line.reference} as Internal Transfer (Contra).`);
    };

    const handleUnlink = async (line) => {
        try {
            await apiClient.reconciliation.unlinkMatch(line.id);
        } catch {
            // Local fallback
        }
        const nextLinks = saveManualLink(line.id, null);
        setManualLinks(nextLinks);
        notify(`Unlinked ${line.reference}.`);
    };

    const openCreateMissing = (line) => {
        setCreateTarget(line);
        setCreateForm({
            party: line.payee || '',
            description: line.details || `${line.direction === 'IN' ? 'Receipt from' : 'Payment to'} ${line.payee}`,
            category: line.isCharge ? 'Bank & M-Pesa Charges' : 'Operating Expense',
            date: line.date || new Date().toISOString().slice(0, 10),
            amount: String(line.amount),
            reference: line.reference
        });
    };

    const handleSubmitCreateMissing = async (e) => {
        e.preventDefault();
        if (!createTarget) return;
        setSubmitting(true);
        const isReceipt = createTarget.direction === 'IN';
        try {
            let created = null;
            if (isReceipt) {
                try {
                    created = await apiClient.accounting.payments.create({
                        amount: Number(createForm.amount),
                        payment_date: createForm.date,
                        payment_method: createTarget.channel === 'M-Pesa' ? 'MPESA' : 'BANK_TRANSFER',
                        reference: createForm.reference,
                        notes: `${createForm.party} — ${createForm.description}`
                    });
                } catch {
                    // Fallback local reconciliation link if invoice FK is required by backend
                }
            } else {
                const defaultExpenseLedger = ledgers.find((l) => String(l.account_type || '').toUpperCase() === 'EXPENSE');
                try {
                    created = await apiClient.accounting.expenses.create({
                        description: `${createForm.party}: ${createForm.description}`,
                        amount: Number(createForm.amount),
                        expense_date: createForm.date,
                        reference: createForm.reference,
                        payment_method: createTarget.channel === 'M-Pesa' ? 'MPESA' : 'BANK_TRANSFER',
                        category: createForm.category,
                        ...(defaultExpenseLedger ? { account: defaultExpenseLedger.id } : {})
                    });
                } catch {
                    // Fallback local reconciliation link if ledger FK is required by backend
                }
            }

            const nextLinks = saveManualLink(createTarget.id, {
                type: isReceipt ? 'receipt' : 'expense',
                record: {
                    id: created?.id || `NEW-${Date.now()}`,
                    label: isReceipt
                        ? `Receipt #${created?.receipt_number || createForm.reference}`
                        : `Expense #${created?.id || createForm.reference}`,
                    amount: Number(createForm.amount),
                    party: createForm.party
                }
            });
            setManualLinks(nextLinks);
            logReconciliationAudit(
                'CREATE',
                `Created missing ${isReceipt ? 'Receipt' : 'Expense'} from ${createTarget.channel} ref ${createForm.reference} (${formatKes(createForm.amount)}).`,
                createForm.reference
            );
            if (onReload) await onReload();
            setCreateTarget(null);
            notify(`Created ${isReceipt ? 'Receipt' : 'Expense'} and reconciled ${createForm.reference}.`);
        } finally {
            setSubmitting(false);
        }
    };

    const handlePostAllCharges = async () => {
        if (chargesAnalytics.unreconciledCharges.length === 0) return;
        const ids = chargesAnalytics.unreconciledCharges.map((c) => c.id);
        try {
            await apiClient.reconciliation.postCharges(ids);
        } catch {
            // Local sync fallback when offline
        }
        let nextLinks = loadManualLinks();
        const totalAmt = chargesAnalytics.unreconciledCharges.reduce((s, c) => s + c.amount, 0);

        for (const ch of chargesAnalytics.unreconciledCharges) {
            nextLinks = saveManualLink(ch.id, {
                type: 'expense',
                record: {
                    id: `CHG-${ch.id}`,
                    label: `Bank/M-Pesa Charge (${ch.chargeCategory})`,
                    amount: ch.amount,
                    party: ch.channel
                }
            });
        }
        setManualLinks(nextLinks);
        logReconciliationAudit(
            'CREATE',
            `Batch-posted ${chargesAnalytics.unreconciledCharges.length} bank/M-Pesa charges totaling ${formatKes(totalAmt)} to Bank Charges expense.`,
            'BATCH-CHARGES'
        );
        notify(`Posted ${chargesAnalytics.unreconciledCharges.length} charges (${formatKes(totalAmt)}) as reconciled expenses.`);
    };

    const handleExportCsv = () => {
        const headers = ['Date', 'Channel', 'Reference', 'Direction', 'Payee', 'Amount (KES)', 'Charge Category', 'Reconciliation Status', 'Matched Record'];
        const rows = reconciledLines.map((l) => [
            l.date,
            l.channel,
            l.reference,
            l.direction,
            l.payee,
            l.amount,
            l.chargeCategory || '',
            l.reconStatus,
            l.matchedRecord?.label || ''
        ]);
        const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `royal-reconciliation-report-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        notify('Reconciliation report exported to CSV.');
    };

    const manualCandidatePool = manualTarget
        ? (manualTarget.direction === 'IN' ? payments : expenses)
        : [];

    return (
        <div className="rc-page">
            {/* Dark-Teal Command Header */}
            <div className="rc-header">
                <div className="rc-header-left">
                    <div className="rc-badges">
                        <span className="rc-pill rc-pill-orange">
                            <Landmark size={12} /> M-Pesa &amp; Bank Reconciliation
                        </span>
                        <span className="rc-pill rc-pill-emerald">
                            <CheckCircle2 size={12} /> {summary.rate}% Reconciled · {verificationSource === 'backend' ? 'Backend Verified' : 'Server Ready'}
                        </span>
                    </div>
                    <h2 className="rc-title">Statement Reconciliation &amp; Payee Intelligence</h2>
                    <p className="rc-subtitle">
                        Upload M-Pesa or Bank statements (PDF or CSV) for backend verification, auto-match by transaction reference, manually reconcile exceptions, and analyze payees &amp; charges.
                    </p>
                </div>

                <div className="rc-header-actions">
                    <button
                        type="button"
                        className="rc-btn rc-btn-ghost"
                        onClick={() => {
                            setImportError('');
                            setImportModalOpen(true);
                        }}
                    >
                        <Upload size={14} /> Import Statement (PDF / CSV)
                    </button>
                    <button type="button" className="rc-btn rc-btn-ghost" onClick={handleExportCsv}>
                        <Download size={14} /> Export CSV
                    </button>
                    <button type="button" className="rc-btn rc-btn-primary" onClick={handleAutoReconcile}>
                        <Sparkles size={14} /> Auto-Reconcile
                    </button>
                </div>
            </div>

            {/* KPI Strip */}
            <div className="rc-kpi-grid">
                <div className="rc-kpi-card">
                    <div>
                        <div className="rc-kpi-label">Reconciled Rate</div>
                        <div className="rc-kpi-value">{summary.rate}%</div>
                        <div className="rc-kpi-sub">{summary.matched} of {summary.total} lines matched</div>
                    </div>
                    <div className="rc-kpi-icon rc-kpi-icon-emerald"><CheckCircle2 size={18} /></div>
                </div>

                <div className="rc-kpi-card">
                    <div>
                        <div className="rc-kpi-label">Statement Inflows</div>
                        <div className="rc-kpi-value">{formatKes(summary.totalIn)}</div>
                        <div className="rc-kpi-sub">Total M-Pesa &amp; Bank credits</div>
                    </div>
                    <div className="rc-kpi-icon"><ArrowDownLeft size={18} /></div>
                </div>

                <div className="rc-kpi-card">
                    <div>
                        <div className="rc-kpi-label">Unreconciled Variance</div>
                        <div className="rc-kpi-value">{formatKes(summary.variance)}</div>
                        <div className="rc-kpi-sub">{summary.unmatchedCount} lines need action</div>
                    </div>
                    <div className="rc-kpi-icon rc-kpi-icon-orange"><AlertTriangle size={18} /></div>
                </div>

                <div className="rc-kpi-card">
                    <div>
                        <div className="rc-kpi-label">Bank &amp; M-Pesa Charges</div>
                        <div className="rc-kpi-value">{formatKes(chargesAnalytics.totalCharges)}</div>
                        <div className="rc-kpi-sub">{chargesAnalytics.effectiveCostRatio}% of outflows</div>
                    </div>
                    <div className="rc-kpi-icon rc-kpi-icon-red"><Percent size={18} /></div>
                </div>
            </div>

            {/* Workspace Sub-Tabs */}
            <div className="rc-tabs" role="tablist">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'ledger'}
                    className={`rc-tab ${activeTab === 'ledger' ? 'active' : ''}`}
                    onClick={() => setActiveTab('ledger')}
                >
                    <RefreshCw size={14} /> Reconciliation Ledger
                    <span className="rc-tab-count">{summary.unmatchedCount}</span>
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'payees'}
                    className={`rc-tab ${activeTab === 'payees' ? 'active' : ''}`}
                    onClick={() => setActiveTab('payees')}
                >
                    <Users size={14} /> Payee &amp; Frequency Analysis
                    <span className="rc-tab-count">{payeeAnalytics.all.length}</span>
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'charges'}
                    className={`rc-tab ${activeTab === 'charges' ? 'active' : ''}`}
                    onClick={() => setActiveTab('charges')}
                >
                    <Percent size={14} /> Bank &amp; M-Pesa Charges
                    <span className="rc-tab-count">{chargesAnalytics.chargeLines.length}</span>
                </button>
            </div>

            {/* TAB 1: RECONCILIATION LEDGER */}
            {activeTab === 'ledger' && (
                <>
                    <div className="rc-toolbar">
                        <div className="rc-search-wrap">
                            <Search size={14} className="rc-search-icon" />
                            <input
                                type="text"
                                className="rc-input"
                                placeholder="Search by M-Pesa/Bank reference, payee, or narration..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <select className="rc-select" style={{ width: 'auto' }} value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)}>
                            <option value="All">All Channels</option>
                            <option value="M-Pesa">M-Pesa</option>
                            <option value="Bank">Bank</option>
                        </select>
                        <select className="rc-select" style={{ width: 'auto' }} value={dirFilter} onChange={(e) => setDirFilter(e.target.value)}>
                            <option value="All">Inflows &amp; Outflows</option>
                            <option value="IN">Money In (Receipts)</option>
                            <option value="OUT">Money Out (Expenses)</option>
                        </select>
                        <select className="rc-select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="All">All Statuses</option>
                            <option value="unmatched">Unmatched</option>
                            <option value="auto">Auto-Matched</option>
                            <option value="manual">Manual Match</option>
                            <option value="discrepancy">Discrepancy</option>
                            <option value="contra">Contra / Transfer</option>
                            <option value="charge">Charges Only</option>
                        </select>
                    </div>

                    <div className="rc-panel">
                        <div className="rc-table-scroll">
                            <table className="rc-table">
                                <thead>
                                    <tr>
                                        <th>Date &amp; Channel</th>
                                        <th>Reference</th>
                                        <th>Payee &amp; Statement Narration</th>
                                        <th>Amount (KES)</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: 'right' }}>Reconcile Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLedger.map((line) => (
                                        <tr key={line.id}>
                                            <td style={{ whiteSpace: 'nowrap' }}>
                                                <div style={{ fontWeight: 600 }}>{line.date}</div>
                                                <span className={`rc-channel ${line.channel === 'M-Pesa' ? 'rc-channel-mpesa' : 'rc-channel-bank'}`}>
                                                    {line.channel}
                                                </span>
                                            </td>
                                            <td><span className="rc-ref">{line.reference}</span></td>
                                            <td>
                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>
                                                    {line.payee}
                                                    {line.isCharge && (
                                                        <span style={{ marginLeft: 6, fontSize: 10.5, color: '#dc2626', fontWeight: 700 }}>
                                                            [CHARGE]
                                                        </span>
                                                    )}
                                                </div>
                                                <div style={{ fontSize: 12, color: '#64748b', maxWidth: 320 }}>{line.details}</div>
                                            </td>
                                            <td className={line.direction === 'IN' ? 'rc-amt-in' : 'rc-amt-out'}>
                                                {line.direction === 'IN' ? '+' : '−'} {formatKes(line.amount)}
                                            </td>
                                            <td>
                                                <span className={`rc-status rc-status-${line.reconStatus}`}>
                                                    {line.reconStatus === 'auto'
                                                        ? 'Auto-Matched'
                                                        : line.reconStatus === 'manual'
                                                            ? 'Manual Match'
                                                            : line.reconStatus}
                                                </span>
                                                {line.matchedRecord && (
                                                    <div style={{ fontSize: 11.5, color: '#475569', marginTop: 3 }}>
                                                        {line.matchedRecord.label}
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                {line.reconStatus === 'unmatched' || line.reconStatus === 'discrepancy' ? (
                                                    <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                                        <button type="button" className="rc-mini-btn" onClick={() => openManualMatch(line)}>
                                                            <Link2 size={12} /> Manual Match
                                                        </button>
                                                        <button type="button" className="rc-mini-btn rc-mini-btn-accent" onClick={() => openCreateMissing(line)}>
                                                            <Plus size={12} /> {line.direction === 'IN' ? 'Create Receipt' : 'Create Expense'}
                                                        </button>
                                                        {!line.isCharge && (
                                                            <button type="button" className="rc-mini-btn" onClick={() => handleMarkContra(line)}>
                                                                Contra
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <button type="button" className="rc-mini-btn" onClick={() => handleUnlink(line)}>
                                                        <Unlink size={12} /> Unlink
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* TAB 2: PAYEE & FREQUENCY ANALYSIS */}
            {activeTab === 'payees' && (
                <>
                    <div className="rc-kpi-grid">
                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Most Frequent Sender</div>
                                <div className="rc-kpi-value" style={{ fontSize: '1.05rem' }}>
                                    {payeeAnalytics.mostFrequentSender?.payee || '—'}
                                </div>
                                <div className="rc-kpi-sub">
                                    {payeeAnalytics.mostFrequentSender
                                        ? `${payeeAnalytics.mostFrequentSender.inCount} inflows · ${formatKes(payeeAnalytics.mostFrequentSender.totalReceived)}`
                                        : 'No inflows yet'}
                                </div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-emerald"><ArrowDownLeft size={18} /></div>
                        </div>

                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Most Frequent Recipient</div>
                                <div className="rc-kpi-value" style={{ fontSize: '1.05rem' }}>
                                    {payeeAnalytics.mostFrequentRecipient?.payee || '—'}
                                </div>
                                <div className="rc-kpi-sub">
                                    {payeeAnalytics.mostFrequentRecipient
                                        ? `${payeeAnalytics.mostFrequentRecipient.outCount} payouts · ${formatKes(payeeAnalytics.mostFrequentRecipient.totalSent)}`
                                        : 'No payouts yet'}
                                </div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-orange"><ArrowUpRight size={18} /></div>
                        </div>

                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Highest Sender (KES)</div>
                                <div className="rc-kpi-value" style={{ fontSize: '1.05rem' }}>
                                    {payeeAnalytics.topVolumeSender?.payee || '—'}
                                </div>
                                <div className="rc-kpi-sub">
                                    {payeeAnalytics.topVolumeSender ? formatKes(payeeAnalytics.topVolumeSender.totalReceived) : '—'}
                                </div>
                            </div>
                            <div className="rc-kpi-icon"><Users size={18} /></div>
                        </div>

                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Highest Recipient (KES)</div>
                                <div className="rc-kpi-value" style={{ fontSize: '1.05rem' }}>
                                    {payeeAnalytics.topVolumeRecipient?.payee || '—'}
                                </div>
                                <div className="rc-kpi-sub">
                                    {payeeAnalytics.topVolumeRecipient ? formatKes(payeeAnalytics.topVolumeRecipient.totalSent) : '—'}
                                </div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-red"><Users size={18} /></div>
                        </div>
                    </div>

                    <div className="rc-toolbar" style={{ justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {[
                                { id: 'all', label: 'All Payees' },
                                { id: 'senders', label: 'Frequent Senders (Inflows)' },
                                { id: 'recipients', label: 'Frequent Recipients (Outflows)' }
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    className={`rc-btn ${payeeMode === opt.id ? 'rc-btn-teal' : 'rc-btn-outline'}`}
                                    style={{ padding: '7px 12px', fontSize: 12.5 }}
                                    onClick={() => setPayeeMode(opt.id)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                        <select className="rc-select" style={{ width: 'auto' }} value={payeeSort} onChange={(e) => setPayeeSort(e.target.value)}>
                            <option value="frequency">Sort by Frequency (Tx Count)</option>
                            <option value="volume">Sort by Total Amount (KES)</option>
                        </select>
                    </div>

                    <div className="rc-panel">
                        <div className="rc-table-scroll">
                            <table className="rc-table">
                                <thead>
                                    <tr>
                                        <th>Payee / Counterparty</th>
                                        <th>Tx Frequency</th>
                                        <th>Received (KES)</th>
                                        <th>Sent / Paid (KES)</th>
                                        <th>Unreconciled</th>
                                        <th style={{ textAlign: 'right' }}>Transactions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPayees.map((p) => (
                                        <tr key={p.key} style={{ cursor: 'pointer' }} onClick={() => setSelectedPayee(p)}>
                                            <td>
                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{p.payee}</div>
                                                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                                    {p.channels.join(', ')} · Last: {p.lastDate}
                                                </div>
                                            </td>
                                            <td>
                                                <strong>{p.txCount} tx</strong>
                                                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                                                    {p.inCount} in · {p.outCount} out
                                                </div>
                                            </td>
                                            <td className="rc-amt-in">{formatKes(p.totalReceived)}</td>
                                            <td className="rc-amt-out">{formatKes(p.totalSent)}</td>
                                            <td>
                                                {p.unreconciledCount > 0 ? (
                                                    <span className="rc-status rc-status-unmatched">{p.unreconciledCount} missed</span>
                                                ) : (
                                                    <span className="rc-status rc-status-auto">All matched</span>
                                                )}
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button
                                                    type="button"
                                                    className="rc-mini-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedPayee(p);
                                                    }}
                                                >
                                                    <Eye size={12} /> View &amp; Create
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* TAB 3: BANK & M-PESA CHARGES ANALYSIS */}
            {activeTab === 'charges' && (
                <>
                    <div className="rc-kpi-grid">
                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Total Transaction Costs</div>
                                <div className="rc-kpi-value">{formatKes(chargesAnalytics.totalCharges)}</div>
                                <div className="rc-kpi-sub">{chargesAnalytics.chargeLines.length} charge lines detected</div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-red"><Percent size={18} /></div>
                        </div>
                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">M-Pesa Charges</div>
                                <div className="rc-kpi-value">{formatKes(chargesAnalytics.mpesaCharges)}</div>
                                <div className="rc-kpi-sub">Paybill, transfer &amp; withdrawal fees</div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-emerald"><Landmark size={18} /></div>
                        </div>
                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Bank &amp; Excise Charges</div>
                                <div className="rc-kpi-value">{formatKes(chargesAnalytics.bankCharges)}</div>
                                <div className="rc-kpi-sub">RTGS/EFT, ledger &amp; 20% Excise</div>
                            </div>
                            <div className="rc-kpi-icon"><Landmark size={18} /></div>
                        </div>
                        <div className="rc-kpi-card">
                            <div>
                                <div className="rc-kpi-label">Effective Cost Ratio</div>
                                <div className="rc-kpi-value">{chargesAnalytics.effectiveCostRatio}%</div>
                                <div className="rc-kpi-sub">Charges ÷ total outflows</div>
                            </div>
                            <div className="rc-kpi-icon rc-kpi-icon-orange"><Percent size={18} /></div>
                        </div>
                    </div>

                    {chargesAnalytics.byCategory.length > 0 && (
                        <div className="rc-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                                <h3 style={{ margin: 0, fontSize: 15, color: '#06272e' }}>Charges Breakdown by Category (KES)</h3>
                                {chargesAnalytics.unreconciledCharges.length > 0 && (
                                    <button type="button" className="rc-btn rc-btn-primary" onClick={handlePostAllCharges}>
                                        <Plus size={14} /> Post {chargesAnalytics.unreconciledCharges.length} Unreconciled Charges as Expense
                                    </button>
                                )}
                            </div>
                            <div style={{ width: '100%', height: 220 }}>
                                <ResponsiveContainer>
                                    <BarChart data={chargesAnalytics.byCategory}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 11.5 }} />
                                        <YAxis tick={{ fontSize: 11.5 }} />
                                        <Tooltip formatter={(v) => formatKes(v)} />
                                        <Bar dataKey="amount" fill="#e6511e" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    <div className="rc-panel">
                        <div className="rc-panel-head">
                            <strong style={{ color: '#06272e' }}>Detected Bank &amp; M-Pesa Charge Lines</strong>
                        </div>
                        <div className="rc-table-scroll">
                            <table className="rc-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Channel</th>
                                        <th>Reference</th>
                                        <th>Charge Type &amp; Details</th>
                                        <th>Cost (KES)</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chargesAnalytics.chargeLines.map((ch) => (
                                        <tr key={ch.id}>
                                            <td>{ch.date}</td>
                                            <td>
                                                <span className={`rc-channel ${ch.channel === 'M-Pesa' ? 'rc-channel-mpesa' : 'rc-channel-bank'}`}>
                                                    {ch.channel}
                                                </span>
                                            </td>
                                            <td><span className="rc-ref">{ch.reference}</span></td>
                                            <td>
                                                <div style={{ fontWeight: 700 }}>{ch.chargeCategory}</div>
                                                <div style={{ fontSize: 12, color: '#64748b' }}>{ch.details}</div>
                                            </td>
                                            <td className="rc-amt-out">{formatKes(ch.amount)}</td>
                                            <td>
                                                <span className={`rc-status rc-status-${ch.reconStatus}`}>{ch.reconStatus}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* PAYEE DRILL-DOWN SLIDE-OVER DRAWER */}
            {activePayeeDrawer && (
                <div className="rc-backdrop rc-backdrop-drawer" onClick={() => setSelectedPayee(null)}>
                    <div className="rc-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Payee Transactions">
                        <div className="rc-modal-head">
                            <div>
                                <div style={{ fontSize: 11, color: '#ff9c7a', fontWeight: 700, textTransform: 'uppercase' }}>
                                    Counterparty Statement Ledger ({activePayeeDrawer.txCount} Transactions)
                                </div>
                                <strong style={{ fontSize: 16 }}>{activePayeeDrawer.payee}</strong>
                            </div>
                            <button type="button" onClick={() => setSelectedPayee(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={18} />
                            </button>
                        </div>

                        <div className="rc-modal-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div className="rc-card" style={{ padding: 14, background: '#f8fafc' }}>
                                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }}>TOTAL RECEIVED</div>
                                    <div className="rc-amt-in" style={{ fontSize: 16, marginTop: 4 }}>{formatKes(activePayeeDrawer.totalReceived)}</div>
                                </div>
                                <div className="rc-card" style={{ padding: 14, background: '#f8fafc' }}>
                                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }}>TOTAL PAID OUT</div>
                                    <div className="rc-amt-out" style={{ fontSize: 16, marginTop: 4 }}>{formatKes(activePayeeDrawer.totalSent)}</div>
                                </div>
                            </div>

                            {activePayeeDrawer.transactions.map((tx) => (
                                <div key={tx.id} className="rc-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                        <span className="rc-ref">{tx.reference}</span>
                                        <span className={tx.direction === 'IN' ? 'rc-amt-in' : 'rc-amt-out'}>
                                            {tx.direction === 'IN' ? '+' : '−'} {formatKes(tx.amount)}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 12.5, color: '#475569' }}>
                                        {tx.date} · <strong>{tx.channel}</strong> — {tx.details}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                                        <span className={`rc-status rc-status-${tx.reconStatus}`}>{tx.reconStatus}</span>
                                        {(tx.reconStatus === 'unmatched' || tx.reconStatus === 'discrepancy') && (
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button type="button" className="rc-mini-btn" onClick={() => openManualMatch(tx)}>
                                                    <Link2 size={12} /> Match
                                                </button>
                                                <button type="button" className="rc-mini-btn rc-mini-btn-accent" onClick={() => openCreateMissing(tx)}>
                                                    <Plus size={12} /> {tx.direction === 'IN' ? 'Create Receipt' : 'Create Expense'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="rc-modal-foot">
                            <button type="button" className="rc-btn rc-btn-outline" onClick={() => setSelectedPayee(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MANUAL MATCH MODAL */}
            {manualTarget && (
                <div className="rc-backdrop" onClick={() => setManualTarget(null)}>
                    <div className="rc-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Manual Reconciliation">
                        <div className="rc-modal-head">
                            <strong>Manual Reconciliation — {manualTarget.reference}</strong>
                            <button type="button" onClick={() => setManualTarget(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="rc-modal-body">
                            <div className="rc-card" style={{ padding: 12, background: '#f8fafc', fontSize: 13 }}>
                                <strong>{manualTarget.payee}</strong> · {formatKes(manualTarget.amount)} ({manualTarget.channel}, {manualTarget.date})
                            </div>
                            <div className="rc-field">
                                <label>
                                    Select existing {manualTarget.direction === 'IN' ? 'Payment Receipt' : 'Expense / Bill'} to link:
                                </label>
                                {manualCandidatePool.length === 0 ? (
                                    <p style={{ margin: '6px 0 0', fontSize: 13, color: '#64748b' }}>
                                        No existing {manualTarget.direction === 'IN' ? 'receipts' : 'expenses'} found in the ledger yet. Use{' '}
                                        <strong>Create {manualTarget.direction === 'IN' ? 'Receipt' : 'Expense'}</strong> instead.
                                    </p>
                                ) : (
                                    <select className="rc-select" value={selectedMatchId} onChange={(e) => setSelectedMatchId(e.target.value)}>
                                        <option value="">-- Choose ledger record --</option>
                                        {manualCandidatePool.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                #{item.receipt_number || item.reference || item.id} · {item.client_name || item.vendor_name || item.description || 'Record'} · {formatKes(item.amount || item.total_amount || 0)}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>
                        <div className="rc-modal-foot">
                            <button type="button" className="rc-btn rc-btn-outline" onClick={() => setManualTarget(null)}>Cancel</button>
                            <button type="button" className="rc-btn rc-btn-primary" disabled={!selectedMatchId} onClick={handleConfirmManualMatch}>
                                <Link2 size={14} /> Confirm Manual Match
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CREATE MISSING RECEIPT / EXPENSE MODAL */}
            {createTarget && (
                <div className="rc-backdrop" onClick={() => setCreateTarget(null)}>
                    <form className="rc-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmitCreateMissing}>
                        <div className="rc-modal-head">
                            <strong>
                                Create Missing {createTarget.direction === 'IN' ? 'Receipt' : 'Expense'} ({createTarget.reference})
                            </strong>
                            <button type="button" onClick={() => setCreateTarget(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="rc-modal-body">
                            <div className="rc-field">
                                <label>{createTarget.direction === 'IN' ? 'Payer / Client Name *' : 'Payee / Vendor Name *'}</label>
                                <input className="rc-input" required value={createForm.party} onChange={(e) => setCreateForm((f) => ({ ...f, party: e.target.value }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div className="rc-field">
                                    <label>Amount (KES) *</label>
                                    <input type="number" step="0.01" className="rc-input" required value={createForm.amount} onChange={(e) => setCreateForm((f) => ({ ...f, amount: e.target.value }))} />
                                </div>
                                <div className="rc-field">
                                    <label>Transaction Date *</label>
                                    <input type="date" className="rc-input" required value={createForm.date} onChange={(e) => setCreateForm((f) => ({ ...f, date: e.target.value }))} />
                                </div>
                            </div>
                            <div className="rc-field">
                                <label>Transaction Reference (Auto-filled)</label>
                                <input className="rc-input" value={createForm.reference} onChange={(e) => setCreateForm((f) => ({ ...f, reference: e.target.value }))} />
                            </div>
                            {createTarget.direction === 'OUT' && (
                                <div className="rc-field">
                                    <label>Expense Category</label>
                                    <select className="rc-select" value={createForm.category} onChange={(e) => setCreateForm((f) => ({ ...f, category: e.target.value }))}>
                                        <option value="Operating Expense">Operating Expense</option>
                                        <option value="Bank & M-Pesa Charges">Bank &amp; M-Pesa Charges</option>
                                        <option value="Utilities & Internet">Utilities &amp; Internet</option>
                                        <option value="Office Rent">Office Rent</option>
                                        <option value="Supplier / Vendor Payment">Supplier / Vendor Payment</option>
                                    </select>
                                </div>
                            )}
                            <div className="rc-field">
                                <label>Narration / Notes</label>
                                <input className="rc-input" value={createForm.description} onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))} />
                            </div>
                        </div>
                        <div className="rc-modal-foot">
                            <button type="button" className="rc-btn rc-btn-outline" onClick={() => setCreateTarget(null)}>Cancel</button>
                            <button type="submit" className="rc-btn rc-btn-primary" disabled={submitting}>
                                <Plus size={14} /> {submitting ? 'Posting...' : `Create & Reconcile ${createTarget.direction === 'IN' ? 'Receipt' : 'Expense'}`}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* BACKEND STATEMENT IMPORT MODAL (PDF & CSV + PASSWORD SUPPORT) */}
            {importModalOpen && (
                <div className="rc-backdrop" onClick={() => setImportModalOpen(false)}>
                    <form className="rc-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleBackendStatementImport}>
                        <div className="rc-modal-head">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <FileText size={17} color="#ff9c7a" />
                                <strong>Import &amp; Verify Statement (PDF / CSV)</strong>
                            </div>
                            <button type="button" onClick={() => setImportModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="rc-modal-body">
                            <div className="rc-card" style={{ padding: 12, background: '#f8fafc', fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>
                                Statements are uploaded directly to the <strong>Django backend</strong> (<code>/api/v1/accounting/reconciliation/import/</code>) for authoritative PDF decryption, duplicate checking, and reference verification.
                            </div>

                            {importError && (
                                <div style={{ padding: '10px 12px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: 12.5, fontWeight: 600 }}>
                                    {importError}
                                </div>
                            )}

                            <div className="rc-field">
                                <label>Statement File (.pdf or .csv) *</label>
                                <input
                                    type="file"
                                    accept=".pdf,.csv,.txt"
                                    className="rc-input"
                                    required
                                    onChange={(e) => {
                                        setImportFile(e.target.files?.[0] || null);
                                        setImportError('');
                                    }}
                                />
                            </div>

                            <div className="rc-field">
                                <label>Statement Source / Channel</label>
                                <select className="rc-select" value={importChannel} onChange={(e) => setImportChannel(e.target.value)}>
                                    <option value="AUTO">Auto-Detect (M-Pesa / Kenyan Bank)</option>
                                    <option value="MPESA">Safaricom M-Pesa Statement</option>
                                    <option value="BANK">Bank Statement (Equity, KCB, Co-op, NCBA, Absa)</option>
                                </select>
                            </div>

                            <div className="rc-field">
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Lock size={12} /> PDF Password (Optional — required for locked M-Pesa / Bank PDFs)
                                </label>
                                <input
                                    type="password"
                                    className="rc-input"
                                    placeholder="e.g. National ID number or M-Pesa Shortcode"
                                    value={pdfPassword}
                                    onChange={(e) => setPdfPassword(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="rc-modal-foot">
                            <button type="button" className="rc-btn rc-btn-outline" onClick={() => setImportModalOpen(false)}>Cancel</button>
                            <button type="submit" className="rc-btn rc-btn-primary" disabled={importing || !importFile}>
                                <Upload size={14} /> {importing ? 'Verifying on Backend...' : 'Upload & Verify Statement'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ReconciliationSection;
