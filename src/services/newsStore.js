// Shared persistence layer for Royal Software Solutions Updates, News & Instagram Showcase.
// Persists in localStorage with cross-tab/in-tab event sync, and is structured to plug
// directly into a backend REST endpoint (e.g. /api/website/updates/) when available.

import { apiClient } from './apiClient'

const NEWS_STORAGE_KEY = 'rss_portal_news_updates_v1'
const IG_STORAGE_KEY = 'rss_portal_instagram_posts_v1'
export const NEWS_SYNC_EVENT = 'rss-news-store-updated'

/**
 * Extracts an official Instagram embed URL from any real Instagram post/Reel/TV URL.
 * Example: https://www.instagram.com/p/ABC123xyz/ -> https://www.instagram.com/p/ABC123xyz/embed/captioned/
 */
export const getInstagramEmbedUrl = (postUrl) => {
    if (!postUrl) return null
    const match = String(postUrl).match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i)
    if (!match) return null
    return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed/captioned/`
}

export const DEFAULT_NEWS_UPDATES = [
    {
        id: 'upd-fahari-six-suites',
        title: 'All Six Fahari Sector Suites Now Production-Ready Across East Africa',
        category: 'Product Release',
        suite: 'Fahari Ecosystem',
        publishedAt: '2026-12-08',
        author: 'Royal Software Engineering',
        status: 'published',
        featured: true,
        imageUrl: '/images/why-fahari/unified-departments.jpg',
        summary:
            'Alongside Fahari Academia, Nexus, and Ledger, our dedicated suites for NGOs (Fahari Aid), MDAs (Fahari Gov), and Health Institutions (Fahari Care) are now live with 24-hour onboarding.',
        body:
            'Institutions across Kenya and East Africa can now deploy all six Fahari suites on one unified architecture. Every suite ships with native M-Pesa Daraja reconciliation, role-based approvals, statutory compliance packs (CBC, KRA eTIMS, SASRA, PFM Act, and SHA), and a 14-day free trial backed by our local team in Nakuru and Nairobi.',
    },
    {
        id: 'upd-mpesa-daraja-v2',
        title: 'Sub-Second M-Pesa Paybill & B2C Settlement Engine Rollout',
        category: 'Product Release',
        suite: 'Fahari Academia',
        publishedAt: '2026-11-26',
        author: 'Payments & Integrations Team',
        status: 'published',
        featured: false,
        imageUrl: '/images/why-fahari/east-africa-native.jpg',
        summary:
            'Schools and SACCOs on Fahari now experience 0.4s average Paybill auto-matching with instant parent and member SMS receipts.',
        body:
            'Our upgraded Daraja C2B and B2C reconciliation pipeline automatically matches partial payments, multi-child fee deposits, and SACCO check-offs without manual spreadsheet uploads. Bursars and SACCO accountants can monitor live settlements directly from the console.',
    },
    {
        id: 'upd-etims-nexus',
        title: 'Native KRA eTIMS Fiscal Invoicing & Multi-Branch Stock Sync in Fahari Nexus',
        category: 'Milestone',
        suite: 'Fahari Nexus',
        publishedAt: '2026-11-12',
        author: 'Enterprise ERP Team',
        status: 'published',
        featured: false,
        imageUrl: '/images/why-fahari/live-24-hours.jpg',
        summary:
            'Wholesalers and distributors can now transmit KRA eTIMS fiscal receipts directly from sales invoices while keeping multi-branch depots synchronized in real time.',
        body:
            'Fahari Nexus eliminates double entry between your sales counter and tax portal. Every approved invoice transmits automatically to KRA eTIMS with QR verification, deducts branch warehouse inventory, and posts cleanly to your double-entry general ledger.',
    },
    {
        id: 'upd-nakuru-support',
        title: 'Expanding On-Site Implementation & Swahili/English Support Across Rift Valley & Nairobi',
        category: 'Company News',
        suite: 'Fahari Ecosystem',
        publishedAt: '2026-10-29',
        author: 'Customer Success · Nakuru',
        status: 'published',
        featured: false,
        imageUrl: '/images/why-fahari/local-support.jpg',
        summary:
            'Our growing field implementation team now delivers same-day data migration and hands-on staff training across Nakuru, Nairobi, Eldoret, and Kakamega.',
        body:
            'Software only works when your staff feels confident using it. Our local implementation engineers visit your campus, SACCO office, or depot to migrate historical balances, configure M-Pesa Paybills, and train every department before you go live.',
    },
]

export const DEFAULT_INSTAGRAM_POSTS = [
    {
        id: 'ig-1',
        caption: 'Live in 24 hours: on-site onboarding with school finance & academic teams in Nakuru. #FahariAcademia #BuiltForEastAfrica',
        tag: 'On-Site Launch',
        date: '2 days ago',
        imageUrl: '/images/why-fahari/live-24-hours.jpg',
        postUrl: 'https://instagram.com/royal_softwares_ke',
    },
    {
        id: 'ig-2',
        caption: 'Zero manual M-Pesa matching. Real-time fee receipts & clean ledgers built from the inside out. #RoyalSoftwareSolutions',
        tag: 'M-Pesa Native',
        date: '5 days ago',
        imageUrl: '/images/why-fahari/east-africa-native.jpg',
        postUrl: 'https://instagram.com/royal_softwares_ke',
    },
    {
        id: 'ig-3',
        caption: 'One platform, every department — leadership clarity for schools, SMEs, SACCOs, NGOs, MDAs & health institutions.',
        tag: 'Fahari Ecosystem',
        date: '1 week ago',
        imageUrl: '/images/why-fahari/unified-departments.jpg',
        postUrl: 'https://instagram.com/royal_softwares_ke',
    },
    {
        id: 'ig-4',
        caption: 'Local support, real people. Our Kenya engineering & success team walking staff through daily workflows on site.',
        tag: 'Local Support',
        date: '2 weeks ago',
        imageUrl: '/images/why-fahari/local-support.jpg',
        postUrl: 'https://instagram.com/royal_softwares_ke',
    },
]

const notifyStoreListeners = () => {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(NEWS_SYNC_EVENT))
    }
}

export const getNewsUpdates = () => {
    try {
        const raw = localStorage.getItem(NEWS_STORAGE_KEY)
        if (!raw) return DEFAULT_NEWS_UPDATES
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_NEWS_UPDATES
    } catch {
        return DEFAULT_NEWS_UPDATES
    }
}

export const saveNewsUpdates = (items) => {
    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(items))
    notifyStoreListeners()
    return items
}

export const createNewsUpdate = (payload) => {
    const current = getNewsUpdates()
    const newItem = {
        id: `upd-${Date.now()}`,
        title: payload.title.trim(),
        category: payload.category || 'Product Release',
        suite: payload.suite || 'Fahari Ecosystem',
        publishedAt: payload.publishedAt || new Date().toISOString().slice(0, 10),
        author: payload.author?.trim() || 'Royal Software Team',
        status: payload.status || 'published',
        featured: Boolean(payload.featured),
        imageUrl: payload.imageUrl?.trim() || '/images/why-fahari/unified-departments.jpg',
        summary: payload.summary.trim(),
        body: payload.body?.trim() || payload.summary.trim(),
    }
    const updated = newItem.featured
        ? [newItem, ...current.map((item) => ({ ...item, featured: false }))]
        : [newItem, ...current]
    return saveNewsUpdates(updated)
}

export const updateNewsItem = (id, payload) => {
    const current = getNewsUpdates()
    const updated = current.map((item) => {
        if (item.id === id) {
            return { ...item, ...payload }
        }
        if (payload.featured) {
            return { ...item, featured: false }
        }
        return item
    })
    return saveNewsUpdates(updated)
}

export const deleteNewsItem = (id) => {
    const current = getNewsUpdates()
    const updated = current.filter((item) => item.id !== id)
    return saveNewsUpdates(updated)
}

export const getInstagramPosts = () => {
    try {
        const raw = localStorage.getItem(IG_STORAGE_KEY)
        if (!raw) return DEFAULT_INSTAGRAM_POSTS
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_INSTAGRAM_POSTS
    } catch {
        return DEFAULT_INSTAGRAM_POSTS
    }
}

export const saveInstagramPosts = (posts) => {
    localStorage.setItem(IG_STORAGE_KEY, JSON.stringify(posts))
    notifyStoreListeners()
    return posts
}

// ── Live Django Backend Sync (/api/v1/royalsoftwares/news/ & /instagram-posts/) ──

export const fetchNewsUpdatesRemote = async () => {
    try {
        const data = await apiClient.get('/api/v1/royalsoftwares/news/')
        const list = Array.isArray(data) ? data : (data?.results || [])
        if (list.length > 0) {
            saveNewsUpdates(list)
            return list
        }
    } catch {
        // Fallback cleanly to cached/default updates
    }
    return getNewsUpdates()
}

export const createNewsUpdateRemote = async (payload) => {
    try {
        await apiClient.post('/api/v1/royalsoftwares/news/', payload)
        return await fetchNewsUpdatesRemote()
    } catch {
        return createNewsUpdate(payload)
    }
}

export const updateNewsItemRemote = async (id, payload) => {
    try {
        if (typeof id === 'number' || /^\d+$/.test(String(id))) {
            await apiClient.patch(`/api/v1/royalsoftwares/news/${id}/`, payload)
            return await fetchNewsUpdatesRemote()
        }
    } catch {
        // Fallback to local store
    }
    return updateNewsItem(id, payload)
}

export const deleteNewsItemRemote = async (id) => {
    try {
        if (typeof id === 'number' || /^\d+$/.test(String(id))) {
            await apiClient.delete(`/api/v1/royalsoftwares/news/${id}/`)
            return await fetchNewsUpdatesRemote()
        }
    } catch {
        // Fallback to local store
    }
    return deleteNewsItem(id)
}

export const fetchInstagramPostsRemote = async () => {
    try {
        const data = await apiClient.get('/api/v1/royalsoftwares/instagram-posts/')
        const list = Array.isArray(data) ? data : (data?.results || [])
        if (list.length > 0) {
            saveInstagramPosts(list)
            return list
        }
    } catch {
        // Fallback cleanly to cached/default Instagram posts
    }
    return getInstagramPosts()
}

export const syncInstagramPostsRemote = async (posts) => {
    saveInstagramPosts(posts)
    try {
        for (let i = 0; i < posts.length; i += 1) {
            const post = posts[i]
            const payload = {
                postUrl: post.postUrl || 'https://instagram.com/royal_softwares_ke',
                caption: post.caption || '',
                tag: post.tag || 'Instagram',
                date: post.date || 'Recently',
                imageUrl: post.imageUrl || '/images/why-fahari/live-24-hours.jpg',
                display_order: i,
                is_active: true,
            }
            if (typeof post.id === 'number' || /^\d+$/.test(String(post.id))) {
                await apiClient.patch(`/api/v1/royalsoftwares/instagram-posts/${post.id}/`, payload)
            } else {
                await apiClient.post('/api/v1/royalsoftwares/instagram-posts/', payload)
            }
        }
        return await fetchInstagramPostsRemote()
    } catch {
        return posts
    }
}
