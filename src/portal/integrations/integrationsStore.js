import { apiClient } from '../../services/apiClient';
import { recordAuditEvent } from '../audit/auditStore';

const INTEGRATIONS_KEY = 'royal_integrations_v1';
const API_KEYS_KEY = 'royal_api_keys_v1';
const WEBHOOKS_KEY = 'royal_webhooks_v1';

export const INTEGRATION_CATEGORIES = ['All', 'Payments', 'Compliance & Tax', 'Messaging', 'Productivity'];

export const AVAILABLE_SCOPES = [
    'clients:read',
    'clients:write',
    'invoices:read',
    'mpesa:webhooks',
    'etims:submit',
    'audit:read'
];

export const WEBHOOK_EVENTS = [
    'client.created',
    'client.updated',
    'invoice.paid',
    'mpesa.callback',
    'etims.fiscalized',
    'backup.completed'
];

const resolveCompany = (companyInfo = null) => {
    const user = apiClient.auth.getCurrentUser();
    return {
        id: companyInfo?.id ?? user?.company_id ?? user?.company?.id ?? 1,
        name:
            companyInfo?.name ||
            user?.company_name ||
            (typeof user?.company === 'object' ? user?.company?.name : user?.company) ||
            'Royal Software Solutions Ltd'
    };
};

