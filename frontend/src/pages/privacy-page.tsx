import { LandingLayout } from '@/components/landing/landing-layout';
import { usePageMeta } from '@/hooks/use-page-meta';
import '@/styles/pages/privacy.css';

// Privacy Policy and Terms page.
export default function PrivacyPage() {
    usePageMeta(
        'Privacy Policy & Terms of Service - QuizGM',
        'Read QuizGM’s simple Privacy Policy and Terms of Service. Learn what we collect, what we do not collect, and how we use your information.',
    );
    return (
        <LandingLayout>
            <div className="qz-page-privacy">
                <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '1rem' }}>
                    <a href="/" className="back-btn animated-fade-in">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" aria-hidden="true">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        <span>Back to Home</span>
                    </a>
                </div>

                <section className="page-hero" aria-label="Legal Pages Header">
                    <div className="container">
                        <div className="page-hero-content">
                            <div className="pill-badge" role="status">
                                <span className="badge-dot"></span>
                                <span className="badge-text">LEGAL</span>
                            </div>
                            <h1>
                                Privacy Policy &<br />
                                Terms of Service
                            </h1>
                            <p className="page-hero-subtitle">
                                Transparency matters. Here's how we protect your data and the terms that govern your use of QuizGM.
                            </p>
                        </div>
                    </div>
                </section>

                <div className="legal-content container">
                    <nav className="toc" aria-label="Table of Contents">
                        <h3>Contents</h3>
                        <ul>
                            <li>
                                <a href="#privacy-policy">Privacy Policy</a>
                            </li>
                            <li>
                                <a href="#terms-of-service">Terms of Service</a>
                            </li>
                        </ul>
                    </nav>

                    <div className="contact-info">
                        <p>
                            <strong>Contact Us:</strong>
                        </p>
                        <p>
                            Email: <a href="mailto:support@quiz.gm">support@quiz.gm</a> | <a href="mailto:info@quiz.gm">info@quiz.gm</a>
                        </p>
                        <p>QuizGM, Jabang, The Gambia</p>
                        <p className="copyright">© 2026 QuizGM. All rights reserved.</p>
                    </div>

                    <section id="privacy-policy" className="legal-section" aria-labelledby="privacy-heading">
                        <h2 id="privacy-heading">Privacy Policy</h2>
                        <p className="last-updated">Last updated: August 24, 2026</p>

                        <div className="highlight-box">
                            <p>
                                <strong>In short:</strong> We collect the information needed to run QuizGM, save your progress, protect the
                                service, and answer messages you send to our AI tutor. We do not sell your personal information or use
                                advertising trackers. Your recent AI tutor chat history is saved on your device, not as a cloud transcript.
                                You can clear it from the chat at any time.
                            </p>
                        </div>

                        <h3>1. Information We Collect</h3>
                        <p>We collect only what we need to provide and protect QuizGM:</p>
                        <ul>
                            <li>
                                <strong>Account details:</strong> Your name, email address, password protection data, and any optional
                                school or grade information you provide.
                            </li>
                            <li>
                                <strong>Learning activity:</strong> Your quiz answers, scores, progress, subjects studied, and related
                                activity so we can provide the learning service.
                            </li>
                            <li>
                                <strong>Messages you send:</strong> Messages sent to support and messages or images you choose to send to
                                the AI tutor.
                            </li>
                            <li>
                                <strong>Payment status:</strong> Transaction and subscription information needed to provide paid features.
                                Payment details are handled by our payment providers.
                            </li>
                            <li>
                                <strong>Basic technical information:</strong> Information needed to keep the service secure and working
                                properly.
                            </li>
                        </ul>

                        <h3>What we do not collect or do</h3>
                        <ul>
                            <li>We do not sell your personal information.</li>
                            <li>We do not use Google Analytics, Meta Pixel, or advertising trackers.</li>
                            <li>We do not collect your contacts or precise location.</li>
                            <li>We do not currently keep a cloud transcript of AI tutor conversations.</li>
                            <li>We do not save uploaded images in your browser’s saved chat history.</li>
                        </ul>

                        <h3>2. How we use your information</h3>
                        <p>
                            We use your information to create and protect your account, provide quizzes and past papers, save your progress,
                            answer messages sent to the AI tutor, provide paid features, send important account messages, improve the
                            service, and prevent misuse.
                        </p>

                        <h3>3. Where your information goes</h3>
                        <p>
                            Your account and learning information is stored with the online providers that help us run QuizGM. When you send
                            a message or image to the AI tutor, it is sent to our server and processed to create a reply. The chat
                            transcript is not currently saved in QuizGM’s cloud database.
                        </p>
                        <p>
                            Recent AI tutor messages are also saved in your browser so they remain visible after you refresh or close the
                            chat. This history stays on that device and browser, is limited in size, and does not include uploaded image
                            files. Anyone with access to the same browser profile or device may be able to see it.
                        </p>
                        <p>
                            We use reasonable security measures to protect your information. Some online providers may process information
                            outside The Gambia. We use the camera only when you choose to upload or take a study image and grant permission.
                            Voice input is converted to text by the browser; QuizGM receives the text you submit, not a microphone recording
                            in the chat request.
                        </p>

                        <h3>4. Who helps us provide QuizGM</h3>
                        <p>
                            We use service providers for hosting, storage, email, AI processing, and payments. Each receives the information
                            it needs to provide its service and may handle it under its own privacy policy.
                        </p>

                        <h3>5. How long we keep information</h3>
                        <ul>
                            <li>
                                <strong>Account and learning information:</strong> Kept while your account is active and for as long as
                                needed for legitimate service, legal, or security purposes.
                            </li>
                            <li>
                                <strong>AI tutor chat history:</strong> The recent history saved in your browser remains there until you
                                clear it, remove the site’s data, or your browser removes it.
                            </li>
                            <li>
                                <strong>AI tutor requests:</strong> Processed to provide the reply and not currently saved as a cloud chat
                                transcript by QuizGM.
                            </li>
                            <li>
                                <strong>Other records:</strong> We keep quiz, support, security, and payment records only for as long as
                                needed for the purpose for which they were collected or as required by law.
                            </li>
                        </ul>

                        <h3>6. Your Rights</h3>
                        <p>Depending on the law that applies to you, you may ask us to:</p>
                        <ul>
                            <li>Access your personal data</li>
                            <li>Rectify inaccurate data</li>
                            <li>Request erasure ("right to be forgotten")</li>
                            <li>Restrict or object to processing</li>
                            <li>Data portability</li>
                            <li>Withdraw consent (where processing is consent-based)</li>
                            <li>Help you understand or clear chat history stored on your device</li>
                        </ul>
                        <p>
                            To make a request, email <a href="mailto:privacy@quiz.gm">privacy@quiz.gm</a>. Chat history stored only in your
                            browser must be cleared from that device using the chat’s clear-history control or your browser’s site-data
                            settings.
                        </p>

                        <h3>7. Children's Privacy</h3>
                        <p>
                            QuizGM is designed for students aged 13+. We do not knowingly collect data from children under 13. If you
                            believe a child under 13 has provided information, please contact us at{' '}
                            <a href="mailto:privacy@quiz.gm">privacy@quiz.gm</a>.
                        </p>

                        <h3>8. International Transfers</h3>
                        <p>
                            QuizGM is based in Jabang, The Gambia. Because we use online service providers, some information may be
                            processed outside The Gambia.
                        </p>

                        <h3>9. Security</h3>
                        <p>
                            We use reasonable measures to protect your information, but no internet service can be guaranteed completely
                            secure.
                        </p>

                        <h3>10. Changes to this policy</h3>
                        <p>
                            We may update this policy as QuizGM changes. We will update the date at the top and, when appropriate, highlight
                            important changes in the app or by email.
                        </p>

                        <h3>11. Contact</h3>
                        <p>
                            Privacy questions or requests: <a href="mailto:privacy@quiz.gm">privacy@quiz.gm</a>
                        </p>
                        <p>QuizGM, Jabang, The Gambia</p>
                    </section>

                    <section id="terms-of-service" className="legal-section" aria-labelledby="terms-heading">
                        <h2 id="terms-heading">Terms of Service</h2>
                        <p className="last-updated">Last updated: August 24, 2026</p>

                        <div className="highlight-box">
                            <p>
                                <strong>TL;DR:</strong> Use QuizGM for GABECE prep. Don't abuse the platform. We're not liable for exam
                                results. You own your content; we need a license to operate the service. Either party can terminate anytime.
                            </p>
                        </div>

                        <h3>1. Acceptance of Terms</h3>
                        <p>
                            By accessing or using QuizGM (<a href="https://quiz.gm">quiz.gm</a>), you agree to these Terms. If you disagree,
                            do not use the service.
                        </p>

                        <h3>2. Eligibility</h3>
                        <ul>
                            <li>You must be 13 years or older</li>
                            <li>If under 18, you need parental/guardian consent</li>
                            <li>You must provide accurate registration information</li>
                            <li>You're responsible for maintaining account security</li>
                        </ul>

                        <h3>3. Service Description</h3>
                        <p>QuizGM provides:</p>
                        <ul>
                            <li>AI-generated custom quizzes aligned to WAEC/GABECE syllabus</li>
                            <li>Past paper library (10+ years) with marking schemes</li>
                            <li>Adaptive study paths and progress analytics</li>
                            <li>AI tutor for Maths, English, Science, SES</li>
                            <li>Worksheet generator (PDF export)</li>
                            <li>Teacher/parent dashboards (select plans)</li>
                        </ul>
                        <p>We continuously update features. The service is provided "as is" and "as available."</p>

                        <h3>4. User Accounts</h3>
                        <ul>
                            <li>One account per person</li>
                            <li>You're responsible for all activity under your credentials</li>
                            <li>Notify us immediately of unauthorized access</li>
                            <li>We may suspend/terminate accounts violating these Terms</li>
                        </ul>

                        <h3>5. Subscriptions & Billing</h3>
                        <ul>
                            <li>Free tier: Limited daily quizzes, basic past papers</li>
                            <li>Paid tiers: Monthly/annual billing, auto-renew unless cancelled</li>
                            <li>Prices in GMD (Dalasi) or USD; subject to change with 30 days' notice</li>
                            <li>Refunds: 14-day money-back guarantee on first purchase</li>
                            <li>Cancel anytime; access continues until period ends</li>
                        </ul>

                        <h3>6. User Content & License</h3>
                        <p>
                            You retain ownership of content you create (quiz results, notes, uploaded materials). By using QuizGM, you grant
                            us a worldwide, royalty-free, non-exclusive license to:
                        </p>
                        <ul>
                            <li>Store, process, and display your content to provide the service</li>
                            <li>Generate anonymized, aggregated analytics (never personally identifiable)</li>
                            <li>Improve our algorithms and content quality</li>
                        </ul>
                        <p>We don't claim ownership of your intellectual property.</p>

                        <h3>7. Acceptable Use</h3>
                        <p>You agree not to:</p>
                        <ul>
                            <li>Reverse engineer, decompile, or attempt to extract source code</li>
                            <li>Scrape, crawl, or bulk-download content</li>
                            <li>Share accounts or resell access</li>
                            <li>Use bots, scripts, or automation beyond normal usage</li>
                            <li>Upload malware, spam, or illegal content</li>
                            <li>Impersonate others or misrepresent affiliation</li>
                            <li>Interfere with platform security or performance</li>
                        </ul>

                        <h3>8. Intellectual Property</h3>
                        <p>
                            QuizGM’s brand, logo, design, code, question database, explanations, and AI-generated content are our property
                            (or licensed). "QuizGM", "quiz.gm", and our logo are trademarks. Past papers are sourced from public WAEC
                            releases; marking schemes are our original work.
                        </p>

                        <h3>9. Disclaimers</h3>
                        <div className="highlight-box" style={{ background: 'rgba(var(--warning-rgb, 245, 158, 11), 0.1)' }}>
                            <p>
                                <strong>Important:</strong> QuizGM is a study aid, not a guarantee of exam results. We don't warrant that
                                our content is error-free, complete, or will ensure passing grades. GABECE/WAEC sets the official curriculum
                                and examinations. Always cross-reference with official syllabi.
                            </p>
                        </div>
                        <ul>
                            <li>Service provided "as is" without warranties of any kind</li>
                            <li>No guarantee of uninterrupted, error-free, or secure access</li>
                            <li>AI tutor responses may contain inaccuracies—verify critical concepts</li>
                            <li>Third-party links are not endorsed or controlled by us</li>
                        </ul>

                        <h3>10. Limitation of Liability</h3>
                        <p>To the maximum extent permitted by law:</p>
                        <ul>
                            <li>QuizGM isn't liable for indirect, incidental, special, consequential, or punitive damages</li>
                            <li>Total liability limited to amounts you paid in the 12 months preceding the claim (or GMD 1,000 if none)</li>
                            <li>We're not liable for exam outcomes, data loss, or third-party actions</li>
                        </ul>

                        <h3>11. Indemnification</h3>
                        <p>
                            You agree to indemnify and hold QuizGM harmless from claims arising from your use of the service, violation of
                            these Terms, or infringement of others' rights.
                        </p>

                        <h3>12. Termination</h3>
                        <ul>
                            <li>You may delete your account anytime in Settings</li>
                            <li>We may suspend/terminate for Terms violations with notice (immediate for severe breaches)</li>
                            <li>Provisions that should survive (IP, liability, indemnification) survive termination</li>
                        </ul>

                        <h3>13. Governing Law & Disputes</h3>
                        <p>
                            These Terms are governed by the laws of The Gambia. Disputes are resolved under the laws of The Gambia in the
                            courts of The Gambia. You may also contact us at <a href="mailto:legal@quiz.gm">legal@quiz.gm</a> for informal
                            resolution.
                        </p>

                        <h3>14. General</h3>
                        <ul>
                            <li>
                                <strong>Entire Agreement:</strong> These Terms + Privacy Policy = complete agreement
                            </li>
                            <li>
                                <strong>Severability:</strong> Invalid provisions don't affect the rest
                            </li>
                            <li>
                                <strong>No Waiver:</strong> Failure to enforce ≠ waiver
                            </li>
                            <li>
                                <strong>Assignment:</strong> We may assign; you may not without consent
                            </li>
                            <li>
                                <strong>Force Majeure:</strong> Not liable for events beyond reasonable control
                            </li>
                        </ul>

                        <h3>15. Contact</h3>
                        <p>
                            Questions about these Terms? Email <a href="mailto:legal@quiz.gm">legal@quiz.gm</a> or write to QuizGM, Jabang,
                            The Gambia.
                        </p>
                    </section>
                </div>
            </div>
        </LandingLayout>
    );
}
