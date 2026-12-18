import { apiClient } from '../../services/apiClient';
import { recordAuditEvent } from '../audit/auditStore';

const STATEMENT_KEY = 'royal_reconciliation_statements_v1';
const MANUAL_LINKS_KEY = 'royal_reconciliation_links_v1';

export const formatKes = (val) =>
    `KES ${Number(val || 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const normalizeRef = (ref) =>
    String(ref || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .trim();

/**
 * Detects whether a statement description represents a bank or M-Pesa transaction cost/charge.
 */
export const detectChargeCategory = (details = '') => {
    const d = String(details).toLowerCase();
    if (d.includes('excise duty') || d.includes('excise tax')) return 'Excise Duty';
    if (d.includes('pay bill charge') || d.includes('paybill charge')) return 'M-Pesa Paybill Charge';
    if (d.includes('transfer of funds charge') || d.includes('send money charge') || d.includes('b2c charge')) {
        return 'M-Pesa Transfer Charge';
    }
    if (d.includes('withdraw charge') || d.includes('atm fee')) return 'Withdrawal Fee';
    if (d.includes('rtgs') && (d.includes('charge') || d.includes('fee'))) return 'RTGS / EFT Charge';
    if (d.includes('pesalink') && (d.includes('charge') || d.includes('fee'))) return 'PesaLink Fee';
    if (d.includes('ledger fee') || d.includes('maintenance fee') || d.includes('monthly fee')) return 'Bank Ledger Fee';
    if (d.includes('sms alert') || d.includes('sms fee')) return 'SMS Alert Fee';
    if (d.includes('bank charge') || d.includes('transaction charge') || d.includes('commission')) return 'Transaction Charge';
    return null;
};

export const detectReversal = (details = '') => {
    const d = String(details).toLowerCase();
    return d.includes('reversal') || d.includes('reversed') || d.includes('refund');
};

export const detectContra = (details = '') => {
    const d = String(details).toLowerCase();
    return (
        d.includes('sweep to bank') ||
        d.includes('organization settlement') ||
        d.includes('internal transfer') ||
        d.includes('contra')
    );
};

/**
 * Extracts a clean counterparty / payee name from M-Pesa or Kenyan Bank narration strings.
 */
export const extractPayeeName = (details = '') => {
    const charge = detectChargeCategory(details);
    if (charge) return charge;

    let clean = String(details || '')
        .replace(/Customer Transfer (of Funds )?(to|from)\s*/i, '')
        .replace(/Funds received from\s*/i, '')
        .replace(/Business Payment (from|to)\s*/i, '')
        .replace(/Pay Bill (Online )?(to|from)\s*/i, '')
        .replace(/Merchant Payment (to|from)\s*/i, '')
        .replace(/RTGS (Credit|Debit|Transfer)?\s*(from|to)?\s*/i, '')
        .replace(/EFT (Credit|Debit|Payment)?\s*(from|to)?\s*/i, '')
        .replace(/PesaLink (Credit|Debit|Transfer)?\s*(from|to)?\s*/i, '')
        .replace(/254\d{9}\s*[-–]?\s*/g, '')
        .replace(/07\d{8}\s*[-–]?\s*/g, '')
        .replace(/^\d{5,8}\s*[-–]\s*/g, '')
        .replace(/\s+Acc\.?\s*.*$/i, '')
        .replace(/\s+via\s+.*$/i, '')
        .trim();

    if (!clean) return 'Unknown Counterparty';
    if (clean.length > 48) clean = clean.slice(0, 48).trim();
    return clean;
};

const parseCsvLine = (line) => {
    const cells = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i += 1;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            cells.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    cells.push(current.trim());
    return cells;
};

const toNum = (val) => {
    const cleaned = String(val ?? '').replace(/[^0-9.-]/g, '');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? Math.abs(n) : 0;
};

/**
 * Parses Safaricom M-Pesa or Kenyan Bank CSV statements into normalized statement rows.
 */
export const parseStatementCsv = (csvText, channelHint = 'M-Pesa') => {
    const lines = String(csvText || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    if (lines.length < 2) return [];

    // Locate header row (M-Pesa statements often have 4-6 metadata lines before the header)
    let headerIdx = 0;
    for (let i = 0; i < Math.min(12, lines.length); i += 1) {
        const lower = lines[i].toLowerCase();
        if (
            (lower.includes('receipt') && (lower.includes('paid in') || lower.includes('withdrawn'))) ||
            (lower.includes('date') && (lower.includes('debit') || lower.includes('credit') || lower.includes('amount')))
        ) {
            headerIdx = i;
            break;
        }
    }

    const headers = parseCsvLine(lines[headerIdx]).map((h) => h.toLowerCase());
    const findCol = (...needles) =>
        headers.findIndex((h) => needles.some((n) => h.includes(n)));

    const refIdx = findCol('receipt', 'reference', 'ref', 'trans id', 'code');
    const dateIdx = findCol('completion', 'date', 'time', 'value date');
    const descIdx = findCol('details', 'description', 'narration', 'particulars', 'memo');
    const creditIdx = findCol('paid in', 'credit', 'deposit', 'money in', 'inflow');
    const debitIdx = findCol('withdrawn', 'debit', 'withdrawal', 'money out', 'outflow');
    const balIdx = findCol('balance', 'running');

    const isMpesa =
        headers.some((h) => h.includes('receipt no') || h.includes('paid in') || h.includes('withdrawn')) ||
        channelHint === 'M-Pesa';

    const rows = [];
    for (let i = headerIdx + 1; i < lines.length; i += 1) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length < 3) continue;

        const reference = (refIdx >= 0 ? cols[refIdx] : `TX-${i}`) || `TX-${i}`;
        const rawDate = (dateIdx >= 0 ? cols[dateIdx] : new Date().toISOString().slice(0, 10)) || '';
        const date = rawDate.slice(0, 10);
        const details = (descIdx >= 0 ? cols[descIdx] : cols.join(' ')) || '';
        const credit = creditIdx >= 0 ? toNum(cols[creditIdx]) : 0;
        const debit = debitIdx >= 0 ? toNum(cols[debitIdx]) : 0;
        const balance = balIdx >= 0 ? toNum(cols[balIdx]) : null;

        if (credit === 0 && debit === 0) continue;

        const direction = credit > 0 ? 'IN' : 'OUT';
        const amount = credit > 0 ? credit : debit;
        const chargeCategory = detectChargeCategory(details);
        const isReversal = detectReversal(details);
        const isContra = detectContra(details);
        const payee = extractPayeeName(details);

        const fingerprint = `${normalizeRef(reference)}|${date}|${amount.toFixed(2)}|${direction}`;

        rows.push({
            id: `STMT-${normalizeRef(reference) || i}-${i}`,
            fingerprint,
            reference: reference.trim(),
            date,
            channel: isMpesa ? 'M-Pesa' : 'Bank',
            direction, // 'IN' (Receipt) | 'OUT' (Expense)
            amount,
            balance,
            details,
            payee,
            chargeCategory,
            isCharge: Boolean(chargeCategory),
            isReversal,
            isContra
        });
    }

    return rows;
};

const SEED_STATEMENT_LINES = [
    {
        id: 'STMT-SLK9A2B1C4',
        fingerprint: 'SLK9A2B1C4|2026-12-18|85000.00|IN',
        reference: 'SLK9A2B1C4',
        date: '2026-12-18',
        channel: 'M-Pesa',
        direction: 'IN',
        amount: 85000,
        balance: 412500,
        details: 'Pay Bill from 254712345678 - Greenwood Academia Term 3 License',
        payee: 'Greenwood Academia Term 3 License',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1C5',
        fingerprint: 'SLK9A2B1C5|2026-12-17|42000.00|IN',
        reference: 'SLK9A2B1C5',
        date: '2026-12-17',
        channel: 'M-Pesa',
        direction: 'IN',
        amount: 42000,
        balance: 327500,
        details: 'Funds received from 254722889900 - Greenwood Academia',
        payee: 'Greenwood Academia',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1C6',
        fingerprint: 'SLK9A2B1C6|2026-12-16|18500.00|OUT',
        reference: 'SLK9A2B1C6',
        date: '2026-12-16',
        channel: 'M-Pesa',
        direction: 'OUT',
        amount: 18500,
        balance: 285500,
        details: 'Pay Bill to 400200 - Safaricom Business Fiber Nairobi',
        payee: 'Safaricom Business Fiber Nairobi',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1C6C',
        fingerprint: 'SLK9A2B1C6C|2026-12-16|108.00|OUT',
        reference: 'SLK9A2B1C6-CHG',
        date: '2026-12-16',
        channel: 'M-Pesa',
        direction: 'OUT',
        amount: 108,
        balance: 285392,
        details: 'Pay Bill Charge for SLK9A2B1C6',
        payee: 'M-Pesa Paybill Charge',
        chargeCategory: 'M-Pesa Paybill Charge',
        isCharge: true,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-FT26351EQ01',
        fingerprint: 'FT26351EQ01|2026-12-15|165000.00|IN',
        reference: 'FT26351EQ01',
        date: '2026-12-15',
        channel: 'Bank',
        direction: 'IN',
        amount: 165000,
        balance: 1245000,
        details: 'RTGS Credit from Umoja SACCO Society - Fahari Ledger Subscription',
        payee: 'Umoja SACCO Society - Fahari Ledger Subscription',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-FT26350EQ02',
        fingerprint: 'FT26350EQ02|2026-12-14|54000.00|OUT',
        reference: 'FT26350EQ02',
        date: '2026-12-14',
        channel: 'Bank',
        direction: 'OUT',
        amount: 54000,
        balance: 1080000,
        details: 'EFT Payment to Westlands Commercial Properties - Office Rent',
        payee: 'Westlands Commercial Properties - Office Rent',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-FT26350EQ02F',
        fingerprint: 'FT26350EQ02F|2026-12-14|350.00|OUT',
        reference: 'FT26350EQ02-FEE',
        date: '2026-12-14',
        channel: 'Bank',
        direction: 'OUT',
        amount: 350,
        balance: 1079650,
        details: 'RTGS / EFT Transfer Charge FT26350EQ02',
        payee: 'RTGS / EFT Charge',
        chargeCategory: 'RTGS / EFT Charge',
        isCharge: true,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-FT26350EQ02E',
        fingerprint: 'FT26350EQ02E|2026-12-14|70.00|OUT',
        reference: 'FT26350EQ02-EXC',
        date: '2026-12-14',
        channel: 'Bank',
        direction: 'OUT',
        amount: 70,
        balance: 1079580,
        details: 'Excise Duty 20% on Bank Charge FT26350EQ02',
        payee: 'Excise Duty',
        chargeCategory: 'Excise Duty',
        isCharge: true,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1C9',
        fingerprint: 'SLK9A2B1C9|2026-12-12|18500.00|OUT',
        reference: 'SLK9A2B1C9',
        date: '2026-12-12',
        channel: 'M-Pesa',
        direction: 'OUT',
        amount: 18500,
        balance: 304000,
        details: 'Pay Bill to 400200 - Safaricom Business Fiber Nairobi',
        payee: 'Safaricom Business Fiber Nairobi',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1C9C',
        fingerprint: 'SLK9A2B1C9C|2026-12-12|108.00|OUT',
        reference: 'SLK9A2B1C9-CHG',
        date: '2026-12-12',
        channel: 'M-Pesa',
        direction: 'OUT',
        amount: 108,
        balance: 303892,
        details: 'Pay Bill Charge for SLK9A2B1C9',
        payee: 'M-Pesa Paybill Charge',
        chargeCategory: 'M-Pesa Paybill Charge',
        isCharge: true,
        isReversal: false,
        isContra: false
    },
    {
        id: 'STMT-SLK9A2B1SWP',
        fingerprint: 'SLK9A2B1SWP|2026-12-11|120000.00|OUT',
        reference: 'SLK9A2B1SWP',
        date: '2026-12-11',
        channel: 'M-Pesa',
        direction: 'OUT',
        amount: 120000,
        balance: 322500,
        details: 'Organization Settlement Sweep to Bank - Equity Account',
        payee: 'Organization Settlement Sweep to Bank - Equity Account',
        chargeCategory: null,
        isCharge: false,
        isReversal: false,
        isContra: true
    }
];

export const loadStatementLines = () => {
    try {
        const raw = localStorage.getItem(STATEMENT_KEY);
        if (!raw) {
            localStorage.setItem(STATEMENT_KEY, JSON.stringify(SEED_STATEMENT_LINES));
            return [...SEED_STATEMENT_LINES];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [...SEED_STATEMENT_LINES];
    } catch {
        return [...SEED_STATEMENT_LINES];
    }
};

export const saveStatementLines = (lines) => {
    try {
        localStorage.setItem(STATEMENT_KEY, JSON.stringify(lines));
    } catch {
        // Ignore storage quota
    }
};

export const mergeImportedStatements = (newRows) => {
    const existing = loadStatementLines();
    const seen = new Set(existing.map((r) => r.fingerprint));
    const uniqueNew = newRows.filter((r) => !seen.has(r.fingerprint));
    const merged = [...uniqueNew, ...existing];
    merged.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    saveStatementLines(merged);
    return {
        merged,
        addedCount: uniqueNew.length,
        skippedDuplicates: newRows.length - uniqueNew.length
    };
};

export const loadManualLinks = () => {
    try {
        const raw = localStorage.getItem(MANUAL_LINKS_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

export const saveManualLink = (statementId, linkData) => {
    const map = loadManualLinks();
    if (!linkData) {
        delete map[statementId];
    } else {
        map[statementId] = linkData;
    }
    try {
        localStorage.setItem(MANUAL_LINKS_KEY, JSON.stringify(map));
    } catch {
        // Ignore storage quota
    }
    return map;
};

/**
 * Matches statement lines against live portal payments (receipts) and expenses.
 * 1. Manual overrides & Contra tags take precedence.
 * 2. Auto-match by normalized Transaction Reference (Credit -> Payments, Debit -> Expenses).
 * 3. Flags amount mismatches as 'discrepancy'.
 */
export const reconcileStatements = (statementLines = [], payments = [], expenses = [], manualLinks = {}) => {
    const paymentByRef = new Map();
    (Array.isArray(payments) ? payments : []).forEach((p) => {
        const ref = normalizeRef(p.reference || p.transaction_reference || p.mpesa_code || p.receipt_number);
        if (ref) paymentByRef.set(ref, p);
    });

    const expenseByRef = new Map();
    (Array.isArray(expenses) ? expenses : []).forEach((e) => {
        const ref = normalizeRef(e.reference || e.transaction_reference || e.mpesa_code || e.bill_number || e.invoice_number);
        if (ref) expenseByRef.set(ref, e);
    });

    return statementLines.map((line) => {
        const manual = manualLinks[line.id];
        if (manual) {
            return {
                ...line,
                reconStatus: manual.type === 'contra' ? 'contra' : 'manual',
                matchedRecord: manual.record || null,
                matchedType: manual.type, // 'receipt' | 'expense' | 'contra'
                variance: 0
            };
        }

        if (line.isContra) {
            return {
                ...line,
                reconStatus: 'contra',
                matchedRecord: { label: 'Internal Transfer / Contra' },
                matchedType: 'contra',
                variance: 0
            };
        }

        const normRef = normalizeRef(line.reference);
        if (normRef) {
            if (line.direction === 'IN' && paymentByRef.has(normRef)) {
                const pmt = paymentByRef.get(normRef);
                const pmtAmt = Number(pmt.amount || pmt.total_amount || 0);
                const diff = Math.abs(line.amount - pmtAmt);
                return {
                    ...line,
                    reconStatus: diff <= 1 ? 'auto' : 'discrepancy',
                    matchedRecord: {
                        id: pmt.id,
                        label: `Receipt #${pmt.receipt_number || pmt.id}`,
                        amount: pmtAmt,
                        party: pmt.client_name || pmt.customer_name || 'Client'
                    },
                    matchedType: 'receipt',
                    variance: line.amount - pmtAmt
                };
            }

            if (line.direction === 'OUT' && expenseByRef.has(normRef)) {
                const exp = expenseByRef.get(normRef);
                const expAmt = Number(exp.amount || exp.total_amount || 0);
                const diff = Math.abs(line.amount - expAmt);
                return {
                    ...line,
                    reconStatus: diff <= 1 ? 'auto' : 'discrepancy',
                    matchedRecord: {
                        id: exp.id,
                        label: `Expense #${exp.reference || exp.id}`,
                        amount: expAmt,
                        party: exp.vendor_name || exp.supplier_name || exp.description || 'Vendor'
                    },
                    matchedType: 'expense',
                    variance: line.amount - expAmt
                };
            }
        }

        return {
            ...line,
            reconStatus: 'unmatched',
            matchedRecord: null,
            matchedType: null,
            variance: line.amount
        };
    });
};

