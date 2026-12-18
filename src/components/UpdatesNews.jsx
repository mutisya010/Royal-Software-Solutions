import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Calendar, Instagram, Newspaper, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import {
    fetchInstagramPostsRemote,
    fetchNewsUpdatesRemote,
    getInstagramEmbedUrl,
    getInstagramPosts,
    getNewsUpdates,
    NEWS_SYNC_EVENT,
} from '../services/newsStore'
import SEO from './SEO'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const CATEGORIES = ['All', 'Product Release', 'Milestone', 'Company News', 'Deployment']

const formatDate = (isoDate) => {
    if (!isoDate) return ''
    try {
        return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
    } catch {
        return isoDate
    }
}

const UpdatesNews = ({ standalone = false }) => {
    const [updates, setUpdates] = useState(() =>
        getNewsUpdates().filter((item) => item.status === 'published')
    )
    const [igPosts, setIgPosts] = useState(() => getInstagramPosts())
    const [activeCategory, setActiveCategory] = useState('All')
    const [selectedArticle, setSelectedArticle] = useState(null)
    const prefersReducedMotion = useReducedMotion()

    useEffect(() => {
        let active = true
        fetchNewsUpdatesRemote().then((list) => {
            if (active) setUpdates(list.filter((item) => item.status === 'published'))
        })
        fetchInstagramPostsRemote().then((list) => {
            if (active) setIgPosts(list)
        })

        const refresh = () => {
            setUpdates(getNewsUpdates().filter((item) => item.status === 'published'))
            setIgPosts(getInstagramPosts())
        }
        window.addEventListener(NEWS_SYNC_EVENT, refresh)
        window.addEventListener('storage', refresh)
        return () => {
            active = false
            window.removeEventListener(NEWS_SYNC_EVENT, refresh)
            window.removeEventListener('storage', refresh)
        }
    }, [])

    useEffect(() => {
        if (!selectedArticle) return undefined
        const handleEsc = (e) => {
            if (e.key === 'Escape') setSelectedArticle(null)
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [selectedArticle])

    const filteredUpdates =
        activeCategory === 'All'
            ? updates
            : updates.filter((item) => item.category === activeCategory)

    const displayedUpdates = standalone ? filteredUpdates : filteredUpdates.slice(0, 3)

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.12 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section
            id="updates"
            className={`rss-news-section ${standalone ? 'is-standalone' : ''}`}
            aria-labelledby="updates-news-heading"
        >
            {standalone && (
                <SEO
                    title="Updates, News & Social — Royal Software Solutions"
                    description="Product releases, East African institutional deployments, company news, and Instagram highlights from Royal Software Solutions and the Fahari Ecosystem."
                    path="/updates"
                />
            )}

            <div className="rss-news-glow" aria-hidden="true" />

            <div className="rss-news-container">
                {/* ── Updates & News Header ── */}
                <Motion.div className="rss-news-header" {...revealProps(0)}>
                    <div>
                        <span className="rss-section-kicker">Updates &amp; Newsroom</span>
                        {standalone ? (
                            <h1 id="updates-news-heading" className="rss-news-title rss-news-title--lg">
                                Latest from <span className="rss-about-hero-accent">Royal Software &amp; Fahari.</span>
                            </h1>
                        ) : (
                            <h2 id="updates-news-heading" className="rss-news-title">
                                Updates, Releases &amp; Field News
                            </h2>
                        )}
                        <p className="rss-news-subtitle">
                            Product releases, East African deployments, and milestones published directly from our internal operations portal.
                        </p>
                    </div>

                    {!standalone && (
                        <Link to="/updates" className="rss-link-inline">
                            View All Updates <ArrowUpRight size={16} />
                        </Link>
                    )}
                </Motion.div>

                {/* Category Filter Pills (on standalone page) */}
                {standalone && (
                    <div className="rss-filter-bar" role="tablist" aria-label="Filter updates by category">
                        {CATEGORIES.map((cat) => {
                            const isActive = cat === activeCategory
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`rss-filter-pill ${isActive ? 'is-active' : ''}`}
                                    onClick={() => setActiveCategory(cat)}
                                >
                                    {isActive && (
                                        <Motion.span
                                            layoutId={prefersReducedMotion ? undefined : 'rss-news-cat-pill'}
                                            className="rss-filter-pill-bg"
                                            transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                        />
                                    )}
                                    <span>{cat}</span>
                                </button>
                            )
                        })}
                    </div>
                )}

                {/* Updates Grid */}
                {displayedUpdates.length === 0 ? (
                    <div className="rss-news-empty">
                        <Newspaper size={28} aria-hidden="true" />
                        <p>No published updates in this category yet.</p>
                    </div>
                ) : (
                    <div className="rss-news-grid">
                        {displayedUpdates.map((item, idx) => (
                            <Motion.article
                                key={item.id}
                                className={`rss-news-card ${item.featured ? 'is-featured' : ''}`}
                                {...revealProps(0.05 + idx * 0.06)}
                            >
                                <div className="rss-news-media">
                                    <img
                                        src={item.imageUrl || '/images/why-fahari/unified-departments.jpg'}
                                        alt={item.title}
                                        loading="lazy"
                                    />
                                    <div className="rss-news-media-vignette" aria-hidden="true" />
                                    <span className="rss-news-cat-badge">{item.category}</span>
                                </div>

                                <div className="rss-news-body">
                                    <div className="rss-news-meta">
                                        <span className="rss-product-tag">{item.suite}</span>
                                        <span className="rss-news-date">
                                            <Calendar size={12} aria-hidden="true" />
                                            {formatDate(item.publishedAt)}
                                        </span>
                                    </div>

                                    <h3>{item.title}</h3>
                                    <p>{item.summary}</p>

                                    <button
                                        type="button"
                                        className="rss-news-read-btn"
                                        onClick={() => setSelectedArticle(item)}
                                    >
                                        <span>Read Update</span>
                                        <ArrowRight size={15} aria-hidden="true" />
                                    </button>
                                </div>
                            </Motion.article>
                        ))}
                    </div>
                )}

                {/* ── Instagram Placeholder Showcase (@royal_softwares_ke) ── */}
                <Motion.div className="rss-ig-block" {...revealProps(0.14)}>
                    <div className="rss-ig-header">
                        <div className="rss-ig-brand">
                            <span className="rss-ig-icon-badge" aria-hidden="true">
                                <Instagram size={20} />
                            </span>
                            <div>
                                <div className="rss-ig-handle-row">
                                    <span className="rss-ig-handle">@royal_softwares_ke</span>
                                    <span className="rss-ig-pill">Instagram Feed</span>
                                </div>
                                <p className="rss-ig-sub">
                                    Behind the scenes — campus launches, product drops, and East African engineering moments.
                                </p>
                            </div>
                        </div>

                        <a
                            href="https://instagram.com/royal_softwares_ke"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rss-btn-secondary"
                            style={{ padding: '0.68rem 1.25rem', fontSize: '0.86rem' }}
                        >
                            Follow on Instagram <ArrowUpRight size={15} />
                        </a>
                    </div>

                    <div className="rss-ig-grid">
                        {igPosts.slice(0, 4).map((post) => {
                            const embedUrl = getInstagramEmbedUrl(post.postUrl)
                            if (embedUrl) {
                                return (
                                    <div
                                        key={post.id}
                                        className="rss-ig-card"
                                        style={{ padding: 0, overflow: 'hidden', background: '#ffffff', minHeight: 380 }}
                                    >
                                        <iframe
                                            src={embedUrl}
                                            title={post.tag || 'Royal Software Solutions Instagram Post'}
                                            loading="lazy"
                                            style={{ width: '100%', height: '100%', minHeight: 380, border: 'none' }}
                                            allowTransparency="true"
                                        />
                                    </div>
                                )
                            }
                            return (
                                <a
                                    key={post.id}
                                    href={post.postUrl || 'https://instagram.com/royal_softwares_ke'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rss-ig-card"
                                    aria-label={`View Instagram post: ${post.tag}`}
                                >
                                    <img
                                        src={post.imageUrl || '/images/why-fahari/live-24-hours.jpg'}
                                        alt={post.caption}
                                        loading="lazy"
                                        className="rss-ig-img"
                                    />
                                    <div className="rss-ig-overlay">
                                        <div className="rss-ig-card-top">
                                            <span className="rss-ig-tag">{post.tag}</span>
                                            <Instagram size={16} aria-hidden="true" />
                                        </div>
                                        <div className="rss-ig-card-bottom">
                                            <p className="rss-ig-caption">{post.caption}</p>
                                            <span className="rss-ig-date">{post.date}</span>
                                        </div>
                                    </div>
                                </a>
                            )
                        })}
                    </div>
                </Motion.div>
            </div>

            {/* ── Article Reader Modal ── */}
            <AnimatePresence>
                {selectedArticle && (
                    <Motion.div
                        className="rss-news-modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setSelectedArticle(null)}
                    >
                        <Motion.article
                            className="rss-news-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="rss-modal-title"
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
                            transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                className="rss-news-modal-close"
                                onClick={() => setSelectedArticle(null)}
                                aria-label="Close update"
                            >
                                <X size={18} />
                            </button>

                            <div className="rss-news-modal-media">
                                <img src={selectedArticle.imageUrl} alt={selectedArticle.title} />
                            </div>

                            <div className="rss-news-modal-body">
                                <div className="rss-news-meta">
                                    <span className="rss-product-tag">{selectedArticle.suite}</span>
                                    <span className="rss-news-date">
                                        <Calendar size={13} aria-hidden="true" />
                                        {formatDate(selectedArticle.publishedAt)} · {selectedArticle.author}
                                    </span>
                                </div>

                                <h2 id="rss-modal-title">{selectedArticle.title}</h2>
                                <p className="rss-news-modal-summary">{selectedArticle.summary}</p>
                                <p className="rss-news-modal-text">{selectedArticle.body}</p>

                                <div className="rss-news-modal-actions">
                                    <Link to="/get-quote" className="rss-btn-primary" onClick={() => setSelectedArticle(null)}>
                                        Book a Demo <ArrowRight size={16} />
                                    </Link>
                                    <button
                                        type="button"
                                        className="rss-btn-secondary"
                                        onClick={() => setSelectedArticle(null)}
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </Motion.article>
                    </Motion.div>
                )}
            </AnimatePresence>
        </section>
    )
}

export default UpdatesNews
