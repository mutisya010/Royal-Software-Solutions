import { useState } from 'react';
import {
    Building2,
    Globe,
    Save,
    ShieldAlert,
    CheckCircle2,
    AlertTriangle,
    X
} from 'lucide-react';
import './settingsRevamp.css';

const PREFS_STORAGE_KEY = 'royal_system_preferences_v1';

const loadLocalPrefs = () => {
    try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        // Ignore storage errors
    }
    return {
        currency: 'KES (KSh)',
        timezone: '(GMT+03:00) Nairobi (EAT)',
        language: 'English',
        dateFormat: 'DD/MM/YYYY',
        fiscalYearStart: 'January'
    };
};

const GeneralConfigView = ({
    companyInfo,
    onSave,
    maintenanceMode = false,
    onToggleMaintenance,
    saving = false
}) => {
    const [name, setName] = useState(companyInfo?.name || 'Royal Software Solutions Ltd');
    const [email, setEmail] = useState(companyInfo?.email || '');
    const [phone, setPhone] = useState(companyInfo?.phone_number || '');
    const [address, setAddress] = useState(companyInfo?.primary_address || '');
    const [city, setCity] = useState(companyInfo?.city || 'Nairobi');
    const [country, setCountry] = useState(companyInfo?.country || 'Kenya');
    const [taxId, setTaxId] = useState(companyInfo?.tax_id || '');
    const [taxInclusivePricing, setTaxInclusivePricing] = useState(companyInfo?.tax_inclusive_pricing !== false);

    const [prefs, setPrefs] = useState(() => loadLocalPrefs());
    const [feedback, setFeedback] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback(null);
        try {
            localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
            await onSave({
                ...companyInfo,
                name,
                email,
                phone_number: phone,
                primary_address: address,
                city,
                country,
                tax_id: taxId,
                tax_inclusive_pricing: taxInclusivePricing
            });
            setFeedback({ type: 'success', message: 'Company profile and regional preferences saved successfully.' });
        } catch (err) {
            setFeedback({ type: 'error', message: err?.message || 'Failed to save configuration.' });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="st-page">
            {/* Dark-Teal Command Header */}
            <div className="st-header">
                <div className="st-header-left">
                    <div className="st-badges">
                        <span className="st-pill st-pill-orange">
                            <Building2 size={12} /> {name || 'Organization Profile'}
                        </span>
                        <span className={`st-pill ${maintenanceMode ? 'st-pill-danger' : 'st-pill-emerald'}`}>
                            {maintenanceMode ? 'Maintenance Mode Active' : 'Portal Operational'}
                        </span>
                    </div>
                    <h2 className="st-title">General Configuration</h2>
                    <p className="st-subtitle">
                        Manage your legal company identity, KRA tax compliance settings, and East African regional defaults.
                    </p>
                </div>

                <div className="st-header-actions">
                    <button
                        type="button"
                        className="st-btn"
                        onClick={onToggleMaintenance}
                        style={{
                            background: maintenanceMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                            borderColor: maintenanceMode ? 'rgba(239, 68, 68, 0.45)' : 'rgba(255, 255, 255, 0.18)',
                            color: '#ffffff'
                        }}
                    >
                        <ShieldAlert size={15} />
                        {maintenanceMode ? 'Disable Maintenance' : 'Maintenance Mode'}
                    </button>
                    <button type="submit" className="st-btn st-btn-primary" disabled={saving}>
                        <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {feedback && (
                <div className={`st-banner ${feedback.type === 'error' ? 'st-banner-error' : 'st-banner-success'}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        {feedback.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                        <span>{feedback.message}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                        aria-label="Dismiss notification"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Organization Identity & Tax Card */}
            <div className="st-card">
                <div className="st-card-head">
                    <div>
                        <h3 className="st-card-title">
                            <Building2 size={17} color="#e6511e" /> Company Identity &amp; Tax Compliance
                        </h3>
                        <p className="st-card-desc">
                            Used across quotations, KRA eTIMS invoices, client statements, and audit trails.
                        </p>
                    </div>
                </div>

                <div className="st-grid">
                    <div className="st-field">
                        <label>Legal Company Name</label>
                        <input
                            type="text"
                            className="st-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="st-field">
                        <label>Official Company Email</label>
                        <input
                            type="email"
                            className="st-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="info@royalsoftwares.co.ke"
                        />
                    </div>

                    <div className="st-field">
                        <label>Primary Phone Number</label>
                        <input
                            type="text"
                            className="st-input"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+254 759 437 978"
                        />
                    </div>

                    <div className="st-field">
                        <label>KRA Tax PIN / Registration ID</label>
                        <input
                            type="text"
                            className="st-input"
                            value={taxId}
                            onChange={(e) => setTaxId(e.target.value)}
                            placeholder="P051948271K"
                        />
                    </div>

                    <div className="st-field st-span-2">
                        <label>Head Office Address</label>
                        <input
                            type="text"
                            className="st-input"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Westlands Commercial Centre, Nairobi"
                        />
                    </div>

                    <div className="st-field">
                        <label>City</label>
                        <input
                            type="text"
                            className="st-input"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                        />
                    </div>

                    <div className="st-field">
                        <label>Country</label>
                        <input
                            type="text"
                            className="st-input"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                        />
                    </div>

                    <div className="st-span-2">
                        <div
                            className="st-toggle-card"
                            onClick={() => setTaxInclusivePricing((v) => !v)}
                            role="switch"
                            aria-checked={taxInclusivePricing}
                            tabIndex={0}
                        >
                            <div>
                                <div className="st-toggle-title">Tax-Inclusive Pricing (16% VAT)</div>
                                <div className="st-toggle-desc">
                                    Display catalog and quotation line items with VAT included by default.
                                </div>
                            </div>
                            <div className={`st-switch ${taxInclusivePricing ? 'on' : ''}`}>
                                <div className="st-switch-thumb" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Regional & System Preferences Card */}
            <div className="st-card">
                <div className="st-card-head">
                    <div>
                        <h3 className="st-card-title">
                            <Globe size={17} color="#06272e" /> Regional &amp; System Preferences
                        </h3>
                        <p className="st-card-desc">
                            Standardize currency formatting, EAT timestamps, and financial reporting windows.
                        </p>
                    </div>
                </div>

                <div className="st-grid">
                    <div className="st-field">
                        <label>Default Currency</label>
                        <select
                            className="st-select"
                            value={prefs.currency}
                            onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value }))}
                        >
                            <option value="KES (KSh)">KES (KSh) — Kenyan Shilling</option>
                            <option value="UGX (USh)">UGX (USh) — Ugandan Shilling</option>
                            <option value="TZS (TSh)">TZS (TSh) — Tanzanian Shilling</option>
                            <option value="USD ($)">USD ($) — US Dollar</option>
                            <option value="EUR (€)">EUR (€) — Euro</option>
                        </select>
                    </div>

                    <div className="st-field">
                        <label>Time Zone</label>
                        <select
                            className="st-select"
                            value={prefs.timezone}
                            onChange={(e) => setPrefs((p) => ({ ...p, timezone: e.target.value }))}
                        >
                            <option value="(GMT+03:00) Nairobi (EAT)">(GMT+03:00) Nairobi (EAT)</option>
                            <option value="(GMT+02:00) Kigali (CAT)">(GMT+02:00) Kigali (CAT)</option>
                            <option value="(GMT+00:00) UTC">(GMT+00:00) UTC</option>
                        </select>
                    </div>

                    <div className="st-field">
                        <label>Portal Language</label>
                        <select
                            className="st-select"
                            value={prefs.language}
                            onChange={(e) => setPrefs((p) => ({ ...p, language: e.target.value }))}
                        >
                            <option value="English">English (East Africa)</option>
                            <option value="Swahili">Kiswahili</option>
                            <option value="French">Français</option>
                        </select>
                    </div>

                    <div className="st-field">
                        <label>Date Format</label>
                        <select
                            className="st-select"
                            value={prefs.dateFormat}
                            onChange={(e) => setPrefs((p) => ({ ...p, dateFormat: e.target.value }))}
                        >
                            <option value="DD/MM/YYYY">DD/MM/YYYY (18/12/2026)</option>
                            <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-18)</option>
                            <option value="MM/DD/YYYY">MM/DD/YYYY (12/18/2026)</option>
                        </select>
                    </div>
                </div>

                <div className="st-actions-bar">
                    <button type="submit" className="st-btn st-btn-primary" disabled={saving}>
                        <Save size={15} /> {saving ? 'Saving Changes...' : 'Save General Configuration'}
                    </button>
                </div>
            </div>
        </form>
    );
};

export default GeneralConfigView;
