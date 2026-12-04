import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { useUIStyle } from '../context/UIStyleContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Newsletter() {
  const { isCushion } = useUIStyle();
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
      className={`py-16 sm:py-20 transition-colors duration-300 ${
        isCushion
          ? 'bg-[#F1E8DF]'
          : 'bg-gradient-to-br from-[#231B16] via-[#1B1613] to-[#171412] border-t border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className={`p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
            isCushion
              ? 'rounded-[2.25rem] cushion-card'
              : 'rounded-2xl border border-[#E8B85B]/25 bg-[#171412]/70'
          }`}
        >
          <div className="lg:col-span-6">
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isCushion ? 'text-[#A46033]' : 'text-[#E8B85B]'
              }`}
            >
              Newsletter · Demo Preview
            </p>
            <h2
              id="newsletter-heading"
              className={`mt-2.5 font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight ${
                isCushion ? 'text-[#382B25]' : 'text-[#FFF8F2]'
              }`}
            >
              Let&apos;s Stay Connected!
            </h2>
            <p
              className={`mt-3 text-sm sm:text-base leading-relaxed max-w-lg ${
                isCushion ? 'text-[#6E5B52]' : 'text-[#FFF8F2]/75'
              }`}
            >
              Get updates on new dishes, special offers and more.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribedEmail ? (
              <div
                role="status"
                className={`p-5 flex items-start gap-3.5 ${
                  isCushion
                    ? 'rounded-2xl cushion-well'
                    : 'rounded-xl bg-[#FFF8F2]/8 border border-[#E8B85B]/45'
                }`}
              >
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    isCushion ? 'text-[#4B6E53]' : 'text-[#E8B85B]'
                  }`}
                  aria-hidden="true"
                />
                <div
                  className={`text-sm ${
                    isCushion ? 'text-[#382B25]' : 'text-[#FFF8F2]/90'
                  }`}
                >
                  <p className="font-semibold">
                    Demo subscription confirmed for {subscribedEmail}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#F5DDA6]/80'
                    }`}
                  >
                    This is a demonstration preview — your email address was not
                    stored on any external server or mailing list.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubscribedEmail(null)}
                    className={`mt-3 text-xs font-semibold underline underline-offset-4 cursor-pointer ${
                      isCushion
                        ? 'text-[#A46033] hover:text-[#382B25]'
                        : 'text-[#E8B85B] hover:text-[#F5DDA6]'
                    }`}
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
                      className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${
                        isCushion ? 'text-[#8C7365]' : 'text-[#F5DDA6]/55'
                      }`}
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
                      className={
                        isCushion
                          ? `w-full pl-11 pr-4 py-3.5 text-sm rounded-2xl cushion-input text-[#382B25] placeholder:text-[#6E5B52]/65 focus:outline-none ${
                              error ? 'border-red-500!' : ''
                            }`
                          : `w-full pl-11 pr-4 py-3.5 text-sm rounded-lg bg-white/8 border text-[#FFF8F2] placeholder:text-[#FFF8F2]/45 transition-colors focus:outline-none focus:bg-white/12 ${
                              error
                                ? 'border-red-400 focus:border-red-400'
                                : 'border-white/18 focus:border-[#E8B85B]'
                            }`
                      }
                    />
                  </div>
                  <motion.button
                    type="submit"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className={`px-7 py-3.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isCushion
                        ? 'rounded-2xl cushion-btn-primary'
                        : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6]'
                    }`}
                  >
                    Subscribe
                  </motion.button>
                </div>

                {error ? (
                  <p
                    id="newsletter-error"
                    role="alert"
                    className={`mt-2.5 text-xs flex items-center gap-1.5 ${
                      isCushion ? 'text-red-700' : 'text-red-300'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                ) : (
                  <p
                    className={`mt-2.5 text-xs ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#FFF8F2]/55'
                    }`}
                  >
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
