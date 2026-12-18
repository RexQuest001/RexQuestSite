import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStudio } from '../lib/studioContext';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';

export function AboutPage() {
  const { bootstrap, loading } = useStudio();
  const s = bootstrap.settings;

  const sections = [
    { index: '01', title: 'Who We Are', body: s?.whoWeAre },
    { index: '02', title: 'Our Vision', body: s?.ourVision },
    { index: '03', title: 'Our Mission', body: s?.ourMission },
    { index: '04', title: 'Our Creative Philosophy', body: s?.creativePhilosophy },
    { index: '05', title: 'What We Create', body: s?.whatWeCreate },
    { index: '06', title: 'Our Development Approach', body: s?.developmentApproach },
    { index: '07', title: 'Our Future Goals', body: s?.futureGoals },
  ];

  return (
    <>
      <SeoHead
        title={`About ${s?.studioName || 'RexQuest'} — Independent Game Studio`}
        description={s?.aboutShortIntro || 'Learn about RexQuest’s creative philosophy, mission, and game development approach.'}
        ogImage={s?.heroBannerUrl}
      />

      <section className="relative py-20 lg:py-24 border-b border-white/[0.08] overflow-hidden bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#FF6B2C]">About the Studio</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
              {s?.studioName || 'RexQuest'}
            </h1>
            <p className="text-lg text-[#D1D5E2] leading-relaxed">
              {s?.aboutShortIntro ||
                'RexQuest is an independent game development studio focused on engaging gameplay experiences, interesting worlds, memorable characters, and technically ambitious projects.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#181B25]">
              <SafeMediaImage
                src={s?.heroBannerUrl}
                alt="RexQuest studio concept artwork"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-32 rounded-xl bg-[#11131B] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {sections.map((sec) => (
                <article
                  key={sec.index}
                  className="py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                >
                  <div className="md:col-span-4 space-y-1">
                    <span className="font-mono-tabular text-xs text-[#FF6B2C]">{sec.index}</span>
                    <h2 className="font-display text-2xl font-bold text-white">{sec.title}</h2>
                  </div>
                  <div className="md:col-span-8">
                    <p className="text-base text-[#D1D5E2] leading-[1.75] whitespace-pre-line">
                      {sec.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-12 p-8 rounded-xl bg-[#181B25] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-semibold text-white">
                Follow our active builds or reach out
              </h3>
              <p className="text-sm text-[#A3A8B8]">
                Explore what RexQuest is building right now or contact us for collaborations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/games"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] transition-colors"
              >
                <span>Explore Games</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#11131B] border border-white/10 text-white text-sm font-semibold hover:border-white/30 transition-colors"
              >
                <span>Contact Studio</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
