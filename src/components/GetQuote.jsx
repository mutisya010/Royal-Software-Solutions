import { useEffect, useState } from 'react'
import {
    AlertCircle,
    ArrowRight,
    BarChart3,
    Building2,
    CheckCircle2,
    Code2,
    GraduationCap,
    HeartHandshake,
    Landmark,
    Loader2,
    MessageCircle,
    Phone,
    Stethoscope,
} from 'lucide-react'
import emailjs from '@emailjs/browser'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'
import './academiaRevamp.css'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const PRODUCTS = [
    {
        id: 'Fahari Academia ERP',
        label: 'Fahari Academia',
        sub: 'Schools, TVETs & Colleges',
        icon: GraduationCap,
        defaultType: 'School',
        demoTopics: [
            'Instant M-Pesa Paybill reconciliation & parent SMS',
            'CBC, KCSE & TVET report card automation',
            'NHIF, NSSF, PAYE payroll & KRA P10 export',
        ],
    },
    {
        id: 'Fahari Nexus',
        label: 'Fahari Nexus',
        sub: 'SMEs & Business ERP',
        icon: BarChart3,
        defaultType: 'Business',
        demoTopics: [
            'Multi-branch stock sync & low-stock alerts',
            'Tiered LPO procurement & 3-way supplier matching',
            'Native KRA eTIMS invoicing & M-Pesa settlement',
        ],
    },
    {
        id: 'Fahari Ledger',
        label: 'Fahari Ledger',
        sub: 'SACCOs & Microfinance',
        icon: Landmark,
        defaultType: 'SACCO',
        demoTopics: [
            'Member savings, shares & double-entry ledger',
            'Guarantor locks & M-Pesa C2B/B2C loan payouts',
            'Automated SASRA liquidity & dividend schedules',
        ],
    },
    {
        id: 'Fahari Aid',
        label: 'Fahari Aid',
        sub: 'NGOs & Foundations',
        icon: HeartHandshake,
        defaultType: 'NGO',
        demoTopics: [
            'Multi-donor grant tracking & cost-center budgets',
            'Field imprest & beneficiary M-Pesa B2C payouts',
            'Donor-ready IFRS financial & audit reports',
        ],
    },
    {
        id: 'Fahari Gov',
        label: 'Fahari Gov',
        sub: 'MDAs & Public Sector',
        icon: Building2,
        defaultType: 'MDA',
        demoTopics: [
            'Own-source revenue & eCitizen/M-Pesa sync',
            'Digital permits, cess & public procurement workflows',
            'PFM Act vote-head ledger & audit export pack',
        ],
    },
    {
        id: 'Fahari Care',
        label: 'Fahari Care',
        sub: 'Health Institutions OS',
        icon: Stethoscope,
        defaultType: 'Hospital',
        demoTopics: [
            'Outpatient triage, EMR & ward billing in one flow',
            'SHA / insurance pre-authorisation & claims tracking',
            'Pharmacy batch stock, expiry alerts & lab routing',
        ],
    },
    {
        id: 'Custom Software Development',
        label: 'Custom Dev',
        sub: 'Bespoke Enterprise Systems',
        icon: Code2,
        defaultType: 'Other',
        demoTopics: [
            'Architecture review & East African API integrations',
            'M-Pesa Daraja, eTIMS & legacy ERP migration',
            'Dedicated Kenya engineering & SLA support',
        ],
    },
]

const NEXT_STEPS = [
    { n: '01', title: 'We review your workflow', desc: 'Within 24 hours, a local consultant prepares around your exact operational challenge.' },
    { n: '02', title: '20-min tailored live demo', desc: 'Online or on-site at your premises — mapped to your real processes, not a generic slide deck.' },
    { n: '03', title: '14-day free trial', desc: 'Explore Fahari hands-on with your own structures, zero payment required upfront.' },
    { n: '04', title: 'Go live in 24 hours', desc: 'We migrate your records, configure M-Pesa, and train your staff on-site.' },
]