/**
 * Groups transactions per Payee / Counterparty for frequency & volume analysis.
 */
export const computePayeeAnalytics = (reconciledLines = []) => {
    const map = new Map();

    reconciledLines.forEach((line) => {
        if (line.isCharge || line.reconStatus === 'contra') return;
        const name = line.payee || 'Unknown Counterparty';
        const key = name.toLowerCase();
        if (!map.has(key)) {
            map.set(key, {
                key,
                payee: name,
                txCount: 0,
                inCount: 0,
                outCount: 0,
                totalReceived: 0,
                totalSent: 0,
                unreconciledCount: 0,
                lastDate: line.date,
                channels: new Set(),
                transactions: []
            });
        }
        const entry = map.get(key);
        entry.txCount += 1;
        if (line.direction === 'IN') {
            entry.inCount += 1;
            entry.totalReceived += line.amount;
        } else {
            entry.outCount += 1;
            entry.totalSent += line.amount;
        }
        if (line.reconStatus === 'unmatched' || line.reconStatus === 'discrepancy') {
            entry.unreconciledCount += 1;
        }
        if (line.date > entry.lastDate) entry.lastDate = line.date;
        entry.channels.add(line.channel);
        entry.transactions.push(line);
    });

    const list = Array.from(map.values()).map((p) => ({
        ...p,
        channels: Array.from(p.channels),
        totalVolume: p.totalReceived + p.totalSent,
        avgAmount: p.txCount > 0 ? (p.totalReceived + p.totalSent) / p.txCount : 0
    }));

    const senders = list.filter((p) => p.inCount > 0);
    const recipients = list.filter((p) => p.outCount > 0);

    return {
        all: list.sort((a, b) => b.txCount - a.txCount || b.totalVolume - a.totalVolume),
        mostFrequentSender: [...senders].sort((a, b) => b.inCount - a.inCount || b.totalReceived - a.totalReceived)[0] || null,
        mostFrequentRecipient: [...recipients].sort((a, b) => b.outCount - a.outCount || b.totalSent - a.totalSent)[0] || null,
        topVolumeSender: [...senders].sort((a, b) => b.totalReceived - a.totalReceived)[0] || null,
        topVolumeRecipient: [...recipients].sort((a, b) => b.totalSent - a.totalSent)[0] || null
    };
};