const SEED_INTEGRATIONS = [
    {
        id: 'mpesa-daraja',
        name: 'M-Pesa Daraja API',
        category: 'Payments',
        badge: 'MPESA',
        description: 'Automated STK Push, C2B Paybill/Till reconciliation, and instant payment webhooks.',
        status: 'connected',
        environment: 'Production',
        lastSync: '2 mins ago',
        latencyMs: 142,
        fields: [
            { key: 'shortcode', label: 'Paybill / Till Shortcode', value: '402195', secret: false },
            { key: 'consumerKey', label: 'Daraja Consumer Key', value: 'dk_live_98f2a4c1e7b03d5a', secret: true },
            { key: 'consumerSecret', label: 'Daraja Consumer Secret', value: 'ds_live_44c9a1f0b82e7d19', secret: true },
            { key: 'passkey', label: 'Lipa Na M-Pesa Passkey', value: 'pk_live_71b4e8d209c3a5f1', secret: true }
        ]
    },
    {
        id: 'kra-etims',
        name: 'KRA eTIMS (OSCU)',
        category: 'Compliance & Tax',
        badge: 'eTIMS',
        description: 'Real-time KRA invoice fiscalization, CU serial signing, and QR code verification.',
        status: 'connected',
        environment: 'Production',
        lastSync: '8 mins ago',
        latencyMs: 218,
        fields: [
            { key: 'kraPin', label: 'Company KRA PIN', value: 'P051948271K', secret: false },
            { key: 'branchId', label: 'Branch ID (bhfId)', value: '00', secret: false },
            { key: 'deviceSerial', label: 'VSCU / OSCU Serial', value: 'KRA-OSCU-2026-0841', secret: false },
            { key: 'cmcKey', label: 'Communication Key (cmcKey)', value: 'cmc_live_83a1f7c492d0e6b5', secret: true }
        ]
    },
    {
        id: 'africas-talking',
        name: "Africa's Talking SMS",
        category: 'Messaging',
        badge: 'SMS',
        description: 'High-throughput transactional SMS for OTPs, fee reminders, and ticket alerts across East Africa.',
        status: 'connected',
        environment: 'Production',
        lastSync: '14 mins ago',
        latencyMs: 116,
        fields: [
            { key: 'username', label: 'AT App Username', value: 'royalsoftwares_prod', secret: false },
            { key: 'senderId', label: 'Alphanumeric Sender ID', value: 'ROYALSOFT', secret: false },
            { key: 'apiKey', label: 'API Key', value: 'atsk_live_62e4d91a08f3c7b2', secret: true }
        ]
    },
    {
        id: 'whatsapp-cloud',
        name: 'WhatsApp Business Cloud',
        category: 'Messaging',
        badge: 'WA',
        description: 'Deliver quotations, receipts, and automated support updates via official Meta Cloud API.',
        status: 'connected',
        environment: 'Production',
        lastSync: '25 mins ago',
        latencyMs: 184,
        fields: [
            { key: 'phoneNumberId', label: 'Phone Number ID', value: '109482716450291', secret: false },
            { key: 'wabaId', label: 'WhatsApp Business Account ID', value: '294810294716253', secret: false },
            { key: 'accessToken', label: 'Permanent System Token', value: 'EAAG_live_91c4e8a2f7b03d61', secret: true }
        ]
    },
    {
        id: 'pesapal-v3',
        name: 'Pesapal v3 Gateway',
        category: 'Payments',
        badge: 'CARD',
        description: 'Accept Visa, Mastercard, Airtel Money, and regional mobile wallets with instant IPN callbacks.',
        status: 'disconnected',
        environment: 'Sandbox',
        lastSync: 'Not synced',
        latencyMs: null,
        fields: [
            { key: 'consumerKey', label: 'Pesapal Consumer Key', value: '', secret: true },
            { key: 'consumerSecret', label: 'Pesapal Consumer Secret', value: '', secret: true },
            { key: 'ipnUrl', label: 'IPN Callback URL', value: 'https://api.royalsoftwares.co.ke/api/v1/payments/pesapal/ipn/', secret: false }
        ]
    },
    {
        id: 'resend-email',
        name: 'Resend Email Dispatch',
        category: 'Messaging',
        badge: 'MAIL',
        description: 'DKIM-signed commercial quotations, client invoices, and OTP authentication emails.',
        status: 'connected',
        environment: 'Production',
        lastSync: '5 mins ago',
        latencyMs: 94,
        fields: [
            { key: 'domain', label: 'Verified Sender Domain', value: 'mail.royalsoftwares.co.ke', secret: false },
            { key: 'apiKey', label: 'Resend API Key', value: 're_live_74a8c2e190b5f3d6', secret: true }
        ]
    },
    {
        id: 'quickbooks-online',
        name: 'QuickBooks Online',
        category: 'Productivity',
        badge: 'QBO',
        description: 'Two-way sync for chart of accounts, paid invoices, and KRA VAT ledger entries.',
        status: 'disconnected',
        environment: 'Sandbox',
        lastSync: 'Not synced',
        latencyMs: null,
        fields: [
            { key: 'realmId', label: 'Company Realm ID', value: '', secret: false },
            { key: 'clientId', label: 'OAuth Client ID', value: '', secret: true }
        ]
    },
    {
        id: 'google-workspace',
        name: 'Google Workspace & Calendar',
        category: 'Productivity',
        badge: 'GWS',
        description: 'Sync client demos, project milestones, and team planner schedules with Google Calendar.',
        status: 'disconnected',
        environment: 'Production',
        lastSync: 'Not synced',
        latencyMs: null,
        fields: [
            { key: 'domain', label: 'Workspace Domain', value: 'royalsoftwares.co.ke', secret: false },
            { key: 'clientId', label: 'OAuth 2.0 Client ID', value: '', secret: true }
        ]
    }
];

