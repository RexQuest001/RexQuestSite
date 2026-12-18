import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useStudio } from '../lib/studioContext';
import { SeoHead } from '../components/SeoHead';

const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  inquiryType: z.enum(['General', 'Business', 'Collaboration', 'Game Support']),
  subject: z.string().trim().min(3, 'Please provide a brief subject.').max(180),
  message: z.string().trim().min(15, 'Please share at least 15 characters in your message.').max(5000),
  website: z.string().optional(), // honeypot
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export function ContactPage() {
  const { bootstrap } = useStudio();
  const s = bootstrap.settings;
  const loadedAtRef = useRef<number>(Date.now());
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      inquiryType: 'General',
      website: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitSuccess(null);
    setSubmitError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          formLoadedAt: loadedAtRef.current,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit enquiry.');
      }
      setSubmitSuccess(json.message || 'Your message has been sent to RexQuest.');
      reset({ inquiryType: 'General', name: '', email: '', subject: '', message: '', website: '' });
      loadedAtRef.current = Date.now();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send message right now.');
    }
  };

  const socialEntries = Object.entries(s?.socialLinks ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0,
  );

  return (
    <>
      <SeoHead
        title="Contact — RexQuest Studio"
        description="Get in touch with RexQuest for general questions, business enquiries, creative collaborations, or game support."
      />

      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#FF6B2C]">Get in Touch</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Contact RexQuest
          </h1>
          <p className="text-base sm:text-lg text-[#A3A8B8] max-w-2xl leading-relaxed">
            Reach out for general studio questions, business enquiries, creative collaborations, or
            feedback on our games in development.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Channels */}
          <div className="lg:col-span-5 space-y-8">
            <div className="p-6 rounded-xl bg-[#181B25] border border-white/[0.08] space-y-4">
              <div className="flex items-center gap-3 text-white">
                <Mail className="w-5 h-5 text-[#FF6B2C]" />
                <h2 className="font-display text-lg font-semibold">Direct Studio Email</h2>
              </div>
              <a
                href={`mailto:${s?.contactEmail || 'hello@rexquest.studio'}`}
                className="block text-base font-medium text-[#4D8DFF] hover:text-white transition-colors"
              >
                {s?.contactEmail || 'hello@rexquest.studio'}
              </a>
              <p className="text-sm text-[#A3A8B8] leading-relaxed">
                Use the form to route general, business, collaboration, or game-specific questions
                directly into our studio inbox.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
              <h3 className="font-display text-base font-semibold text-white">Enquiry Categories</h3>
              <ul className="space-y-3 text-sm text-[#A3A8B8]">
                <li>
                  <strong className="text-white font-medium">General Enquiries:</strong> Studio
                  questions, press kits, and community feedback.
                </li>
                <li>
                  <strong className="text-white font-medium">Business Enquiries:</strong>{' '}
                  Publishing, licensing, and commercial discussions.
                </li>
                <li>
                  <strong className="text-white font-medium">Collaboration:</strong> Audio, art, or
                  technical prototyping partnerships.
                </li>
                <li>
                  <strong className="text-white font-medium">Game Support:</strong> Playtest notes
                  and build feedback for active titles.
                </li>
              </ul>
            </div>

            {socialEntries.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">Official Channels</h3>
                <div className="flex flex-wrap gap-3">
                  {socialEntries.map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#181B25] border border-white/10 text-sm text-[#D1D5E2] capitalize hover:border-[#FF6B2C] hover:text-white transition-colors"
                    >
                      {name === 'twitter' ? 'X / Twitter' : name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="p-6 sm:p-8 rounded-xl bg-[#181B25] border border-white/[0.08] space-y-6"
            >
              <h2 className="font-display text-2xl font-bold text-white">Send a Message</h2>

              {submitSuccess && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 flex items-start gap-3 text-sm"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 text-sm"
                >
                  {submitError}
                </div>
              )}

              {/* Honeypot field hidden from human users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#D1D5E2]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    {...register('name')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                    placeholder="Alex Mercer"
                  />
                  {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#D1D5E2]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...register('email')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                    placeholder="alex@example.com"
                  />
                  {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-type" className="block text-sm font-medium text-[#D1D5E2]">
                    Enquiry Type
                  </label>
                  <select
                    id="contact-type"
                    {...register('inquiryType')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                  >
                    <option value="General">General Enquiry</option>
                    <option value="Business">Business Enquiry</option>
                    <option value="Collaboration">Collaboration Opportunity</option>
                    <option value="Game Support">Game-Related Enquiry</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-[#D1D5E2]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    {...register('subject')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                    placeholder="Regarding Ashfall Bastion"
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-400">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#D1D5E2]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  {...register('message')}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                  placeholder="Tell us how we can help..."
                />
                {errors.message && <p className="text-xs text-red-400">{errors.message.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
