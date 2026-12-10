import { motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const Manifesto = () => {
    const prefersReducedMotion = useReducedMotion()

    const revealLine = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.25 },
                  transition: { duration: 0.46, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section className="rss-manifesto-section" aria-labelledby="manifesto-heading">
            <div className="rss-manifesto-grid" aria-hidden="true" />
            <div className="rss-manifesto-glow" aria-hidden="true" />

            <div className="rss-manifesto-container">
                <Motion.span className="rss-section-kicker" {...revealLine(0)}>
                    Our Belief
                </Motion.span>

                <Motion.h2 id="manifesto-heading" className="rss-manifesto-title" {...revealLine(0.08)}>
                    We believe African institutions deserve to operate at their full potential.
                </Motion.h2>

                <Motion.p className="rss-manifesto-lead" {...revealLine(0.16)}>
                    Not someday. Not with a bigger budget. Not after the next funding round.
                </Motion.p>

                <Motion.p className="rss-manifesto-emphasis" {...revealLine(0.24)}>
                    Now. With the infrastructure they have available today.
                </Motion.p>

                <Motion.p className="rss-manifesto-punchline" {...revealLine(0.32)}>
                    Fahari is that infrastructure.
                </Motion.p>

                <Motion.div className="rss-manifesto-signature" {...revealLine(0.4)}>
                    <span className="rss-manifesto-rule" aria-hidden="true" />
                    <span>Royal Software Solutions · Built in East Africa</span>
                    <span className="rss-manifesto-rule" aria-hidden="true" />
                </Motion.div>
            </div>
        </section>
    )
}

export default Manifesto
