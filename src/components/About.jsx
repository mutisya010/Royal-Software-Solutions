import { Eye, Target, Shield, Lightbulb, Sprout, Scale, Heart, ArrowRight, MessageCircle, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const ABOUT_ORIGIN_STATS = [
    { value: 'Nakuru, Kenya', label: 'East African Origin' },
    { value: '6 Sectors', label: 'Production-Ready Suites' },
    { value: '24 Hours', label: 'Average Go-Live' },
    { value: '100%', label: 'Africa-Native Compliance' },
]

const STORY_CHAPTERS = [
    {
        num: '01',
        kicker: 'The Reality We Witnessed',
        title: 'Ambition was never missing in East Africa — infrastructure was.',
        body: 'Royal Software Solutions began in Nakuru, Kenya after watching brilliant principals, SACCO boards, and business owners spend their best hours wrestling with paper fee ledgers, manual loan books, and scattered WhatsApp approvals.',
    },
    {
        num: '02',
        kicker: 'The Conviction',
        title: 'We did not see a technology gap. We saw an infrastructure gap.',
        body: 'Instead of taking Western software and bolting M-Pesa on as an afterthought, we chose to build from the inside out — starting with Daraja, CBC, SASRA, SHA, KRA eTIMS, and real East African institutional workflows.',
    },
    {
        num: '03',
        kicker: 'Why We Named It Fahari',
        title: 'One unified operating system built for pride, excellence, and clarity.',
        body: 'Every school, cooperative, enterprise, NGO, MDA, and health facility deserves systems that work cleanly on day one — live in 24 hours, backed by local people who pick up the phone and show up on site.',
    },
]

const GAP_COMPARISONS = [
    { before: 'Paper fee ledgers', after: 'Instant M-Pesa sync' },
    { before: 'Manual SACCO books', after: 'Automated SASRA core' },
    { before: 'WhatsApp LPO threads', after: 'Tiered ERP approvals' },
    { before: '3 calls to check margin', after: 'Real-time clarity' },
]

const CORE_VALUES = [
    {
        num: '01',
        title: 'Integrity',
        icon: Shield,
        desc: 'We uphold honesty, transparency, and ethical engineering in every ledger, contract, and solution we deliver.',
        featured: false,
    },
    {
        num: '02',
        title: 'Innovation',
        icon: Lightbulb,
        desc: 'Research-driven product design and local problem-solving guide every module we ship across East Africa.',
        featured: false,
    },
    {
        num: '03',
        title: 'Sustainability',
        icon: Sprout,
        desc: 'We architect resilient infrastructure designed to scale cleanly and create durable institutional impact for decades.',
        featured: false,
    },
    {
        num: '04',
        title: 'Equity',
        icon: Scale,
        desc: 'We believe a primary school in Nakuru deserves the same world-class operational clarity as a flagship enterprise in Nairobi or Lagos.',
        featured: true,
    },
    {
        num: '05',
        title: 'Faith and Purpose',
        icon: Heart,
        desc: 'Our work is grounded in enduring values that honor purpose, stewardship, community service, and faith.',
        featured: true,
    },
]

const About = () => {
    const prefersReducedMotion = useReducedMotion()

    const fadeUp = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, animate: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.44, delay, ease: EASE_ENTERPRISE },
              }

    const revealOnScroll = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.16 },
                  transition: { duration: 0.44, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <div id="about" className="about-page">
            <SEO 
                title="Who We Are — Royal Software Solutions | Built for Africa" 
                description="Royal Software Solutions is an East African technology company building scalable, institution-grade software for schools, businesses, SACCOs, and NGOs across Kenya and East Africa."
                path="/about"
            />

            {/* 1. Page Hero (Option A — Split Hero with Fahari Brand & Proof Card) */}
            <section className="rss-about-hero" aria-labelledby="about-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="rss-about-hero-glow" aria-hidden="true" />

                <div className="rss-about-hero-split">
                    <div className="rss-about-hero-copy">
                        <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                            <span className="rss-eyebrow-dot" aria-hidden="true" />
                            Founded in Nakuru, Kenya · Built for Africa
                        </Motion.span>

                        <Motion.h1 id="about-hero-heading" className="rss-about-hero-title" {...fadeUp(0.1)}>
                            We are building the infrastructure of{' '}
                            <span className="rss-about-hero-accent">African excellence.</span>
                        </Motion.h1>

                        <Motion.p className="rss-about-hero-sub" {...fadeUp(0.16)}>
                            Not a software company in the traditional sense. Not a startup looking for its next pivot. A technology institution with a specific conviction: that every African school, business, cooperative, and organisation deserves to operate at its full potential.
                        </Motion.p>

                        <Motion.div className="rss-about-hero-actions" {...fadeUp(0.22)}>
                            <Link to="/products-services" className="rss-btn-primary">
                                Explore the Fahari Suite <ArrowRight size={17} />
                            </Link>
                            <a
                                href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Royal%20Software%20Solutions%20and%20Fahari."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rss-btn-secondary"
                            >
                                <MessageCircle size={16} aria-hidden="true" /> Talk to Our Team
                            </a>
                        </Motion.div>
                    </div>

                    <Motion.aside
                        className="rss-about-brand-card"
                        aria-label="Meaning of Fahari and institutional proof"
                        {...fadeUp(0.24)}
                    >
                        <div className="rss-about-card-top">
                            <span className="rss-about-word-kicker">FAHARI · SWAHILI</span>
                            <span className="rss-live-tag">
                                <span className="rss-live-tag-dot" aria-hidden="true" />
                                East Africa Native
                            </span>
                        </div>

                        <div className="rss-about-etymology">
                            <div className="rss-about-word-row">
                                <span className="rss-about-word">Fahari</span>
                                <span className="rss-about-phonetic">/fa-ha-ri/</span>
                            </div>
                            <p className="rss-about-meaning">Pride · Excellence · Dignity</p>
                            <p className="rss-about-ethos">
                                Every product we build carries that name because every institution we serve deserves to operate with clarity and pride.
                            </p>
                        </div>

                        <div className="rss-about-metrics-grid">
                            {ABOUT_ORIGIN_STATS.map((stat) => (
                                <div key={stat.label} className="rss-about-metric-tile">
                                    <span className="rss-about-origin-val">{stat.value}</span>
                                    <span className="rss-about-origin-label">{stat.label}</span>
                                </div>
                            ))}
                        </div>
                    </Motion.aside>
                </div>
            </section>

            {/* 2. Our Story (Option A — 3-Chapter Narrative + Gap Closer) */}
            <section className="rss-story-section" aria-labelledby="our-story-heading">
                <div className="rss-story-glow" aria-hidden="true" />

                <div className="rss-story-container">
                    <Motion.div className="rss-story-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Our Story</span>
                        <h2 id="our-story-heading" className="rss-story-title">
                            Built from the inside out — for institutions that carry Africa forward.
                        </h2>
                    </Motion.div>

                    <div className="rss-story-grid">
                        {/* Left Column: Authentic Visual + The Infrastructure Gap We Closed */}
                        <Motion.div className="rss-story-visual-col" {...revealOnScroll(0.06)}>
                            <div className="rss-story-photo-card">
                                <img
                                    src="/images/why-fahari/unified-departments.jpg"
                                    alt="East African institutional leaders collaborating around unified Fahari operational dashboards"
                                    loading="lazy"
                                    className="rss-story-photo"
                                />
                                <div className="rss-story-photo-vignette" aria-hidden="true" />
                                <span className="rss-story-origin-pill">
                                    <MapPin size={14} aria-hidden="true" />
                                    <span>Founded in Nakuru, Kenya</span>
                                </span>
                            </div>

                            <div className="rss-gap-card" aria-label="Before and with Fahari comparison">
                                <div className="rss-gap-card-head">
                                    <span className="rss-gap-kicker">The Infrastructure Gap We Closed</span>
                                    <span className="rss-gap-sub">Before → With Fahari</span>
                                </div>
                                <div className="rss-gap-rows">
                                    {GAP_COMPARISONS.map((row) => (
                                        <div key={row.before} className="rss-gap-row">
                                            <span className="rss-gap-before">{row.before}</span>
                                            <ArrowRight size={14} className="rss-gap-arrow" aria-hidden="true" />
                                            <span className="rss-gap-after">{row.after}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Motion.div>

                        {/* Right Column: 3 Numbered Chapters + Fahari Pull-Quote */}
                        <div className="rss-story-chapters-col">
                            <div className="rss-story-chapters">
                                {STORY_CHAPTERS.map((chapter, idx) => (
                                    <Motion.article
                                        key={chapter.num}
                                        className="rss-story-chapter"
                                        {...revealOnScroll(0.08 + idx * 0.08)}
                                    >
                                        <span className="rss-chapter-num" aria-hidden="true">
                                            {chapter.num}
                                        </span>
                                        <div className="rss-chapter-content">
                                            <span className="rss-chapter-kicker">{chapter.kicker}</span>
                                            <h3>{chapter.title}</h3>
                                            <p>{chapter.body}</p>
                                        </div>
                                    </Motion.article>
                                ))}
                            </div>

                            <Motion.blockquote className="rss-story-pullquote" {...revealOnScroll(0.32)}>
                                <p>
                                    <strong>‘Fahari’</strong> is the Swahili word for <em>pride, excellence, and dignity</em>. Every product in our ecosystem carries that name because every institution we serve deserves to operate with exactly that.
                                </p>
                            </Motion.blockquote>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Vision & Mission */}
            <section className="rss-vm-section" aria-labelledby="vision-mission-heading">
                <div className="rss-vm-glow" aria-hidden="true" />

                <div className="rss-vm-container">
                    <Motion.div className="rss-vm-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Direction &amp; Purpose</span>
                        <h2 id="vision-mission-heading" className="rss-vm-title">
                            Guided by clarity. Anchored in Africa.
                        </h2>
                    </Motion.div>

                    <div className="rss-vm-grid">
                        <Motion.article className="rss-vm-card" {...revealOnScroll(0.06)}>
                            <div className="rss-vm-card-top">
                                <span className="rss-vm-icon-badge" aria-hidden="true">
                                    <Eye size={22} />
                                </span>
                                <span className="rss-vm-index">01 · Horizon</span>
                            </div>

                            <h3>Our Vision</h3>
                            <p>
                                A continent where every institution — from a primary school in Nakuru to a manufacturing plant in Lagos — operates with the same clarity, intelligence, and operational excellence as the world&apos;s best-run organisations.
                            </p>

                            <div className="rss-vm-chips" aria-label="Vision pillars">
                                <span>Nakuru to Lagos</span>
                                <span>Operational Clarity</span>
                                <span>World-Class Standards</span>
                            </div>
                        </Motion.article>

                        <Motion.article className="rss-vm-card rss-vm-card--mission" {...revealOnScroll(0.14)}>
                            <div className="rss-vm-card-top">
                                <span className="rss-vm-icon-badge" aria-hidden="true">
                                    <Target size={22} />
                                </span>
                                <span className="rss-vm-index">02 · Mandate</span>
                            </div>

                            <h3>Our Mission</h3>
                            <p>
                                To give every African institution — regardless of size, sector, or location — the operational infrastructure it needs to perform at its full potential.
                            </p>

                            <div className="rss-vm-chips" aria-label="Mission pillars">
                                <span>Every Size &amp; Sector</span>
                                <span>Africa-Native Core</span>
                                <span>Live in 24 Hours</span>
                            </div>
                        </Motion.article>
                    </div>
                </div>
            </section>

            {/* 4. Core Values */}
            <section className="rss-values-section" aria-labelledby="core-values-heading">
                <div className="rss-values-glow" aria-hidden="true" />

                <div className="rss-values-container">
                    <Motion.div className="rss-values-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">What Anchors Us</span>
                        <h2 id="core-values-heading" className="rss-values-title">
                            Our Core Values
                        </h2>
                        <p className="rss-values-subtitle">
                            Five non-negotiable principles that shape how we write code, support clients, and build for Africa.
                        </p>
                    </Motion.div>

                    <div className="rss-values-grid">
                        {CORE_VALUES.map((val, idx) => {
                            const Icon = val.icon
                            return (
                                <Motion.article
                                    key={val.title}
                                    className={`rss-value-card ${val.featured ? 'rss-value-card--wide' : ''}`}
                                    {...revealOnScroll(0.05 + idx * 0.06)}
                                >
                                    <div className="rss-value-card-top">
                                        <span className="rss-value-icon-badge" aria-hidden="true">
                                            <Icon size={20} />
                                        </span>
                                        <span className="rss-value-num">{val.num}</span>
                                    </div>
                                    <h3>{val.title}</h3>
                                    <p>{val.desc}</p>
                                </Motion.article>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* 5. Why We Build for Africa (Manifesto Style) */}
            <section className="section manifesto-section text-center">
                <div className="container manifesto-container">
                    <div className="manifesto-content">
                        <h2 className="manifesto-title">
                            Global software companies build for their context first and adapt for Africa later.<br/>We build for Africa first.
                        </h2>
                        <p className="manifesto-text">
                            M-Pesa is not an integration we added to a Western product. It is the assumption we started with. CBC curriculum, NHIF and NSSF compliance, SACCO regulation, and East African procurement norms are not afterthoughts. They are the foundation. When you run Fahari, you run a system that was built specifically for your country, your compliance environment, and your operational reality.
                        </p>
                    </div>
                </div>
            </section>

            {/* 6. About Page CTA */}
            <section className="section cta-section text-center">
                <div className="container cta-container">
                    <div className="cta-content">
                        <h2>We build the infrastructure.<br/>You lead the institution.</h2>
                    </div>
                    <div className="cta-actions">
                        <Link to="/products-services" className="btn btn-secondary btn-lg">
                            See Our Products <ArrowRight size={20} />
                        </Link>
                        <a href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari." className="btn btn-outline-white btn-lg" target="_blank" rel="noopener noreferrer">
                            Talk to Our Team
                        </a>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default About

