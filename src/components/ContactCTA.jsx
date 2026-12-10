import { ArrowRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const ContactCTA = () => {
    const prefersReducedMotion = useReducedMotion()

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.44, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section id="quote" className="rss-cta-section" aria-labelledby="cta-heading">
            <div className="rss-cta-container">
                <Motion.div className="rss-cta-card" {...revealProps(0)}>
                    <div className="rss-cta-glow" aria-hidden="true" />

                    <div className="rss-cta-inner">
                        <span className="rss-eyebrow">
                            <span className="rss-eyebrow-dot" aria-hidden="true" />
                            20-Min On-Site Demo · 14-Day Free Trial
                        </span>

                        <h2 id="cta-heading" className="rss-cta-title">
                            Ready to see what your institution looks like on Fahari?
                        </h2>

                        <p className="rss-cta-subtitle">
                            Book a free 20-minute demo. We come to you. No commitment. No pressure. Start with a 14-day free trial.
                        </p>

                        <div className="rss-cta-actions">
                            <Link to="/get-quote" className="rss-btn-primary">
                                Book Your Free Demo <ArrowRight size={17} />
                            </Link>
                            <a href="tel:+254759437978" className="rss-btn-secondary">
                                <Phone size={16} aria-hidden="true" /> Call: +254 759 437 978
                            </a>
                            <a
                                href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rss-btn-whatsapp"
                            >
                                <MessageCircle size={16} aria-hidden="true" /> WhatsApp Us Now
                            </a>
                        </div>

                        <div className="rss-cta-guarantees" aria-label="Demo guarantees">
                            <span>
                                <CheckCircle2 size={14} aria-hidden="true" /> 14-Day Free Trial
                            </span>
                            <span>
                                <CheckCircle2 size={14} aria-hidden="true" /> Live in 24 Hours
                            </span>
                            <span>
                                <CheckCircle2 size={14} aria-hidden="true" /> Zero Setup Lock-In
                            </span>
                            <span>
                                <CheckCircle2 size={14} aria-hidden="true" /> Local Kenya Support Team
                            </span>
                        </div>
                    </div>
                </Motion.div>
            </div>
        </section>
    )
}

export default ContactCTA