const SEED_API_KEYS = [
    {
        id: 'KEY-01',
        name: 'Fahari Academia Production Sync',
        prefix: 'rss_live_98f2',
        secretValue: 'rss_live_98f2a4c1e7b03d5a82c4f19e6b0d3a7c',
        environment: 'Production',
        scopes: ['clients:read', 'invoices:read', 'mpesa:webhooks'],
        createdAt: new Date(Date.now() - 18 * 86400 * 1000).toISOString(),
        lastUsed: '4 mins ago',
        status: 'active'
    },
    {
        id: 'KEY-02',
        name: 'KRA eTIMS Fiscalization Worker',
        prefix: 'rss_live_44c9',
        secretValue: 'rss_live_44c9a1f0b82e7d195a3f0c8e2d7b4a1f',
        environment: 'Production',
        scopes: ['invoices:read', 'etims:submit'],
        createdAt: new Date(Date.now() - 42 * 86400 * 1000).toISOString(),
        lastUsed: '12 mins ago',
        status: 'active'
    },
    {
        id: 'KEY-03',
        name: 'Staging Sandbox Runner',
        prefix: 'rss_test_71b4',
        secretValue: 'rss_test_71b4e8d209c3a5f16e2d8b4a0c9f1e3b',
        environment: 'Sandbox',
        scopes: ['clients:read', 'audit:read'],
        createdAt: new Date(Date.now() - 7 * 86400 * 1000).toISOString(),
        lastUsed: 'Yesterday',
        status: 'active'
    }
];

const SEED_WEBHOOKS = [
    {
        id: 'WH-01',
        name: 'M-Pesa Payment Confirmation Hook',
        url: 'https://api.royalsoftwares.co.ke/webhooks/mpesa/c2b',
        secret: 'whsec_8f4e2a91c7d3b50e61a9f0c4',
        events: ['mpesa.callback', 'invoice.paid'],
        active: true,
        lastDeliveryStatus: 200,
        lastDeliveryAt: '3 mins ago'
    },
    {
        id: 'WH-02',
        name: 'ERP Client Onboarding Sync',
        url: 'https://nexus.royalsoftwares.co.ke/hooks/crm-events',
        secret: 'whsec_3c91d0e4b2a7f6185e4c2d90',
        events: ['client.created', 'client.updated', 'etims.fiscalized'],
        active: true,
        lastDeliveryStatus: 200,
        lastDeliveryAt: '19 mins ago'
    }
];

const readStore = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) {
            localStorage.setItem(key, JSON.stringify(fallback));
            return fallback;
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
};

const writeStore = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors
    }
};

export const loadIntegrations = () => readStore(INTEGRATIONS_KEY, SEED_INTEGRATIONS);

export const saveIntegrationConfig = (integrationId, updates, companyInfo = null) => {
    const company = resolveCompany(companyInfo);
    const list = loadIntegrations();
    let updatedItem = null;
    const next = list.map((item) => {
        if (item.id !== integrationId) return item;
        updatedItem = {
            ...item,
            ...updates,
            lastSync: updates.status === 'connected' ? 'Just now' : item.lastSync
        };
        return updatedItem;
    });
    writeStore(INTEGRATIONS_KEY, next);

    if (updatedItem) {
        recordAuditEvent({
            action: 'CONFIG_CHANGE',
            module: 'Settings',
            severity: 'warning',
            company_id: company.id,
            company_name: company.name,
            entity_type: 'Integration',
            entity_id: updatedItem.id,
            entity_label: updatedItem.name,
            summary: `${updatedItem.status === 'connected' ? 'Configured and connected' : 'Disconnected'} ${updatedItem.name} (${updatedItem.environment}).`,
            changes: {
                status: { before: 'previous', after: updatedItem.status },
                environment: { before: '—', after: updatedItem.environment }
            }
        });
    }
    return next;
};

export const loadApiKeys = () => readStore(API_KEYS_KEY, SEED_API_KEYS);

