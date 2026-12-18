import { useEffect, useState } from 'react'
import {
    CheckCircle2,
    ExternalLink,
    Eye,
    EyeOff,
    Instagram,
    Newspaper,
    Pencil,
    Plus,
    Star,
    Trash2,
    X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
    createNewsUpdateRemote,
    deleteNewsItemRemote,
    fetchInstagramPostsRemote,
    fetchNewsUpdatesRemote,
    getInstagramPosts,
    getNewsUpdates,
    syncInstagramPostsRemote,
    updateNewsItemRemote,
} from '../services/newsStore'

const CATEGORIES = ['Product Release', 'Milestone', 'Company News', 'Deployment']
const SUITES = [
    'Fahari Ecosystem',
    'Fahari Academia',
    'Fahari Nexus',
    'Fahari Ledger',
    'Fahari Aid',
    'Fahari Gov',
    'Fahari Care',
]

const EMPTY_FORM = {
    title: '',
    category: 'Product Release',
    suite: 'Fahari Ecosystem',
    publishedAt: new Date().toISOString().slice(0, 10),
    author: 'Royal Software Team',
    status: 'published',
    featured: false,
    imageUrl: '/images/why-fahari/unified-departments.jpg',
    summary: '',
    body: '',
}

const NewsUpdatesManager = () => {
    const [activeTab, setActiveTab] = useState('news') // 'news' | 'instagram'
    const [updates, setUpdates] = useState(() => getNewsUpdates())
    const [igPosts, setIgPosts] = useState(() => getInstagramPosts())
    const [showModal, setShowModal] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState(EMPTY_FORM)
    const [toast, setToast] = useState('')

    useEffect(() => {
        let active = true
        fetchNewsUpdatesRemote().then((list) => {
            if (active) setUpdates(list)
        })
        fetchInstagramPostsRemote().then((list) => {
            if (active) setIgPosts(list)
        })
        return () => {
            active = false
        }
    }, [])

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(''), 2800)
    }

    const openCreateModal = () => {
        setEditingId(null)
        setForm({ ...EMPTY_FORM, publishedAt: new Date().toISOString().slice(0, 10) })
        setShowModal(true)
    }

    const openEditModal = (item) => {
        setEditingId(item.id)
        setForm({
            title: item.title,
            category: item.category,
            suite: item.suite,
            publishedAt: item.publishedAt,
            author: item.author || 'Royal Software Team',
            status: item.status,
            featured: Boolean(item.featured),
            imageUrl: item.imageUrl || '',
            summary: item.summary,
            body: item.body || item.summary,
        })
        setShowModal(true)
    }

    const handleSaveUpdate = async (e) => {
        e.preventDefault()
        if (!form.title.trim() || !form.summary.trim()) return

        if (editingId) {
            const next = await updateNewsItemRemote(editingId, form)
            setUpdates(next)
            showToast('Update saved and synced to backend & website.')
        } else {
            const next = await createNewsUpdateRemote(form)
            setUpdates(next)
            showToast('New update published to backend & website.')
        }
        setShowModal(false)
    }

    const handleTogglePublish = async (item) => {
        const nextStatus = item.status === 'published' ? 'draft' : 'published'
        const next = await updateNewsItemRemote(item.id, { status: nextStatus })
        setUpdates(next)
        showToast(nextStatus === 'published' ? 'Update is now live on website.' : 'Moved to drafts.')
    }

    const handleToggleFeatured = async (item) => {
        const next = await updateNewsItemRemote(item.id, { featured: !item.featured })
        setUpdates(next)
        showToast(item.featured ? 'Removed featured highlight.' : 'Marked as featured update.')
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this update permanently?')) return
        const next = await deleteNewsItemRemote(id)
        setUpdates(next)
        showToast('Update deleted.')
    }

    const handleIgFieldChange = (id, field, value) => {
        setIgPosts((prev) => prev.map((post) => (post.id === id ? { ...post, [field]: value } : post)))
    }

    const handleSaveInstagram = async () => {
        const next = await syncInstagramPostsRemote(igPosts)
        setIgPosts(next)
        showToast('Instagram embeds synced to backend & public website.')
    }

    const publishedCount = updates.filter((u) => u.status === 'published').length
    const draftCount = updates.length - publishedCount

    return (
        <div style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                }}
            >
                <div>
                    <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        Website Updates, News &amp; Instagram
                    </h1>
                    <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.25rem 0 0' }}>
                        Record product releases, deployments, and company news — published updates appear immediately on the public website.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <Link
                        to="/updates"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.6rem 1rem',
                            borderRadius: '10px',
                            border: '1px solid #cbd5e1',
                            background: '#ffffff',
                            color: '#0f172a',
                            fontWeight: 600,
                            fontSize: '0.86rem',
                            textDecoration: 'none',
                        }}
                    >
                        View Live Page <ExternalLink size={15} />
                    </Link>

                    {activeTab === 'news' && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.45rem',
                                padding: '0.62rem 1.15rem',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#e6511e',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '0.86rem',
                                cursor: 'pointer',
                            }}
                        >
                            <Plus size={16} /> Record Update
                        </button>
                    )}
                </div>
            </div>

            {toast && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1rem',
                        marginBottom: '1.25rem',
                        borderRadius: '10px',
                        background: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        color: '#065f46',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                    }}
                >
                    <CheckCircle2 size={16} />
                    <span>{toast}</span>
                </div>
            )}

            {/* Quick Summary Stats */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                }}
            >
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1rem 1.25rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Published Updates</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#06272e', marginTop: '0.25rem' }}>{publishedCount}</div>
                </div>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1rem 1.25rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Drafts</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#d97706', marginTop: '0.25rem' }}>{draftCount}</div>
                </div>
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1rem 1.25rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Instagram Cards</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#e6511e', marginTop: '0.25rem' }}>{igPosts.length}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <button
                    type="button"
                    onClick={() => setActiveTab('news')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.6rem 1.1rem',
                        borderRadius: '10px',
                        border: activeTab === 'news' ? '1px solid #06272e' : '1px solid #cbd5e1',
                        background: activeTab === 'news' ? '#06272e' : '#ffffff',
                        color: activeTab === 'news' ? '#ffffff' : '#334155',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                    }}
                >
                    <Newspaper size={16} /> News &amp; Product Updates
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('instagram')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.6rem 1.1rem',
                        borderRadius: '10px',
                        border: activeTab === 'instagram' ? '1px solid #06272e' : '1px solid #cbd5e1',
                        background: activeTab === 'instagram' ? '#06272e' : '#ffffff',
                        color: activeTab === 'instagram' ? '#ffffff' : '#334155',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                    }}
                >
                    <Instagram size={16} /> Instagram Placeholder Feed
                </button>
            </div>

            {/* TAB 1: NEWS & UPDATES */}
            {activeTab === 'news' && (
                <div
                    style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        overflow: 'hidden',
                    }}
                >
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                                    <th style={{ padding: '0.85rem 1rem' }}>Update</th>
                                    <th style={{ padding: '0.85rem 1rem' }}>Suite</th>
                                    <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                                    <th style={{ padding: '0.85rem 1rem' }}>Date</th>
                                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {updates.map((item) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '0.9rem 1rem', maxWidth: '380px' }}>
                                            <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem' }}>
                                                {item.featured && (
                                                    <span
                                                        style={{
                                                            display: 'inline-block',
                                                            marginRight: '0.45rem',
                                                            padding: '0.1rem 0.45rem',
                                                            borderRadius: '999px',
                                                            background: '#fff7ed',
                                                            color: '#e6511e',
                                                            fontSize: '0.68rem',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        Featured
                                                    </span>
                                                )}
                                                {item.title}
                                            </div>
                                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{item.summary}</div>
                                        </td>
                                        <td style={{ padding: '0.9rem 1rem', whiteSpace: 'nowrap', color: '#334155', fontWeight: 600 }}>
                                            {item.suite}
                                        </td>
                                        <td style={{ padding: '0.9rem 1rem', whiteSpace: 'nowrap', color: '#475569' }}>
                                            {item.category}
                                        </td>
                                        <td style={{ padding: '0.9rem 1rem', whiteSpace: 'nowrap', color: '#64748b' }}>
                                            {item.publishedAt}
                                        </td>
                                        <td style={{ padding: '0.9rem 1rem', whiteSpace: 'nowrap' }}>
                                            <span
                                                style={{
                                                    padding: '0.22rem 0.65rem',
                                                    borderRadius: '999px',
                                                    fontSize: '0.72rem',
                                                    fontWeight: 700,
                                                    textTransform: 'uppercase',
                                                    background: item.status === 'published' ? '#dcfce7' : '#fef3c7',
                                                    color: item.status === 'published' ? '#166534' : '#92400e',
                                                }}
                                            >
                                                {item.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.9rem 1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                                                <button
                                                    type="button"
                                                    title={item.featured ? 'Unfeature' : 'Mark as featured'}
                                                    onClick={() => handleToggleFeatured(item)}
                                                    style={{ padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: item.featured ? '#e6511e' : '#64748b' }}
                                                >
                                                    <Star size={15} />
                                                </button>
                                                <button
                                                    type="button"
                                                    title={item.status === 'published' ? 'Move to draft' : 'Publish'}
                                                    onClick={() => handleTogglePublish(item)}
                                                    style={{ padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#0f172a' }}
                                                >
                                                    {item.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Edit"
                                                    onClick={() => openEditModal(item)}
                                                    style={{ padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#0284c7' }}
                                                >
                                                    <Pencil size={15} />
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Delete"
                                                    onClick={() => handleDelete(item.id)}
                                                    style={{ padding: '0.4rem', borderRadius: '8px', border: '1px solid #fee2e2', background: '#fff', cursor: 'pointer', color: '#dc2626' }}
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 2: INSTAGRAM PLACEHOLDER MANAGER */}
            {activeTab === 'instagram' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '1rem',
                        }}
                    >
                        {igPosts.map((post, idx) => (
                            <div
                                key={post.id}
                                style={{
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '16px',
                                    padding: '1.15rem',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.75rem',
                                }}
                            >
                                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#06272e' }}>
                                    Instagram Slot #{idx + 1}
                                </div>
                                <img
                                    src={post.imageUrl}
                                    alt={post.tag}
                                    style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: '10px', background: '#06272e' }}
                                />
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Tag</label>
                                    <input
                                        type="text"
                                        value={post.tag}
                                        onChange={(e) => handleIgFieldChange(post.id, 'tag', e.target.value)}
                                        style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Caption</label>
                                    <textarea
                                        rows={2}
                                        value={post.caption}
                                        onChange={(e) => handleIgFieldChange(post.id, 'caption', e.target.value)}
                                        style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontFamily: 'inherit' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Image URL</label>
                                    <input
                                        type="text"
                                        value={post.imageUrl}
                                        onChange={(e) => handleIgFieldChange(post.id, 'imageUrl', e.target.value)}
                                        style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Instagram Post Link</label>
                                    <input
                                        type="url"
                                        value={post.postUrl}
                                        onChange={(e) => handleIgFieldChange(post.id, 'postUrl', e.target.value)}
                                        style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <button
                            type="button"
                            onClick={handleSaveInstagram}
                            style={{
                                padding: '0.72rem 1.5rem',
                                borderRadius: '10px',
                                border: 'none',
                                background: '#e6511e',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                cursor: 'pointer',
                            }}
                        >
                            Save Instagram Showcase
                        </button>
                    </div>
                </div>
            )}

            {/* CREATE / EDIT MODAL */}
            {showModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1200,
                        background: 'rgba(15, 23, 42, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem',
                    }}
                    onClick={() => setShowModal(false)}
                >
                    <div
                        style={{
                            width: 'min(620px, 100%)',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            background: '#ffffff',
                            borderRadius: '18px',
                            padding: '1.5rem',
                            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                                {editingId ? 'Edit Website Update' : 'Record New Website Update'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Headline *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                    placeholder="e.g., Fahari Academia launches automated CBC Term 3 rubrics"
                                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Category</label>
                                    <select
                                        value={form.category}
                                        onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                                    >
                                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Fahari Suite</label>
                                    <select
                                        value={form.suite}
                                        onChange={(e) => setForm((p) => ({ ...p, suite: e.target.value }))}
                                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                                    >
                                        {SUITES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Publish Date</label>
                                    <input
                                        type="date"
                                        value={form.publishedAt}
                                        onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Status</label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                                    >
                                        <option value="published">Published (Live on Website)</option>
                                        <option value="draft">Draft (Portal Only)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Short Summary *</label>
                                <textarea
                                    required
                                    rows={2}
                                    value={form.summary}
                                    onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                                    placeholder="One or two crisp sentences shown on the update card."
                                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', fontFamily: 'inherit' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Full Story</label>
                                <textarea
                                    rows={4}
                                    value={form.body}
                                    onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
                                    placeholder="Full details shown when a visitor clicks Read Update."
                                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', fontFamily: 'inherit' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>Cover Image URL</label>
                                <input
                                    type="text"
                                    value={form.imageUrl}
                                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                                    placeholder="/images/why-fahari/unified-departments.jpg"
                                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}
                                />
                            </div>

                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', color: '#334155', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                                />
                                Highlight as featured update
                            </label>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    style={{ padding: '0.62rem 1.1rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', color: '#334155', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '0.62rem 1.25rem', borderRadius: '10px', border: 'none', background: '#e6511e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    {editingId ? 'Save Changes' : 'Publish Update'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default NewsUpdatesManager
