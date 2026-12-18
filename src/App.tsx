import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { StudioProvider } from './lib/studioContext';
import { SiteLayout } from './components/SiteLayout';
import { HomePage } from './pages/HomePage';
import { GamesPage } from './pages/GamesPage';
import { GameDetailPage } from './pages/GameDetailPage';
import { DevelopmentPage } from './pages/DevelopmentPage';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function WithPublicLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout>{children}</SiteLayout>;
}

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-28 text-center space-y-5">
      <p className="text-sm font-medium text-[#FF6B2C]">404</p>
      <h1 className="font-display text-4xl font-bold text-white">Page Not Found</h1>
      <p className="text-[#A3A8B8]">
        The page you requested does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StudioProvider>
        <Routes>
          <Route
            path="/"
            element={
              <WithPublicLayout>
                <HomePage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/games"
            element={
              <WithPublicLayout>
                <GamesPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/games/:slug"
            element={
              <WithPublicLayout>
                <GameDetailPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/development"
            element={
              <WithPublicLayout>
                <DevelopmentPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <WithPublicLayout>
                <AboutPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/blog"
            element={
              <WithPublicLayout>
                <BlogPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <WithPublicLayout>
                <BlogPostPage />
              </WithPublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <WithPublicLayout>
                <ContactPage />
              </WithPublicLayout>
            }
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route
            path="*"
            element={
              <WithPublicLayout>
                <NotFoundPage />
              </WithPublicLayout>
            }
          />
        </Routes>
      </StudioProvider>
    </BrowserRouter>
  );
}