const randomHex = (len) => {
    const chars = '0123456789abcdef';
    let out = '';
    for (let i = 0; i < len; i += 1) {
        out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
};

export const createApiKey = ({ name, environment, scopes }, companyInfo = null) => {
    const company = resolveCompany(companyInfo);
    const envPrefix = environment === 'Production' ? 'rss_live_' : 'rss_test_';
    const secretValue = `${envPrefix}${randomHex(32)}`;
    const newKey = {
        id: `KEY-${String(Math.floor(10 + Math.random() * 89))}`,
        name: name.trim(),
        prefix: secretValue.slice(0, 13),
        secretValue,
        environment,
        scopes: scopes.length > 0 ? scopes : ['clients:read'],
        createdAt: new Date().toISOString(),
        lastUsed: 'Never',
        status: 'active'
    };
    const next = [newKey, ...loadApiKeys()];
    writeStore(API_KEYS_KEY, next);

    recordAuditEvent({
        action: 'CREATE',
        module: 'Settings',
        severity: 'warning',
        company_id: company.id,
        company_name: company.name,
        entity_type: 'APIKey',
        entity_id: newKey.id,
        entity_label: newKey.name,
        summary: `Generated new ${environment} API key "${newKey.name}" (${newKey.prefix}…).`,
        changes: { scopes: { before: '—', after: newKey.scopes.join(', ') } }
    });

    return { list: next, created: newKey };
};

export const revokeApiKey = (keyId, companyInfo = null) => {
    const company = resolveCompany(companyInfo);
    const current = loadApiKeys();
    const target = current.find((k) => k.id === keyId);
    const next = current.map((k) => (k.id === keyId ? { ...k, status: 'revoked' } : k));
    writeStore(API_KEYS_KEY, next);

    if (target) {
        recordAuditEvent({
            action: 'DELETE',
            module: 'Settings',
            severity: 'critical',
            company_id: company.id,
            company_name: company.name,
            entity_type: 'APIKey',
            entity_id: target.id,
            entity_label: target.name,
            summary: `Revoked API key "${target.name}" (${target.prefix}…).`,
            changes: { status: { before: 'active', after: 'revoked' } }
        });
    }
    return next;
};

export const loadWebhooks = () => readStore(WEBHOOKS_KEY, SEED_WEBHOOKS);

export const createWebhook = ({ name, url, events }, companyInfo = null) => {
    const company = resolveCompany(companyInfo);
    const item = {
        id: `WH-${String(Math.floor(10 + Math.random() * 89))}`,
        name: name.trim(),
        url: url.trim(),
        secret: `whsec_${randomHex(24)}`,
        events: events.length > 0 ? events : ['invoice.paid'],
        active: true,
        lastDeliveryStatus: null,
        lastDeliveryAt: 'Not triggered yet'
    };
    const next = [item, ...loadWebhooks()];
    writeStore(WEBHOOKS_KEY, next);

    recordAuditEvent({
        action: 'CREATE',
        module: 'Settings',
        severity: 'info',
        company_id: company.id,
        company_name: company.name,
        entity_type: 'Webhook',
        entity_id: item.id,
        entity_label: item.name,
        summary: `Registered webhook endpoint ${item.url} for ${item.events.join(', ')}.`,
        changes: { url: { before: '—', after: item.url } }
    });
    return next;
};

export const toggleWebhookActive = (webhookId) => {
    const next = loadWebhooks().map((w) => (w.id === webhookId ? { ...w, active: !w.active } : w));
    writeStore(WEBHOOKS_KEY, next);
    return next;
};

export const pingWebhook = (webhookId) => {
    const next = loadWebhooks().map((w) =>
        w.id === webhookId
            ? { ...w, lastDeliveryStatus: 200, lastDeliveryAt: 'Just now (118ms)' }
            : w
    );
    writeStore(WEBHOOKS_KEY, next);
    return next;
};

export const deleteWebhook = (webhookId, companyInfo = null) => {
    const company = resolveCompany(companyInfo);
    const current = loadWebhooks();
    const target = current.find((w) => w.id === webhookId);
    const next = current.filter((w) => w.id !== webhookId);
    writeStore(WEBHOOKS_KEY, next);

    if (target) {
        recordAuditEvent({
            action: 'DELETE',
            module: 'Settings',
            severity: 'warning',
            company_id: company.id,
            company_name: company.name,
            entity_type: 'Webhook',
            entity_id: target.id,
            entity_label: target.name,
            summary: `Deleted webhook endpoint ${target.url}.`,
            changes: { status: { before: 'active', after: 'deleted' } }
        });
    }
    return next;
};
