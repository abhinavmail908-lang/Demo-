import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Please enter a valid email address (for example, guest@example.com).');
      return;
    }

    setError('');
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="py-16 sm:py-20 bg-gradient-to-br from-[#231B16] via-[#1B1613] to-[#171412] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-[#E8B85B]/25 bg-[#171412]/70 p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E8B85B]">
              Newsletter · Demo Preview
            </p>
            <h2
              id="newsletter-heading"
              className="mt-2.5 font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#FFF8F2] leading-tight"
            >
              Let&apos;s Stay Connected!
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#FFF8F2]/75 leading-relaxed max-w-lg">
              Get updates on new dishes, special offers and more.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribedEmail ? (
              <div
                role="status"
                className="p-5 rounded-xl bg-[#FFF8F2]/8 border border-[#E8B85B]/45 flex items-start gap-3.5"
              >
                <CheckCircle2
                  className="w-5 h-5 text-[#E8B85B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm text-[#FFF8F2]/90">
                  <p className="font-semibold text-[#FFF8F2]">
                    Demo subscription confirmed for {subscribedEmail}
                  </p>
                  <p className="mt-1 text-xs text-[#F5DDA6]/80 leading-relaxed">
                    This is a demonstration preview — your email address was not
                    stored on any external server or mailing list.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubscribedEmail(null)}
                    className="mt-3 text-xs font-semibold text-[#E8B85B] hover:text-[#F5DDA6] underline underline-offset-4 cursor-pointer"
                  >
                    Try another demo email
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <Mail
                      className="w-4 h-4 text-[#F5DDA6]/55 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="newsletter-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'newsletter-error' : undefined}
                      placeholder="Enter your email address"
                      className={`w-full pl-11 pr-4 py-3.5 text-sm rounded-lg bg-white/8 border text-[#FFF8F2] placeholder:text-[#FFF8F2]/45 transition-colors focus:outline-none focus:bg-white/12 ${
                        error
                          ? 'border-red-400 focus:border-red-400'
                          : 'border-white/18 focus:border-[#E8B85B]'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Subscribe
                  </button>
                </div>

                {error ? (
                  <p
                    id="newsletter-error"
                    role="alert"
                    className="mt-2.5 text-xs text-red-300 flex items-center gap-1.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                ) : (
                  <p className="mt-2.5 text-xs text-[#FFF8F2]/55">
                    Demo preview only — emails are validated locally and never
                    stored.
                  </p>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