const GetQuote = () => {
    const [searchParams] = useSearchParams()
    const prefersReducedMotion = useReducedMotion()

    const [formData, setFormData] = useState({
        fullName: '',
        organization: '',
        institutionType: '',
        phone: '',
        email: '',
        productInterest: 'Fahari Academia ERP',
        operationalChallenge: '',
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitStatus, setSubmitStatus] = useState(null)

    useEffect(() => {
        const serviceParam = searchParams.get('service')
        if (!serviceParam) return
        const q = serviceParam.toLowerCase()
        const match = PRODUCTS.find(
            (p) =>
                p.id.toLowerCase().includes(q) ||
                q.includes(p.label.toLowerCase()) ||
                (q.includes('academic') && p.id.includes('Academia')) ||
                (q.includes('business') && p.id.includes('Nexus'))
        )
        if (match) {
            setFormData((prev) => ({
                ...prev,
                productInterest: match.id,
                institutionType: prev.institutionType || match.defaultType,
            }))
        }
    }, [searchParams])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const selectProduct = (product) => {
        setFormData((prev) => ({
            ...prev,
            productInterest: product.id,
            institutionType: prev.institutionType || product.defaultType,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        setSubmitStatus(null)
        try {
            await emailjs.send(
                import.meta.env.VITE_EMAILJS_SERVICE_ID,
                import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
                {
                    from_name: formData.fullName,
                    from_email: formData.email,
                    phone: formData.phone,
                    organization: formData.organization,
                    institution_type: formData.institutionType,
                    product_interest: formData.productInterest,
                    operational_challenge: formData.operationalChallenge,
                    service: formData.productInterest,
                    project_description: formData.operationalChallenge,
                    industry: formData.institutionType,
                    role: 'N/A',
                },
                import.meta.env.VITE_EMAILJS_PUBLIC_KEY
            )
            setSubmitStatus('success')
            setFormData({
                fullName: '',
                organization: '',
                institutionType: '',
                phone: '',
                email: '',
                productInterest: 'Fahari Academia ERP',
                operationalChallenge: '',
            })
        } catch (error) {
            console.error('EmailJS Error:', error)
            setSubmitStatus('error')
        } finally {
            setIsSubmitting(false)
        }
    }

    const selectedProduct = PRODUCTS.find((p) => p.id === formData.productInterest) || PRODUCTS[0]

    const whatsappText = encodeURIComponent(
        `Hi, I'd like to book a Fahari demo & 14-day free trial for ${selectedProduct.label}${
            formData.organization ? ` (${formData.organization})` : ''
        }.`
    )

    const fadeUp = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, animate: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <div className="fa-page">
            <SEO
                title="Book a Free Demo & 14-Day Free Trial — Fahari | Royal Software Solutions"
                description="Schedule a tailored 20-minute demo of the Fahari operating system and start your 14-day free trial for schools, businesses, SACCOs, NGOs, MDAs, and health institutions."
                path="/get-quote"
            />

            {/* Hero */}
            <section className="gq-hero" aria-labelledby="quote-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="fa-hero-glow" aria-hidden="true" />

                <div className="fa-container">
                    <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                        <span className="rss-eyebrow-dot" aria-hidden="true" />
                        20-Min Tailored Demo · 14-Day Free Trial
                    </Motion.span>

                    <Motion.h1 id="quote-hero-heading" className="gq-hero-title" {...fadeUp(0.1)}>
                        Schedule Your Personalized <span className="fa-accent">Fahari Demo.</span>
                    </Motion.h1>

                    <Motion.p className="gq-hero-sub" {...fadeUp(0.16)}>
                        See how Fahari runs your exact workflows — live M-Pesa reconciliation, compliance, and reporting mapped to your institution, not a generic walkthrough.
                    </Motion.p>
                </div>
            </section>

            {/* Form + Dynamic Sidebar */}
            <section className="gq-main">
                <div className="fa-container">
                    <div className="gq-split">
                        {/* Form Card */}
                        <Motion.div className="gq-form-card" {...fadeUp(0.2)}>
                            <h2 className="gq-form-title">Demo &amp; Trial Request</h2>
                            <p className="gq-form-sub">Takes under 2 minutes. No credit card or commitment required.</p>

                            <form onSubmit={handleSubmit}>
                                <label className="gq-label">
                                    Which Fahari suite are you interested in? <span className="gq-required">*</span>
                                </label>

                                <div className="gq-product-grid" role="radiogroup" aria-label="Select Fahari product">
                                    {PRODUCTS.map((product) => {
                                        const Icon = product.icon
                                        const isSelected = formData.productInterest === product.id
                                        return (
                                            <button
                                                key={product.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                className={`gq-product-card ${isSelected ? 'selected' : ''}`}
                                                onClick={() => selectProduct(product)}
                                            >
                                                <span className="gq-product-icon" aria-hidden="true">
                                                    <Icon size={18} />
                                                </span>
                                                <span>
                                                    <span className="gq-product-name">{product.label}</span>
                                                    <span className="gq-product-sub">{product.sub}</span>
                                                </span>
                                            </button>
                                        )
                                    })}
                                </div>

                                <div className="gq-fields">
                                    <div>
                                        <label htmlFor="gq-fullName" className="gq-label">
                                            Full Name <span className="gq-required">*</span>
                                        </label>
                                        <input
                                            id="gq-fullName"
                                            className="gq-input"
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            required
                                            placeholder="Your full name"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="gq-org" className="gq-label">
                                            Organisation <span className="gq-required">*</span>
                                        </label>
                                        <input
                                            id="gq-org"
                                            className="gq-input"
                                            type="text"
                                            name="organization"
                                            value={formData.organization}
                                            onChange={handleChange}
                                            required
                                            placeholder="School, SACCO, or Company name"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="gq-phone" className="gq-label">
                                            Phone Number <span className="gq-required">*</span>
                                        </label>
                                        <input
                                            id="gq-phone"
                                            className="gq-input"
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            placeholder="+254 7XX XXX XXX"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="gq-email" className="gq-label">
                                            Email Address <span className="gq-required">*</span>
                                        </label>
                                        <input
                                            id="gq-email"
                                            className="gq-input"
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            placeholder="you@institution.co.ke"
                                        />
                                    </div>

                                    <div className="gq-full">
                                        <label htmlFor="gq-type" className="gq-label">
                                            Institution Type <span className="gq-required">*</span>
                                        </label>
                                        <select
                                            id="gq-type"
                                            className="gq-select"
                                            name="institutionType"
                                            value={formData.institutionType}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select institution type</option>
                                            <option value="School">School / TVET / College</option>
                                            <option value="Business">Business / SME / Enterprise</option>
                                            <option value="SACCO">SACCO / Microfinance</option>
                                            <option value="NGO">NGO / Foundation</option>
                                            <option value="MDA">MDA / Public Sector</option>
                                            <option value="Hospital">Health Institution / Clinic</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="gq-full">
                                        <label htmlFor="gq-challenge" className="gq-label">
                                            Biggest Operational Challenge <span className="gq-required">*</span>
                                        </label>
                                        <textarea
                                            id="gq-challenge"
                                            className="gq-textarea"
                                            name="operationalChallenge"
                                            value={formData.operationalChallenge}
                                            onChange={handleChange}
                                            required
                                            placeholder="Tell us what you want to solve first (e.g., M-Pesa fee reconciliation, multi-branch stock, KRA eTIMS, SASRA reporting, or SHA claims)."
                                        />
                                    </div>
                                </div>

                                {submitStatus === 'success' && (
                                    <div className="gq-status gq-status--success" role="status">
                                        <CheckCircle2 size={18} aria-hidden="true" />
                                        <span>Thank you! A Fahari consultant will reach out within 24 hours to schedule your demo &amp; 14-day trial.</span>
                                    </div>
                                )}

                                {submitStatus === 'error' && (
                                    <div className="gq-status gq-status--error" role="alert">
                                        <AlertCircle size={18} aria-hidden="true" />
                                        <span>Something went wrong sending your request. Please WhatsApp us directly at +254 759 437 978.</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="gq-submit-btn"
                                    disabled={isSubmitting || !formData.productInterest}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={18} className="gq-spin" aria-hidden="true" /> Sending Request...
                                        </>
                                    ) : (
                                        <>
                                            Request Free Demo &amp; 14-Day Trial <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>

                                <div className="gq-friction">
                                    <span>
                                        <CheckCircle2 size={13} aria-hidden="true" /> 14-Day Free Trial
                                    </span>
                                    <span>
                                        <CheckCircle2 size={13} aria-hidden="true" /> No Credit Card
                                    </span>
                                    <span>
                                        <CheckCircle2 size={13} aria-hidden="true" /> Response Within 24 hrs
                                    </span>
                                </div>
                            </form>
                        </Motion.div>

                        {/* Context-Aware Sticky Sidebar */}
                        <Motion.aside className="gq-sidebar" {...fadeUp(0.26)}>
                            {/* Dynamic Preview of What We'll Cover */}
                            <div className="gq-side-card">
                                <span className="gq-side-kicker">Tailored Demo Agenda</span>
                                <AnimatePresence mode="wait">
                                    <Motion.div
                                        key={selectedProduct.id}
                                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                                        transition={{ duration: 0.22, ease: EASE_ENTERPRISE }}
                                    >
                                        <h3 className="gq-side-heading">
                                            What we&apos;ll walk through in {selectedProduct.label}
                                        </h3>
                                        <ul className="fa-mod-features" style={{ margin: 0 }}>
                                            {selectedProduct.demoTopics.map((topic) => (
                                                <li key={topic}>
                                                    <CheckCircle2 size={15} aria-hidden="true" />
                                                    <span>{topic}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </Motion.div>
                                </AnimatePresence>
                            </div>

                            {/* What Happens Next Timeline */}
                            <div className="gq-side-card">
                                <span className="gq-side-kicker">What Happens Next</span>
                                <div className="gq-timeline">
                                    {NEXT_STEPS.map((step) => (
                                        <div key={step.n} className="gq-tl-row">
                                            <span className="gq-tl-badge" aria-hidden="true">
                                                {step.n}
                                            </span>
                                            <div>
                                                <span className="gq-tl-title">{step.title}</span>
                                                <span className="gq-tl-desc">{step.desc}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Smart Pre-Filled WhatsApp & Direct Phone */}
                            <div className="gq-wa-box">
                                <div>
                                    <strong>Prefer instant chat?</strong>
                                    <span>Jump straight to our Nairobi team on WhatsApp or call +254 759 437 978.</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                                    <a
                                        href={`https://wa.me/254759437978?text=${whatsappText}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rss-btn-whatsapp"
                                        style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
                                    >
                                        <MessageCircle size={15} aria-hidden="true" /> WhatsApp
                                    </a>
                                    <a
                                        href="tel:+254759437978"
                                        className="rss-btn-secondary"
                                        style={{ padding: '0.55rem 0.9rem', fontSize: '0.82rem' }}
                                        aria-label="Call +254 759 437 978"
                                    >
                                        <Phone size={15} aria-hidden="true" />
                                    </a>
                                </div>
                            </div>
                        </Motion.aside>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default GetQuote
