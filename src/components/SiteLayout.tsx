import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStudio } from '../lib/studioContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/development', label: 'Development' },
  { to: '/about', label: 'About' },
  { to: '/blog', label: 'Journal' },
];

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const { bootstrap } = useStudio();
  const settings = bootstrap.settings;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const studioName = settings?.studioName || 'RexQuest';
  const socialLinks = settings?.socialLinks ?? {};
  const socialEntries = Object.entries(socialLinks).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0,
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#090A0F] text-white">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090A0F]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2C]"
          >
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={studioName}
                className="h-7 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="#FF6B2C" strokeWidth="2" />
                <polygon points="12,7 17,12 12,17 7,12" fill="#4D8DFF" />
              </svg>
            )}
            <span>{studioName}</span>
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
                    isActive
                      ? 'text-white border-[#FF6B2C]'
                      : 'text-[#A3A8B8] border-transparent hover:text-white hover:border-white/25'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className={`hidden md:inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] ${
                location.pathname === '/contact'
                  ? 'bg-[#FF6B2C] text-white'
                  : 'bg-[#181B25] text-white border border-white/10 hover:bg-[#FF6B2C] hover:border-[#FF6B2C]'
              }`}
            >
              Contact
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg bg-[#11131B] border border-white/10 text-white hover:bg-[#181B25]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-white/[0.08] bg-[#11131B] px-4 py-4 space-y-1"
            aria-label="Mobile navigation"
          >
            {[...NAV_ITEMS, { to: '/contact', label: 'Contact' }].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#181B25] text-white'
                      : 'text-[#A3A8B8] hover:text-white hover:bg-white/[0.04]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#090A0F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/[0.08]">
            <div className="md:col-span-5 space-y-4">
              <Link to="/" className="font-display text-xl font-bold tracking-tight text-white inline-flex items-center gap-2.5">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="#FF6B2C" strokeWidth="2" />
                  <polygon points="12,7 17,12 12,17 7,12" fill="#4D8DFF" />
                </svg>
                <span>{studioName}</span>
              </Link>
              <p className="text-sm text-[#A3A8B8] leading-relaxed max-w-md">
                {settings?.footerDescription ||
                  'Independent game development studio creating original games, interactive worlds, and open engineering devlogs.'}
              </p>
              {settings?.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-block text-sm text-[#4D8DFF] hover:text-white transition-colors"
                >
                  {settings.contactEmail}
                </a>
              )}
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-display text-sm font-semibold text-white">Studio Navigation</h3>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#A3A8B8]">
                <li>
                  <Link to="/games" className="hover:text-white transition-colors">
                    Games
                  </Link>
                </li>
                <li>
                  <Link to="/development" className="hover:text-white transition-colors">
                    Development Updates
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About RexQuest
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white transition-colors">
                    Journal & Articles
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#FF6B2C] transition-colors">
                    Studio CMS
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-display text-sm font-semibold text-white">Channels</h3>
              {socialEntries.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#A3A8B8]">
                  {socialEntries.map(([network, url]) => (
                    <li key={network}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="capitalize hover:text-white transition-colors"
                      >
                        {network === 'twitter' ? 'X / Twitter' : network}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#949AB0]">Channels configurable in Studio Settings.</p>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#949AB0]">
            <p>{settings?.copyrightText || '© 2026 RexQuest Studio. All rights reserved.'}</p>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" className="hover:text-white transition-colors">
                Sitemap
              </a>
              <span aria-hidden="true">·</span>
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
