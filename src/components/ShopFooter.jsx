import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl, AUTH_BACKEND_URL } from '../api/shopApi';

const TICKER_STATS = [
  { num: '500+', label: 'Schools Impacted' },
  { num: '50,000+', label: 'Students Trained' },
  { num: '200+', label: 'Innovation Labs' },
  { num: '15+', label: 'States Covered' },
  { num: '98%', label: 'Satisfaction Rate' },
];

const TRUST_PARTNERS = [
  { icon: 'bi-bank2', label: 'CBSE Schools' },
  { icon: 'bi-diagram-3', label: 'ICSE Network' },
  { icon: 'bi-rocket-takeoff', label: 'Atal Innovation Mission' },
  { icon: 'bi-mortarboard', label: 'State Education Boards' },
  { icon: 'bi-building', label: 'Smart Cities Mission' },
  { icon: 'bi-gear-wide-connected', label: 'NCERT Partners' },
];

export default function ShopFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [showBtt, setShowBtt] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setShowBtt(window.scrollY > 200);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSubscribe = () => {
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    } else {
      setEmailInvalid(true);
      inputRef.current?.focus();
      setTimeout(() => setEmailInvalid(false), 1400);
    }
  };

  const today = new Date().getDay(); // 0 = Sunday, 6 = Saturday
  const isSunday = today === 0;
  const isSaturday = today === 6;

  return (
    <footer className="vl-footer">
      {/* Back to top */}
      <button
        id="vl-btt-btn"
        type="button"
        aria-label="Back to top"
        className={showBtt ? 'visible' : ''}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <i className="bi bi-arrow-up" />
      </button>

      {/* Floating orbs */}
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />

      {/* Stats Ticker */}
      <div className="stats-band" aria-hidden="true">
        <div className="stats-track">
          {[...TICKER_STATS, ...TICKER_STATS].map((s, idx) => (
            <div key={`${s.label}-${idx}`} className="stat-item">
              <div className="stat-dot" />
              <strong>{s.num}</strong> {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter */}
      <div id="newsletter" className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6">
        <div className="nl-card p-6 lg:p-12">
          <div className="nl-mesh" aria-hidden="true" />
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="nl-eyebrow mb-2">
                <div className="nl-eyebrow-dot" /> Stay in the loop
              </div>
              <h2 className="nl-title mb-2">Skills for whatever career you&apos;re building.</h2>
              <p className="nl-sub mb-0">
                One email a month - new courses, live cohorts, and industry-recognised certifications
                across every category on viLab.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="nl-form">
                <input
                  ref={inputRef}
                  className="nl-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSubscribe();
                    }
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  style={
                    emailInvalid
                      ? { outline: '2px solid rgba(232,0,29,0.6)', borderRadius: '4px' }
                      : undefined
                  }
                />
                <button
                  className="nl-btn"
                  type="button"
                  onClick={handleSubscribe}
                  disabled={subscribed}
                  style={
                    subscribed
                      ? {
                          background: 'linear-gradient(135deg, #16A34A, #15803D)',
                          pointerEvents: 'none',
                        }
                      : undefined
                  }
                >
                  {subscribed ? '✓ Subscribed!' : 'Subscribe →'}
                </button>
              </div>
              <p className="ml-4 mt-2 text-[13px] text-[#636d85]">
                No spam, ever. Unsubscribe any time.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-12 lg:col-span-3">
            <Link to="/" className="mb-3 inline-flex items-center no-underline">
              {!logoError ? (
                <img
                  src={assetUrl('assets/images/vilab-new-footer-logo.png')}
                  alt="viLab Logo"
                  className="h-[52px] w-auto object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="font-heading text-2xl font-extrabold text-white">
                  vi<span className="text-[#e8001d]">Lab</span>
                </span>
              )}
            </Link>
            <p className="brand-tagline mb-3">Empowering Future Innovators</p>
            <p className="brand-desc mb-0">
              viLab is an upskilling platform - self-paced courses, live cohorts, and job-ready
              certifications across tech, business, and design, plus full learning-centre setups
              for schools and institutions.
            </p>

            {/* Socials */}
            <div className="mt-6 flex flex-wrap gap-2">
              <a
                className="si si-fb"
                href="https://www.facebook.com/NaivoTech/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <i className="bi bi-facebook" />
              </a>
              <a
                className="si si-li"
                href="https://www.linkedin.com/company/naivotech/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <i className="bi bi-linkedin" />
              </a>
              <a
                className="si si-ig"
                href="https://www.instagram.com/naivotech/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <i className="bi bi-instagram" />
              </a>
              <a
                className="si si-yt"
                href="https://www.youtube.com/@NaivoTech"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <i className="bi bi-youtube" />
              </a>
              <a className="si si-tw" href="#" aria-label="Twitter / X">
                <i className="bi bi-twitter-x" />
              </a>
            </div>
          </div>

          {/* Company */}
          <div className="md:col-span-4 lg:col-span-2">
            <h4 className="col-head mb-5">Company</h4>
            <ul className="col-links">
              <li>
                <a href={`${AUTH_BACKEND_URL}/about`}>About Us</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/blogs`}>Our Blog</a>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/careers`}>Careers</a>
              </li>
              <li>
                <a href="#newsletter">Newsletter</a>
              </li>
              <li>
                <a href="#">Sitemap</a>
              </li>
            </ul>
          </div>

          {/* For Institutions */}
          <div className="md:col-span-4 lg:col-span-2">
            <h4 className="col-head mb-5">For Institutions</h4>
            <a className="res-item" href={`${AUTH_BACKEND_URL}/school`}>
              <i className="bi bi-file-earmark-text" /> Learning Centres{' '}
              <span className="res-badge">NEW</span>
            </a>
            <a className="res-item" href="#">
              <i className="bi bi-book" /> Curriculum Guide
            </a>
            <a className="res-item" href="#">
              <i className="bi bi-download" /> Faculty Upskilling
            </a>
            <a className="res-item" href={`${AUTH_BACKEND_URL}/collaboration`}>
              <i className="bi bi-window-stack" /> Partnerships{' '}
              <span className="res-badge">LIVE</span>
            </a>
            <a className="res-item" href="#">
              <i className="bi bi-question-circle" /> FAQs
            </a>
            <a className="res-item" href="#">
              <i className="bi bi-shield-check" /> Brochure{' '}
              <span className="res-badge">PDF</span>
            </a>
          </div>

          {/* Learn */}
          <div className="md:col-span-4 lg:col-span-2">
            <h4 className="col-head mb-5">Learn</h4>
            <ul className="col-links">
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Technology &amp; Coding</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Data &amp; AI</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Business &amp; Management</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Design</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Career Certifications</a>
              </li>
              <li>
                <a href={`${AUTH_BACKEND_URL}/all-courses`}>Live Cohort Classes</a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-6 lg:col-span-3">
            <h4 className="col-head mb-5">Get in Touch</h4>
            <div className="contact-row mb-3">
              <i className="bi bi-geo-alt ci" style={{ color: 'var(--c-muted)' }} />
              <span>Ram Ram Bank Chauraha, Aliganj, Lucknow, UP — 226024</span>
            </div>
            <div className="mb-3">
              <a className="contact-link-wrap" href="mailto:info@vilab.co.in">
                <i className="bi bi-envelope ci" />
                <span>info@vilab.co.in</span>
              </a>
            </div>
            <div className="mb-3">
              <a className="contact-link-wrap" href="tel:+917007362892">
                <i className="bi bi-telephone ci" />
                <span>+91 7007 362 892</span>
              </a>
            </div>
            <div className="mb-4">
              <a
                className="contact-link-wrap"
                href="https://wa.me/917007362892"
                target="_blank"
                rel="noreferrer"
              >
                <i className="bi bi-whatsapp ci" style={{ color: '#25D366' }} />
                <span>WhatsApp Us</span>
              </a>
            </div>

            {/* Working Hours Card */}
            <div className="hours-card mt-3 p-4">
              <div
                className="live-indicator mb-2"
                style={isSunday ? { color: 'var(--c-muted)' } : undefined}
              >
                <div
                  className="live-dot"
                  style={isSunday ? { background: '#636D85', boxShadow: 'none' } : undefined}
                />{' '}
                {isSunday ? 'Closed today' : 'Open now'}
              </div>
              <div className="hours-title mb-3">Working Hours</div>
              <div className={`hours-row ${!isSaturday && !isSunday ? 'today' : ''}`}>
                <span className="day">Mon – Fri</span>
                <span className="time">9:00 – 18:00</span>
              </div>
              <div className={`hours-row ${isSaturday ? 'today' : ''}`}>
                <span className="day">Saturday</span>
                <span className="time">10:00 – 15:00</span>
              </div>
              <div className={`hours-row ${isSunday ? 'today' : ''}`}>
                <span className="day">Sunday</span>
                <span className="time">Closed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust / Partner Strip */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="trust-band py-8 lg:py-10">
          <p className="trust-label mb-5 text-center">Trusted by &amp; partnered with</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {TRUST_PARTNERS.map((p) => (
              <div key={p.label} className="trust-logo">
                <i className={`bi ${p.icon}`} /> {p.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="glow-divider" />

      {/* Bottom Bar */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 py-5">
          <p className="copy-text">
            © 2026 <strong>viLab</strong> All rights reserved.
          </p>
          <div className="flex flex-wrap gap-4 pr-0 md:gap-6 md:pr-12">
            <a className="bottom-link" href={`${AUTH_BACKEND_URL}/terms-and-conditions`}>
              Terms &amp; Conditions
            </a>
            <a className="bottom-link" href={`${AUTH_BACKEND_URL}/terms-of-use`}>
              Terms of Use
            </a>
            <a className="bottom-link" href={`${AUTH_BACKEND_URL}/refund-policy`}>
              Refund Policy
            </a>
            <a className="bottom-link" href={`${AUTH_BACKEND_URL}/privacy-policy`}>
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