/**
 * Analyzes Bank Charges, Excise Duty, and M-Pesa Transaction Costs.
 */
export const computeChargesAnalytics = (reconciledLines = []) => {
    const chargeLines = reconciledLines.filter((l) => l.isCharge);
    const totalOutflows = reconciledLines
        .filter((l) => l.direction === 'OUT' && !l.isCharge && l.reconStatus !== 'contra')
        .reduce((s, l) => s + l.amount, 0);

    const totalCharges = chargeLines.reduce((s, l) => s + l.amount, 0);
    const mpesaCharges = chargeLines.filter((l) => l.channel === 'M-Pesa').reduce((s, l) => s + l.amount, 0);
    const bankCharges = chargeLines.filter((l) => l.channel === 'Bank').reduce((s, l) => s + l.amount, 0);
    const unreconciledCharges = chargeLines.filter((l) => l.reconStatus === 'unmatched');

    const byCategoryMap = {};
    chargeLines.forEach((l) => {
        const cat = l.chargeCategory || 'Other Charges';
        byCategoryMap[cat] = (byCategoryMap[cat] || 0) + l.amount;
    });
    const byCategory = Object.entries(byCategoryMap)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount);

    const effectiveCostRatio = totalOutflows > 0 ? Number(((totalCharges / totalOutflows) * 100).toFixed(2)) : 0;

    return {
        chargeLines,
        unreconciledCharges,
        totalCharges,
        mpesaCharges,
        bankCharges,
        effectiveCostRatio,
        byCategory
    };
};

export const logReconciliationAudit = (action, summary, entityId = 'RECON') => {
    const user = apiClient.auth.getCurrentUser();
    recordAuditEvent({
        action,
        module: 'Finance',
        severity: 'info',
        company_id: user?.company_id ?? 1,
        company_name: user?.company_name || 'Royal Software Solutions Ltd',
        entity_type: 'Reconciliation',
        entity_id: String(entityId),
        entity_label: summary.slice(0, 60),
        summary
    });
};
