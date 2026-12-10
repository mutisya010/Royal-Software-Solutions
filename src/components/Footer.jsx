import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react'
import { Link } from 'react-router-dom'

const READY_SUITES = [
    { name: 'Fahari Academia', path: '/fahari-academia', desc: 'Schools & Colleges' },
    { name: 'Fahari Nexus', path: '/fahari-nexus', desc: 'Business ERP' },
    { name: 'Fahari Ledger', path: '/fahari-ledger', desc: 'SACCOs & Finance' },
    { name: 'Fahari Aid', path: '/get-quote?service=Fahari%20Aid', desc: 'NGOs & Grants' },
    { name: 'Fahari Gov', path: '/get-quote?service=Fahari%20Gov', desc: 'MDAs & Public Sector' },
    { name: 'Fahari Care', path: '/get-quote?service=Fahari%20Care', desc: 'Health Institutions' },
]

const SOCIALS = [
    { label: 'Facebook', href: 'https://facebook.com/royalsoftwaresolutions' },
    { label: 'Twitter', href: 'https://x.com/royalsoftwareke' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/royal-software-solutions' },
    { label: 'Instagram', href: 'https://instagram.com/royal_softwares_ke' },
    { label: 'WhatsApp', href: 'https://wa.me/254759437978' },
]

const TRUST_ITEMS = [
    'Founded in Nakuru, Kenya',
    'Serving 5 East African Countries',
    'M-Pesa & KRA eTIMS Native',
    '14-Day Free Trial',
    'Live in 24 Hours',
]

const SocialIcon = ({ label }) => {
    if (label === 'Facebook') return <Facebook size={16} />
    if (label === 'Twitter') return <Twitter size={16} />
    if (label === 'LinkedIn') return <Linkedin size={16} />
    if (label === 'Instagram') return <Instagram size={16} />
    return (
        <svg viewBox="0 0 448 512" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.2-8.5-44.2-27.1-16.4-14.6-27.4-32.7-30.6-38.1-3.2-5.5-.3-8.4 2.4-11.1 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.5-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.7 23.5 9.2 31.6 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.5 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
        </svg>
    )
}

const Footer = () => {
    return (
        <footer className="rss-footer">
            <div className="rss-footer-container">
                <div className="rss-footer-grid">
                    {/* Brand Column */}
                    <div className="rss-footer-brand">
                        <Link to="/" className="rss-footer-logo">
                            <img src="/logo (2).png" alt="Royal Software Solutions" />
                            <div>
                                <span className="rss-footer-logo-name">Royal Software Solutions</span>
                                <span className="rss-footer-logo-tag">The Infrastructure of African Excellence</span>
                            </div>
                        </Link>
                        <p className="rss-footer-desc">
                            The institutional operating system built in East Africa — powering schools, SMEs, SACCOs, NGOs, MDAs, and health facilities with clarity.
                        </p>
                        <div className="rss-footer-socials">
                            {SOCIALS.map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.label}
                                    className="rss-footer-soc"
                                >
                                    <SocialIcon label={s.label} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Company Links */}
                    <div>
                        <h3 className="rss-footer-hdr">Company</h3>
                        <ul className="rss-footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/products-services">Fahari Ecosystem</Link></li>
                            <li><Link to="/updates">Updates &amp; News</Link></li>
                            <li><Link to="/get-quote">Book a Free Demo</Link></li>
                            <li><Link to="/support">Support</Link></li>
                            <li><Link to="/login">Client Portal</Link></li>
                            <li><Link to="/admin/login" className="rss-footer-staff">Staff Terminal</Link></li>
                        </ul>
                    </div>

                    {/* All 6 Ready Fahari Suites */}
                    <div>
                        <h3 className="rss-footer-hdr">Fahari Suites</h3>
                        <div className="rss-footer-suites">
                            {READY_SUITES.map((suite) => (
                                <Link key={suite.name} to={suite.path} className="rss-footer-suite-card">
                                    <div>
                                        <span className="rss-footer-suite-name">{suite.name}</span>
                                        <span className="rss-footer-suite-sub">{suite.desc}</span>
                                    </div>
                                    <ArrowUpRight size={14} aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Direct Contact */}
                    <div>
                        <h3 className="rss-footer-hdr">Contact Us</h3>
                        <div className="rss-footer-contacts">
                            <a href="mailto:info@royalsoftwares.co.ke" className="rss-footer-contact-row">
                                <span className="rss-footer-contact-ic"><Mail size={14} /></span>
                                <span>info@royalsoftwares.co.ke</span>
                            </a>
                            <a href="tel:+254759437978" className="rss-footer-contact-row">
                                <span className="rss-footer-contact-ic"><Phone size={14} /></span>
                                <span>+254 759 437 978</span>
                            </a>
                            <div className="rss-footer-contact-row">
                                <span className="rss-footer-contact-ic"><MapPin size={14} /></span>
                                <span>Nakuru, Kenya · Serving East Africa</span>
                            </div>
                        </div>

                        <a
                            href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rss-btn-whatsapp"
                            style={{ marginTop: '1.15rem', padding: '0.62rem 1.15rem', fontSize: '0.82rem' }}
                        >
                            <SocialIcon label="WhatsApp" />
                            <span>Chat on WhatsApp</span>
                        </a>
                    </div>
                </div>

                {/* Trust Strip */}
                <div className="rss-footer-trust">
                    {TRUST_ITEMS.map((item) => (
                        <span key={item} className="rss-footer-trust-item">
                            <span className="rss-footer-trust-dot" aria-hidden="true" />
                            <span>{item}</span>
                        </span>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="rss-footer-bottom">
                    <span>© {new Date().getFullYear()} Royal Software Solutions Ltd. All rights reserved.</span>
                    <div className="rss-footer-legal">
                        <Link to="/about">About</Link>
                        <Link to="/support">Support</Link>
                        <Link to="/get-quote">14-Day Free Trial</Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
