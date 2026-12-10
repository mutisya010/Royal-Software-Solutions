import { CheckCircle2, Headset, Layers, MapPin, Zap } from 'lucide-react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const WhyUs = () => {
    const prefersReducedMotion = useReducedMotion()

    const reasons = [
        {
            icon: <MapPin size={19} />,
            pocTag: 'M-Pesa · CBC · Statutory',
            image: '/images/why-fahari/east-africa-native.jpg',
            imageAlt: 'East African finance director reviewing M-Pesa reconciliation and Fahari dashboard on a laptop in Nairobi',
            title: 'Built for East Africa. Not adapted for it.',
            description:
                'M-Pesa integrated from day one. NHIF, NSSF, and PAYE compliant by default. CBC, KCSE, and IGCSE curriculum-ready out of the box. We build for the African context because we are inside it — not observing it from outside.',
            proofTags: ['M-Pesa Daraja Native', 'CBC & KCSE Ready', 'NHIF / NSSF / PAYE'],
        },
        {
            icon: <Zap size={19} />,
            pocTag: '24-Hour Go-Live',
            image: '/images/why-fahari/live-24-hours.jpg',
            imageAlt: 'Kenyan implementation engineers and client administrator launching Fahari live in 24 hours',
            title: 'Live in 24 hours. Not 24 weeks.',
            description:
                'Most Fahari clients go live within one working day of signing up. No months-long implementation projects. No expensive consultants. Your staff is trained. Your data is migrated. Your system is running.',
            proofTags: ['1-Day Migration', 'Staff Trained On-Site', 'Zero Consultants'],
        },
        {
            icon: <Layers size={19} />,
            pocTag: 'Unified Institutional OS',
            image: '/images/why-fahari/unified-departments.jpg',
            imageAlt: 'East African finance, operations, and administration leads collaborating on unified Fahari reports',
            title: 'One platform. Every department.',
            description:
                'Fahari connects your fees to your accounts, your payroll to your HR records, your procurement to your inventory. Nothing is siloed. Everything speaks to everything else. One login. One bill. One support relationship.',
            proofTags: ['Single Login', 'Real-Time Sync', 'Audit-Ready Ledger'],
        },
        {
            icon: <Headset size={19} />,
            pocTag: 'On-Site Kenya Team',
            image: '/images/why-fahari/local-support.jpg',
            imageAlt: 'Kenyan Fahari support specialist providing hands-on on-site assistance to institutional staff',
            title: 'Local support. Real people.',
            description:
                'Our team is based in Kenya. We speak Swahili and English. We visit your site, answer your calls, and stay until the problem is solved. No ticket system. No offshore helpdesk. Local people who understand your context.',
            proofTags: ['Kenya-Based Team', 'Swahili & English', 'On-Site Visits'],
        },
    ]

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.15 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section id="why-us" className="rss-why-section" aria-labelledby="why-fahari-heading">
            <div className="rss-why-glow" aria-hidden="true" />

            <div className="rss-why-container">
                <Motion.div className="rss-why-header" {...revealProps(0)}>
                    <span className="rss-section-kicker">Why Institutions Choose Fahari</span>
                    <h2 id="why-fahari-heading" className="rss-why-title">
                        Why Fahari?
                    </h2>
                    <p className="rss-why-subtitle">
                        Four specific, Africa-native reasons. Not generic software selling points.
                    </p>
                </Motion.div>

                <div className="rss-why-grid">
                    {reasons.map((reason, index) => (
                        <Motion.article
                            key={reason.title}
                            className="rss-why-card"
                            {...revealProps(0.06 + index * 0.08)}
                        >
                            <div className="rss-why-media">
                                <img
                                    src={reason.image}
                                    alt={reason.imageAlt}
                                    loading="lazy"
                                    className="rss-why-img"
                                />
                                <div className="rss-why-media-vignette" aria-hidden="true" />
                                <span className="rss-why-poc-tag">{reason.pocTag}</span>
                            </div>

                            <div className="rss-why-body">
                                <div className="rss-why-heading-row">
                                    <span className="rss-why-icon-badge" aria-hidden="true">
                                        {reason.icon}
                                    </span>
                                    <h3>{reason.title}</h3>
                                </div>

                                <p>{reason.description}</p>

                                <div className="rss-why-proof-row" aria-label="Key proof points">
                                    {reason.proofTags.map((tag) => (
                                        <span key={tag} className="rss-why-proof-pill">
                                            <CheckCircle2 size={13} aria-hidden="true" />
                                            <span>{tag}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Motion.article>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default WhyUs
