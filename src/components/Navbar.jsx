import { useState, useEffect } from 'react'
import { Menu, X, ChevronDown, ArrowRight, MessageCircle } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useNav } from '../context/NavContext'

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false)
    const [dropdownState, setDropdownState] = useState({ key: '', name: null })
    const { isMenuOpen, setIsMenuOpen } = useNav()
    const location = useLocation()
    const openDropdown = dropdownState.key === location.key ? dropdownState.name : null

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        if (location.hash) {
            const element = document.getElementById(location.hash.substring(1))
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' })
                }, 100)
            }
        } else {
            window.scrollTo(0, 0)
        }
    }, [location])

    // Close drawer on route change
    useEffect(() => {
        setIsMenuOpen(false)
    }, [location.pathname, location.hash, setIsMenuOpen])

    // Lock body scroll & close on Escape when mobile drawer is open
    useEffect(() => {
        if (!isMenuOpen) return undefined
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const handleKey = (e) => {
            if (e.key === 'Escape') {
                setIsMenuOpen(false)
                setDropdownState({ key: location.key, name: null })
            }
        }
        window.addEventListener('keydown', handleKey)
        return () => {
            document.body.style.overflow = prevOverflow
            window.removeEventListener('keydown', handleKey)
        }
    }, [isMenuOpen, setIsMenuOpen, location.key])

    const handleMenuToggle = () => {
        const next = !isMenuOpen
        setIsMenuOpen(next)
        if (!next) setDropdownState({ key: location.key, name: null })
    }

    const toggleMobileAccordion = (name) => {
        setDropdownState((prev) => ({
            key: location.key,
            name: prev.key === location.key && prev.name === name ? null : name,
        }))
    }

    const closeMenu = () => {
        setIsMenuOpen(false)
        setDropdownState({ key: location.key, name: null })
    }

    return (
        <>
            {/* ── Animated Gradient Brand Topbar ── */}
            <div className={`rss-topbar-wrapper ${isScrolled || isMenuOpen ? 'is-hidden' : ''}`} role="region" aria-label="Fahari brand statement">
                <Link to="/get-quote" className="rss-topbar-ribbon">
                    <span className="rss-topbar-text">
                        Engineered with African pride — <strong>Fahari</strong> delivers live institutional excellence &amp; operational clarity across East Africa.
                    </span>
                    <span className="rss-topbar-cta">14-Day Free Trial →</span>
                </Link>
            </div>

            <div className={`navbar-pill-wrapper ${isScrolled ? 'scrolled' : ''}`}>
                <nav className="navbar-pill">
                    {/* ── Logo ── */}
                    <Link to="/" className="logo" onClick={closeMenu}>
                        <img src="/logo (2).png" alt="Royal Software Solutions" className="navbar-logo-img" style={{ height: '32px' }} />
                        <div className="logo-meta">
                            <span className="logo-text logo-name-full">Royal Software Solutions</span>
                            <span className="logo-text logo-name-short">Royal Software</span>
                            <span className="logo-tagline">The Infrastructure of African Excellence</span>
                        </div>
                    </Link>

                    {/* ── Desktop Nav Links ── */}
                    <div className="nav-pill-links rss-desktop-nav">
                        <Link
                            to="/"
                            className={location.pathname === '/' ? 'active-nav-link' : ''}
                            onClick={closeMenu}
                        >
                            Home
                        </Link>

                        {/* Products dropdown */}
                        <div className="nav-item-dropdown">
                            <Link
                                to="/products-services"
                                className={`dropdown-trigger ${location.pathname.startsWith('/fahari-') || location.pathname === '/products-services' ? 'active-nav-link' : ''}`}
                                onClick={closeMenu}
                            >
                                Products <ChevronDown size={14} />
                            </Link>
                            <div className="dropdown-menu dropdown-menu-products">
                                <div className="dropdown-column">
                                    <span className="dropdown-column-title">Core Suite</span>
                                    <Link to="/fahari-academia" onClick={closeMenu}>
                                        <strong>Fahari Academia</strong>
                                        <span>Schools &amp; Colleges OS</span>
                                    </Link>
                                    <Link to="/fahari-nexus" onClick={closeMenu}>
                                        <strong>Fahari Nexus</strong>
                                        <span>Business Operations ERP</span>
                                    </Link>
                                    <Link to="/fahari-ledger" onClick={closeMenu}>
                                        <strong>Fahari Ledger</strong>
                                        <span>SACCO &amp; Microfinance</span>
                                    </Link>
                                </div>
                                <div className="dropdown-column">
                                    <span className="dropdown-column-title">Sector Suites</span>
                                    <Link to="/get-quote?service=Fahari%20Aid" onClick={closeMenu}>
                                        <strong>Fahari Aid</strong>
                                        <span>NGOs &amp; Grants Management</span>
                                    </Link>
                                    <Link to="/get-quote?service=Fahari%20Gov" onClick={closeMenu}>
                                        <strong>Fahari Gov</strong>
                                        <span>MDAs &amp; Public Sector</span>
                                    </Link>
                                    <Link to="/get-quote?service=Fahari%20Care" onClick={closeMenu}>
                                        <strong>Fahari Care</strong>
                                        <span>Health Institutions OS</span>
                                    </Link>
                                    <div className="dropdown-divider" />
                                    <Link to="/products-services" className="view-all" onClick={closeMenu}>
                                        View Full Ecosystem →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Solutions dropdown */}
                        <div className="nav-item-dropdown">
                            <Link
                                to="/products-services"
                                className={`dropdown-trigger ${location.pathname.startsWith('/fahari-') || location.pathname === '/products-services' ? 'active-nav-link' : ''}`}
                                onClick={closeMenu}
                            >
                                Solutions <ChevronDown size={14} />
                            </Link>
                            <div className="dropdown-menu dropdown-menu-solutions">
                                <div className="dropdown-column">
                                    <span className="dropdown-column-title">By Audience</span>
                                    <Link to="/fahari-academia" onClick={closeMenu}>
                                        <span>For Schools &amp; Colleges — <strong>Fahari Academia</strong></span>
                                    </Link>
                                    <Link to="/fahari-nexus" onClick={closeMenu}>
                                        <span>For Businesses — <strong>Fahari Nexus</strong></span>
                                    </Link>
                                    <Link to="/fahari-ledger" onClick={closeMenu}>
                                        <span>For SACCOs — <strong>Fahari Ledger</strong></span>
                                    </Link>
                                    <Link to="/get-quote?service=Fahari%20Aid" onClick={closeMenu}>
                                        <span>For NGOs — <strong>Fahari Aid</strong></span>
                                    </Link>
                                    <Link to="/get-quote?service=Fahari%20Gov" onClick={closeMenu}>
                                        <span>For MDAs — <strong>Fahari Gov</strong></span>
                                    </Link>
                                    <Link to="/get-quote?service=Fahari%20Care" onClick={closeMenu}>
                                        <span>For Health Institutions — <strong>Fahari Care</strong></span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <Link to="/about" className={location.pathname === '/about' ? 'active-nav-link' : ''} onClick={closeMenu}>
                            About
                        </Link>
                        <Link to="/updates" className={location.pathname === '/updates' ? 'active-nav-link' : ''} onClick={closeMenu}>
                            Updates
                        </Link>
                        <Link to="/#quote" className={location.hash === '#quote' ? 'active-nav-link' : ''} onClick={closeMenu}>
                            Contact
                        </Link>
                    </div>

                    {/* ── Actions bar ── */}
                    <div className="nav-pill-actions">
                        <a
                            href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-pill-whatsapp desktop-only"
                        >
                            WhatsApp Us
                        </a>
                        <Link to="/get-quote" className="btn-pill-primary nav-pill-cta-header">
                            Get a Demo
                        </Link>

                        <button
                            type="button"
                            className="rss-mobile-trigger"
                            onClick={handleMenuToggle}
                            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={isMenuOpen}
                        >
                            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </nav>
            </div>

            {/* ── Viewport-Fixed Dark-Teal Mobile Drawer (outside transformed navbar wrapper) ── */}
            <div
                className={`rss-mobile-backdrop ${isMenuOpen ? 'is-open' : ''}`}
                onClick={closeMenu}
                aria-hidden={!isMenuOpen}
            />

            <aside
                className={`rss-mobile-drawer ${isMenuOpen ? 'is-open' : ''}`}
                aria-label="Mobile navigation"
                aria-hidden={!isMenuOpen}
            >
                <div className="rss-mobile-drawer-head">
                    <Link to="/" className="rss-mobile-brand" onClick={closeMenu}>
                        <img src="/logo (2).png" alt="Royal Software Solutions" />
                        <span>Royal Software</span>
                    </Link>
                    <button
                        type="button"
                        className="rss-mobile-close"
                        onClick={closeMenu}
                        aria-label="Close navigation menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="rss-mobile-nav-list">
                    <Link
                        to="/"
                        className={`rss-mobile-link ${location.pathname === '/' ? 'is-active' : ''}`}
                        onClick={closeMenu}
                    >
                        Home
                    </Link>

                    {/* Products Accordion */}
                    <div className={`rss-mobile-accordion ${openDropdown === 'products' ? 'is-open' : ''}`}>
                        <button
                            type="button"
                            className="rss-mobile-accordion-trigger"
                            onClick={() => toggleMobileAccordion('products')}
                            aria-expanded={openDropdown === 'products'}
                        >
                            <span>Products</span>
                            <ChevronDown size={17} />
                        </button>
                        <div className="rss-mobile-accordion-panel">
                            <span className="rss-mobile-group-label">Core &amp; Sector Suites</span>
                            <Link to="/fahari-academia" onClick={closeMenu}>
                                <strong>Fahari Academia</strong>
                                <span>Schools &amp; Colleges OS</span>
                            </Link>
                            <Link to="/fahari-nexus" onClick={closeMenu}>
                                <strong>Fahari Nexus</strong>
                                <span>Business Operations ERP</span>
                            </Link>
                            <Link to="/fahari-ledger" onClick={closeMenu}>
                                <strong>Fahari Ledger</strong>
                                <span>SACCO &amp; Microfinance</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Aid" onClick={closeMenu}>
                                <strong>Fahari Aid</strong>
                                <span>NGOs &amp; Grants</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Gov" onClick={closeMenu}>
                                <strong>Fahari Gov</strong>
                                <span>MDAs &amp; Public Sector</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Care" onClick={closeMenu}>
                                <strong>Fahari Care</strong>
                                <span>Health Institutions OS</span>
                            </Link>
                            <Link to="/products-services" className="rss-mobile-view-all" onClick={closeMenu}>
                                View Full Ecosystem →
                            </Link>
                        </div>
                    </div>

                    {/* Solutions Accordion */}
                    <div className={`rss-mobile-accordion ${openDropdown === 'solutions' ? 'is-open' : ''}`}>
                        <button
                            type="button"
                            className="rss-mobile-accordion-trigger"
                            onClick={() => toggleMobileAccordion('solutions')}
                            aria-expanded={openDropdown === 'solutions'}
                        >
                            <span>Solutions</span>
                            <ChevronDown size={17} />
                        </button>
                        <div className="rss-mobile-accordion-panel">
                            <span className="rss-mobile-group-label">By Sector</span>
                            <Link to="/fahari-academia" onClick={closeMenu}>
                                <strong>Schools &amp; Colleges</strong>
                                <span>Fahari Academia</span>
                            </Link>
                            <Link to="/fahari-nexus" onClick={closeMenu}>
                                <strong>Businesses &amp; SMEs</strong>
                                <span>Fahari Nexus</span>
                            </Link>
                            <Link to="/fahari-ledger" onClick={closeMenu}>
                                <strong>SACCOs &amp; Finance</strong>
                                <span>Fahari Ledger</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Aid" onClick={closeMenu}>
                                <strong>NGOs &amp; Foundations</strong>
                                <span>Fahari Aid</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Gov" onClick={closeMenu}>
                                <strong>MDAs &amp; Public Sector</strong>
                                <span>Fahari Gov</span>
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Care" onClick={closeMenu}>
                                <strong>Health Institutions</strong>
                                <span>Fahari Care</span>
                            </Link>
                        </div>
                    </div>

                    <Link
                        to="/about"
                        className={`rss-mobile-link ${location.pathname === '/about' ? 'is-active' : ''}`}
                        onClick={closeMenu}
                    >
                        About
                    </Link>

                    <Link
                        to="/updates"
                        className={`rss-mobile-link ${location.pathname === '/updates' ? 'is-active' : ''}`}
                        onClick={closeMenu}
                    >
                        Updates &amp; News
                    </Link>

                    <Link
                        to="/#quote"
                        className={`rss-mobile-link ${location.hash === '#quote' ? 'is-active' : ''}`}
                        onClick={closeMenu}
                    >
                        Contact
                    </Link>
                </nav>

                <div className="rss-mobile-drawer-footer">
                    <Link to="/get-quote" className="rss-btn-primary" style={{ width: '100%' }} onClick={closeMenu}>
                        Get a Free Demo <ArrowRight size={16} />
                    </Link>
                    <a
                        href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rss-btn-whatsapp"
                        style={{ width: '100%' }}
                        onClick={closeMenu}
                    >
                        <MessageCircle size={16} aria-hidden="true" /> WhatsApp Us
                    </a>
                    <span className="rss-mobile-footer-note">14-Day Free Trial · Live in 24 Hours</span>
                </div>
            </aside>
        </>
    )
}

export default Navbar
