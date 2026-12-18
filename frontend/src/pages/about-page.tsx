import { LandingLayout } from '@/components/landing/landing-layout';
import { usePageMeta } from '@/hooks/use-page-meta';
import '@/styles/pages/about.css';

// About Us page.
export default function AboutPage() {
    usePageMeta(
        'About Us - Quiz Gm | GABECE Practice Platform for Gambian Students',
        'Learn about Quiz Gm — an AI-powered GABECE practice platform built for Gambian students. Custom quizzes, past papers, and adaptive study paths to help you excel.',
    );
    return (
        <LandingLayout>
            <div className="qz-page-about">
                <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '1rem' }}>
                    <a href="/" className="back-btn animated-fade-in">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" aria-hidden="true">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        <span>Back to Home</span>
                    </a>
                </div>

                <section className="page-hero" aria-label="About Us Header">
                    <div className="container">
                        <div className="page-hero-content">
                            <div className="pill-badge" role="status">
                                <span className="badge-dot"></span>
                                <span className="badge-text">OUR MISSION</span>
                            </div>
                            <h1>
                                Empowering <br />
                                <span className="highlight-text">Gambian Students</span> <br />
                                to Excel
                            </h1>
                            <p className="page-hero-subtitle">
                                Quiz Gm was born from a simple belief: every student in The Gambia deserves access to world-class study
                                tools.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="mission-section" aria-label="Our Mission">
                    <div className="container">
                        <div className="section-header">
                            <h2>Why We Exist</h2>
                            <p>The GABECE is a pivotal milestone. We're here to help every student cross it with confidence.</p>
                        </div>

                        <div className="mission-grid">
                            <article className="card card-neo-brutal mission-card animated-slide-up">
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="mission-icon" style={{ background: 'var(--primary)' }}>
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--bg)" strokeWidth="2.5">
                                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                                        </svg>
                                    </div>
                                    <h3>Accessibility First</h3>
                                    <p>
                                        We build for the realities of Gambian students—offline-first capabilities, low data usage, and
                                        compatibility with a wide range of devices.
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>

                            <article className="card card-neo-brutal mission-card animated-slide-up" style={{ animationDelay: '0.1s' }}>
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="mission-icon" style={{ background: 'var(--secondary)' }}>
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="2.5">
                                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        </svg>
                                    </div>
                                    <h3>Curriculum-Aligned</h3>
                                    <p>
                                        Every quiz, past paper, and study path is mapped directly to the WAEC/GABECE syllabus. No
                                        guesswork—just focused preparation on exactly what's tested.
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>

                            <article className="card card-neo-brutal mission-card animated-slide-up" style={{ animationDelay: '0.2s' }}>
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="mission-icon" style={{ background: 'var(--accent)' }}>
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="2.5">
                                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                            <circle cx="9" cy="7" r="4" />
                                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                        </svg>
                                    </div>
                                    <h3>Community-Driven</h3>
                                    <p>
                                        Built with input from Gambian teachers, students, and parents. We listen, iterate, and improve based
                                        on real classroom needs.
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="story-section" aria-label="Our Story">
                    <div className="container">
                        <div className="story-grid">
                            <div className="story-content animated-slide-up">
                                <div className="pill-badge" style={{ marginBottom: '1.5rem' }}>
                                    <span className="badge-dot"></span>
                                    <span className="badge-text">OUR STORY</span>
                                </div>
                                <h2>
                                    From a <span className="highlight-text">Classroom Observation</span>
                                </h2>
                                <p className="story-lead">
                                    We built Quiz Gm because studying for GABECE shouldn't be boring. We started experimenting with AI to
                                    create interactive quizzes that would make studying feel more like a game.
                                </p>
                                <p>
                                    The idea was simple: if we could make practice sessions more engaging, students might actually enjoy
                                    preparing instead of avoiding it.
                                </p>
                                <p>
                                    It's a work in progress, and every suggestion helps. If Quiz Gm helps even a few students look forward
                                    to studying, that's a win.
                                </p>
                                <a
                                    href="/signup"
                                    className="btn btn-primary btn-large"
                                    style={{ marginTop: '2rem', display: 'inline-flex' }}
                                >
                                    Join Our Mission <span className="arrow">&rarr;</span>
                                </a>
                            </div>
                            <div className="story-visual animated-slide-up" style={{ animationDelay: '0.15s' }}>
                                <figure className="card story-card">
                                    <div className="card-pattern-grid"></div>
                                    <div className="card-overlay-dots"></div>
                                    <div className="bold-pattern">
                                        <svg viewBox="0 0 100 100">
                                            <path
                                                strokeDasharray="15 10"
                                                strokeWidth="10"
                                                stroke="#000"
                                                fill="none"
                                                d="M0,0 L100,0 L100,100 L0,100 Z"
                                            ></path>
                                        </svg>
                                    </div>
                                    <div className="story-stats">
                                        <div className="stat-item">
                                            <span className="stat-number">2,000</span>
                                            <span className="stat-label">Students Served</span>
                                        </div>
                                        <div className="stat-item">
                                            <span className="stat-number">10</span>
                                            <span className="stat-label">Schools Reached</span>
                                        </div>
                                        <div className="stat-item">
                                            <span className="stat-number">2</span>
                                            <span className="stat-label">WASSCE: English + Maths</span>
                                        </div>
                                    </div>
                                    <div className="accent-shape"></div>
                                    <div className="corner-slice"></div>
                                </figure>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="values-section" aria-label="Our Values">
                    <div className="container">
                        <div className="section-header">
                            <h2>Our Values</h2>
                            <p>Principles that guide every decision we make</p>
                        </div>

                        <div className="values-grid">
                            <article className="card card-neo-brutal value-card animated-slide-up">
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="value-icon" style={{ background: 'var(--primary)' }}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--bg)" strokeWidth="2.5">
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                    </div>
                                    <h3>Integrity</h3>
                                    <p>
                                        We're transparent about our methods, honest about our limitations, and accountable to our students
                                        and teachers.
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>

                            <article className="card card-neo-brutal value-card animated-slide-up" style={{ animationDelay: '0.1s' }}>
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="value-icon" style={{ background: 'var(--secondary)' }}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="2.5">
                                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        </svg>
                                    </div>
                                    <h3>Excellence</h3>
                                    <p>
                                        Every question, explanation, and feature meets rigorous quality standards. We don't ship "good
                                        enough."
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>

                            <article className="card card-neo-brutal value-card animated-slide-up" style={{ animationDelay: '0.2s' }}>
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="value-icon" style={{ background: 'var(--accent)' }}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text)" strokeWidth="2.5">
                                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                            <circle cx="9" cy="7" r="4" />
                                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                        </svg>
                                    </div>
                                    <h3>Empathy</h3>
                                    <p>We design for real students with real needs—flexible learning, exam confidence, and big dreams.</p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>

                            <article className="card card-neo-brutal value-card animated-slide-up" style={{ animationDelay: '0.3s' }}>
                                <div className="card-pattern-grid"></div>
                                <div className="card-overlay-dots"></div>
                                <div className="bold-pattern">
                                    <svg viewBox="0 0 100 100">
                                        <path
                                            strokeDasharray="15 10"
                                            strokeWidth="10"
                                            stroke="#000"
                                            fill="none"
                                            d="M0,0 L100,0 L100,100 L0,100 Z"
                                        ></path>
                                    </svg>
                                </div>
                                <div className="card-body">
                                    <div className="value-icon" style={{ background: '#10b981' }}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--bg)" strokeWidth="2.5">
                                            <circle cx="12" cy="12" r="10" />
                                            <path d="M12 6v6l4 2" />
                                        </svg>
                                    </div>
                                    <h3>Impact</h3>
                                    <p>
                                        We measure success by student outcomes—improved grades, increased confidence, expanded
                                        opportunities.
                                    </p>
                                </div>
                                <div className="accent-shape"></div>
                                <div className="corner-slice"></div>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="cta-banner-section">
                    <div className="container text-center">
                        <h2>Ready to be part of the change?</h2>
                        <p>Whether you're a student, teacher, parent, or partner—there's a place for you in the Quiz Gm community.</p>
                        <div
                            className="cta-buttons"
                            style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}
                        >
                            <a href="/signup" className="btn-primary-lg">
                                Get Started Free
                            </a>
                            <a href="mailto:info@quiz.gm" className="btn-secondary-lg">
                                Partner With Us
                            </a>
                        </div>
                    </div>
                </section>
            </div>
        </LandingLayout>
    );
}
