import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    ArrowLeft,
    Check,
    ChevronsUpDown,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    PanelLeftClose,
    Search,
    Settings,
    User,
} from 'lucide-react'
import { canAccessNavItem } from './navigationConfig'

const PortalSidebar = ({
    modules,
    activeModule,
    activeView,
    isOpen,
    onClose,
    company,
    user,
    canOpenSettings,
    onLogout,
}) => {
    const [switcherOpen, setSwitcherOpen] = useState(false)
    const [moduleQuery, setModuleQuery] = useState('')
    const switcherRef = useRef(null)
    const searchInputRef = useRef(null)
    const navigate = useNavigate()

    const ActiveIcon = activeModule?.icon || LayoutDashboard
    const currentView = activeView || 'dashboard'

    // Close switcher on outside click or Escape
    useEffect(() => {
        if (!switcherOpen) return undefined
        const handleClickOutside = (e) => {
            if (switcherRef.current && !switcherRef.current.contains(e.target)) {
                setSwitcherOpen(false)
            }
        }
        const handleEsc = (e) => {
            if (e.key === 'Escape') setSwitcherOpen(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        window.addEventListener('keydown', handleEsc)
        setTimeout(() => searchInputRef.current?.focus(), 30)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            window.removeEventListener('keydown', handleEsc)
        }
    }, [switcherOpen])

    // Filter modules inside switcher popover
    const visibleSwitchModules = modules.filter((m) =>
        !moduleQuery.trim()
            ? true
            : m.label.toLowerCase().includes(moduleQuery.trim().toLowerCase())
    )

    // Filter active module's subview groups by user permissions
    const permittedGroups = (activeModule?.groups || [])
        .map((grp) => ({
            ...grp,
            items: grp.items.filter((item) => canAccessNavItem(item, user)),
        }))
        .filter((grp) => grp.items.length > 0)

    const hasSubmenu = Boolean(activeModule?.hasSubmenu && permittedGroups.length > 0)

    const handleSelectModule = (mod) => {
        setSwitcherOpen(false)
        setModuleQuery('')
        navigate(mod.path)
        if (window.innerWidth <= 1024) onClose()
    }

    const handleNavItemClick = () => {
        if (window.innerWidth <= 1024) onClose()
    }

    return (
        <aside
            className={`psb-sidebar ${isOpen ? '' : 'is-collapsed'}`}
            aria-label="Admin Portal Navigation"
        >
            {/* 1. Brand Strip */}
            <div className="psb-brand-row">
                <Link to="/portal/admin/dashboard" className="psb-brand-link" onClick={handleNavItemClick}>
                    <img
                        src={company?.logo || '/logo (2).png'}
                        alt={company?.name || 'Royal Software Solutions'}
                        className="psb-brand-logo"
                        onError={(e) => {
                            e.currentTarget.src = '/logo (2).png'
                        }}
                    />
                    <div className="psb-brand-meta">
                        <span className="psb-brand-name">{company?.name || 'Royal Software'}</span>
                        <span className="psb-brand-env">Admin Workspace</span>
                    </div>
                </Link>

                <button
                    type="button"
                    className="psb-close-btn"
                    onClick={onClose}
                    title="Collapse sidebar"
                    aria-label="Collapse sidebar"
                >
                    <PanelLeftClose size={16} />
                </button>
            </div>

            {/* 2. Top Module Switcher (Stripe / Supabase style) */}
            <div className="psb-switcher-wrap" ref={switcherRef}>
                <button
                    type="button"
                    className={`psb-switcher-trigger ${switcherOpen ? 'is-open' : ''}`}
                    onClick={() => setSwitcherOpen((prev) => !prev)}
                    aria-expanded={switcherOpen}
                    aria-haspopup="listbox"
                >
                    <div className="psb-switcher-left">
                        <span className="psb-switcher-icon" aria-hidden="true">
                            <ActiveIcon size={17} />
                        </span>
                        <div className="psb-switcher-text">
                            <span className="psb-switcher-kicker">Active Module</span>
                            <span className="psb-switcher-label">{activeModule?.label || 'Dashboard'}</span>
                        </div>
                    </div>
                    <ChevronsUpDown size={15} className="psb-switcher-chev" aria-hidden="true" />
                </button>

                {switcherOpen && (
                    <div className="psb-switcher-popover" role="listbox" aria-label="Switch module">
                        <div className="psb-popover-search">
                            <Search size={14} aria-hidden="true" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Switch module..."
                                value={moduleQuery}
                                onChange={(e) => setModuleQuery(e.target.value)}
                            />
                        </div>

                        <div className="psb-popover-list">
                            {visibleSwitchModules.map((mod) => {
                                const ModIcon = mod.icon
                                const isActive = mod.id === activeModule?.id
                                return (
                                    <button
                                        key={mod.id}
                                        type="button"
                                        role="option"
                                        aria-selected={isActive}
                                        className={`psb-popover-item ${isActive ? 'is-active' : ''}`}
                                        onClick={() => handleSelectModule(mod)}
                                    >
                                        <span className="psb-popover-item-left">
                                            <span className="psb-popover-item-icon" aria-hidden="true">
                                                <ModIcon size={14} />
                                            </span>
                                            <span>{mod.label}</span>
                                        </span>
                                        {isActive && <Check size={14} className="psb-popover-check" aria-hidden="true" />}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Focused Contextual Navigation */}
            <nav className="psb-nav-scroll" aria-label={`${activeModule?.label || 'Workspace'} views`}>
                {activeModule?.id !== 'dashboard' && (
                    <Link to="/portal/admin/dashboard" className="psb-back-home" onClick={handleNavItemClick}>
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>Back to Dashboard</span>
                    </Link>
                )}

                {hasSubmenu ? (
                    permittedGroups.map((group, gIdx) => (
                        <div key={group.title || gIdx} className="psb-group">
                            <span className="psb-group-title">{group.title || 'Menu'}</span>
                            {group.items.map((item) => {
                                const ItemIcon = item.icon
                                const isActive = currentView === item.view
                                return (
                                    <Link
                                        key={item.view}
                                        to={`${activeModule.path}?view=${item.view}`}
                                        className={`psb-nav-item ${isActive ? 'is-active' : ''}`}
                                        onClick={handleNavItemClick}
                                    >
                                        <span className="psb-nav-item-icon" aria-hidden="true">
                                            <ItemIcon size={16} />
                                        </span>
                                        <span className="psb-nav-item-label">{item.label}</span>
                                        {item.badge && <span className="psb-nav-badge">{item.badge}</span>}
                                    </Link>
                                )
                            })}
                        </div>
                    ))
                ) : (
                    /* Standalone views (Dashboard / Updates & News): show quick module directory */
                    <div className="psb-group">
                        <span className="psb-group-title">Workspace Modules</span>
                        {modules.map((mod) => {
                            const ModIcon = mod.icon
                            const isActive = mod.id === activeModule?.id
                            return (
                                <Link
                                    key={mod.id}
                                    to={mod.path}
                                    className={`psb-nav-item ${isActive ? 'is-active' : ''}`}
                                    onClick={handleNavItemClick}
                                >
                                    <span className="psb-nav-item-icon" aria-hidden="true">
                                        <ModIcon size={16} />
                                    </span>
                                    <span className="psb-nav-item-label">{mod.label}</span>
                                </Link>
                            )
                        })}
                    </div>
                )}
            </nav>

            {/* 4. Compact Bottom Utility Dock */}
            <div className="psb-footer">
                <div className="psb-footer-links">
                    {canOpenSettings && (
                        <Link to="/portal/admin/settings" className="psb-footer-btn" onClick={handleNavItemClick}>
                            <Settings size={14} aria-hidden="true" />
                            <span>Settings</span>
                        </Link>
                    )}
                    <Link to="/portal/admin/profile" className="psb-footer-btn" onClick={handleNavItemClick}>
                        <User size={14} aria-hidden="true" />
                        <span>Profile</span>
                    </Link>
                </div>
                <div className="psb-footer-links">
                    <Link to="/" className="psb-footer-btn" target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>Live Site</span>
                    </Link>
                    <button
                        type="button"
                        className="psb-footer-btn psb-footer-btn--danger"
                        onClick={onLogout}
                    >
                        <LogOut size={14} aria-hidden="true" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default PortalSidebar
