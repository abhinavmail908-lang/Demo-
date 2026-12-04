import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const phoneHref = `tel:${publicData.phone.replace(/[^+\d]/g, '')}`;
  const emailHref = `mailto:${publicData.email}`;
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    subject: string;
  } | null>(null);

  const validate = (data: ContactFormValues): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};

    if (!data.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    } else if (data.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }

    if (!data.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(data.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (data.phone.trim() && !/^[+\d\s()-]{7,20}$/.test(data.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number or leave blank.';
    }

    if (!data.subject.trim()) {
      nextErrors.subject = 'Please add a subject for your inquiry.';
    }

    if (!data.message.trim()) {
      nextErrors.message = 'Please write your message.';
    } else if (data.message.trim().length < 10) {
      nextErrors.message = 'Please share at least 10 characters in your message.';
    }

    return nextErrors;
  };

  const handleFieldChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedRecord({
        name: values.name.trim(),
        subject: values.subject.trim(),
      });
      setValues(INITIAL_VALUES);
    }, 550);
  };

  const inputClass = (hasError: boolean) =>
    isCushion
      ? `w-full px-4 py-3 text-sm rounded-2xl cushion-input text-[#382B25] placeholder:text-[#6E5B52]/60 focus:outline-none ${
          hasError ? 'border-red-500!' : ''
        }`
      : `w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white ${
          hasError
            ? 'border-red-600 focus:border-red-600'
            : 'border-[#171412]/15 focus:border-[#6B4028]'
        }`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`py-20 sm:py-24 lg:py-28 transition-colors duration-300 ${
        isCushion ? 'bg-[#F7F1EB]' : 'bg-[#FFF8F2]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="lg:col-span-5"
          >
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
              }`}
            >
              Contact Us · Fictional Demo Details
            </p>
            <h2
              id="contact-heading"
              className={`mt-3 font-serif font-semibold leading-tight ${
                isCushion ? 'text-[#382B25]' : 'text-[#171412]'
              }`}
              style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
            >
              We&apos;d Love to Hear from You
            </h2>
            <p
              className={`mt-4 text-base leading-relaxed ${
                isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/72'
              }`}
            >
              Have a question about our menu, private family tables, or café
              offerings? Test the interactive contact form below to preview our
              demo inquiry workflow.
            </p>

            <div
              className={`mt-8 space-y-4 ${
                isCushion ? '' : 'pt-7 border-t border-[#171412]/10 space-y-5'
              }`}
            >
              {[
                {
                  icon: <Phone className="w-4 h-4" aria-hidden="true" />,
                  tint: 'bg-[#F5E3D2] text-[#A46033]',
                  label: 'Phone Number (Demo)',
                  content: (
                    <a
                      href={phoneHref}
                      className={`mt-0.5 block text-sm sm:text-base font-medium transition-colors tabular-nums ${
                        isCushion
                          ? 'text-[#382B25] hover:text-[#A46033]'
                          : 'text-[#171412] hover:text-[#6B4028]'
                      }`}
                    >
                      {publicData.phone}
                    </a>
                  ),
                },
                {
                  icon: <Mail className="w-4 h-4" aria-hidden="true" />,
                  tint: 'bg-[#DFE9E1] text-[#4B6E53]',
                  label: 'Email Address (Demo)',
                  content: (
                    <a
                      href={emailHref}
                      className={`mt-0.5 block text-sm sm:text-base font-medium transition-colors break-all ${
                        isCushion
                          ? 'text-[#382B25] hover:text-[#A46033]'
                          : 'text-[#171412] hover:text-[#6B4028]'
                      }`}
                    >
                      {publicData.email}
                    </a>
                  ),
                },
                {
                  icon: <MapPin className="w-4 h-4" aria-hidden="true" />,
                  tint: 'bg-[#F3E1DA] text-[#8B5A48]',
                  label: 'Restaurant Address (Fictional)',
                  content: (
                    <p
                      className={`mt-0.5 text-sm sm:text-base leading-relaxed ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]/85'
                      }`}
                    >
                      {publicData.address}
                    </p>
                  ),
                },
                {
                  icon: <Clock className="w-4 h-4" aria-hidden="true" />,
                  tint: 'bg-[#EAE4F0] text-[#6A5A78]',
                  label: 'Opening Hours (Demo)',
                  content: (
                    <p
                      className={`mt-0.5 text-sm sm:text-base tabular-nums ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]/85'
                      }`}
                    >
                      {publicData.openingHoursSummary}
                    </p>
                  ),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className={`flex items-start gap-3.5 ${
                    isCushion ? 'p-4 rounded-2xl cushion-card' : ''
                  }`}
                >
                  <div
                    className={`w-10 h-10 flex items-center justify-center shrink-0 ${
                      isCushion
                        ? `rounded-xl ${row.tint} border border-white/80`
                        : 'rounded-lg bg-[#6B4028]/10 text-[#6B4028]'
                    }`}
                  >
                    {row.icon}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`font-sans text-xs font-semibold uppercase tracking-wider ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/55'
                      }`}
                    >
                      {row.label}
                    </h3>
                    {row.content}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Validated Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 210, damping: 24, delay: 0.08 }}
            className={`lg:col-span-7 p-6 sm:p-8 lg:p-9 ${
              isCushion
                ? 'rounded-[2rem] cushion-card'
                : 'bg-white rounded-2xl border border-[#171412]/10 shadow-[0_14px_38px_rgba(23,20,18,0.06)]'
            }`}
          >
            <AnimatePresence mode="wait">
              {submittedRecord ? (
                <motion.div
                  key="contact-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  role="status"
                  className="py-8 text-center"
                >
                  <div
                    className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center ${
                      isCushion
                        ? 'bg-[#DFE9E1] text-[#3F6347] border border-white'
                        : 'bg-[#171412] text-[#E8B85B]'
                    }`}
                  >
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3
                    className={`mt-5 font-serif text-2xl font-semibold ${
                      isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                    }`}
                  >
                    Demo Submission Confirmed
                  </h3>
                  <p
                    className={`mt-3 text-sm sm:text-base max-w-md mx-auto leading-relaxed ${
                      isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                    }`}
                  >
                    Thank you,{' '}
                    <span className="font-semibold">{submittedRecord.name}</span>. Your
                    demo inquiry regarding{' '}
                    <span className={isCushion ? 'font-medium text-[#A46033]' : 'font-medium text-[#6B4028]'}>
                      &ldquo;{submittedRecord.subject}&rdquo;
                    </span>{' '}
                    passed validation cleanly.
                  </p>
                  <p
                    className={`mt-3 text-xs max-w-md mx-auto leading-relaxed ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/58'
                    }`}
                  >
                    Because Demo Resto is a fictional demonstration website with
                    no connected restaurant backend, no real message or email
                    was transmitted.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className={`mt-7 px-6 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                      isCushion
                        ? 'rounded-2xl cushion-btn-primary'
                        : 'rounded-lg text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028]'
                    }`}
                  >
                    Send Another Demo Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div
                    className={`pb-3 border-b ${
                      isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
                    }`}
                  >
                    <h3
                      className={`font-serif text-2xl font-semibold ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                      }`}
                    >
                      Send a Message
                    </h3>
                    <p
                      className={`mt-1 text-xs ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/60'
                      }`}
                    >
                      Demo inquiry form — validates fields locally without
                      sending data to a real restaurant.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                          isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                        }`}
                      >
                        Name <span className={isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'}>*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        placeholder="Your full name"
                        className={inputClass(Boolean(errors.name))}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-700 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                          isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                        }`}
                      >
                        Email <span className={isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'}>*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        placeholder="you@example.com"
                        className={inputClass(Boolean(errors.email))}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-700 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                          isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                        }`}
                      >
                        Phone Number{' '}
                        <span className="normal-case font-normal opacity-60">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                        placeholder="+91 90000 00000"
                        className={`${inputClass(Boolean(errors.phone))} tabular-nums`}
                      />
                      {errors.phone && (
                        <p
                          id="contact-phone-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-700 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                          isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                        }`}
                      >
                        Subject <span className={isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'}>*</span>
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        value={values.subject}
                        onChange={(e) => handleFieldChange('subject', e.target.value)}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={
                          errors.subject ? 'contact-subject-error' : undefined
                        }
                        placeholder="Table inquiry, menu question, or feedback"
                        className={inputClass(Boolean(errors.subject))}
                      />
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-700 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                        isCushion ? 'text-[#5A483F]' : 'text-[#171412]/75'
                      }`}
                    >
                      Message <span className={isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'}>*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      placeholder="Write your message here..."
                      className={`${inputClass(Boolean(errors.message))} resize-y`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-700 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <motion.button
                      type="submit"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      disabled={isSubmitting}
                      className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold disabled:opacity-70 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        isCushion
                          ? 'rounded-2xl cushion-btn-primary'
                          : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6]'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Submit Message</span>
                        </>
                      )}
                    </motion.button>
                    <span
                      className={`text-xs ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/52'
                      }`}
                    >
                      Demo form only · No external message is sent
                    </span>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
