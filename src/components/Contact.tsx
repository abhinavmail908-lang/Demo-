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
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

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

    // Simulated demo form confirmation (no backend submission)
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedRecord({
        name: values.name.trim(),
        subject: values.subject.trim(),
      });
      setValues(INITIAL_VALUES);
    }, 550);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#FFF8F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
              Contact Us · Fictional Demo Details
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-serif font-semibold text-[#171412] leading-tight"
              style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
            >
              We&apos;d Love to Hear from You
            </h2>
            <p className="mt-4 text-base text-[#171412]/72 leading-relaxed">
              Have a question about our menu, private family tables, or café
              offerings? Test the interactive contact form below to preview our
              demo inquiry workflow.
            </p>

            <div className="mt-8 space-y-5 pt-7 border-t border-[#171412]/10">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#6B4028]/10 text-[#6B4028] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                    Phone Number (Demo)
                  </h3>
                  <a
                    href={RESTAURANT_CONFIG.contact.phoneHref}
                    className="mt-0.5 block text-sm sm:text-base font-medium text-[#171412] hover:text-[#6B4028] transition-colors tabular-nums"
                  >
                    {RESTAURANT_CONFIG.contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#6B4028]/10 text-[#6B4028] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                    Email Address (Demo)
                  </h3>
                  <a
                    href={RESTAURANT_CONFIG.contact.emailHref}
                    className="mt-0.5 block text-sm sm:text-base font-medium text-[#171412] hover:text-[#6B4028] transition-colors break-all"
                  >
                    {RESTAURANT_CONFIG.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#6B4028]/10 text-[#6B4028] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                    Restaurant Address (Fictional)
                  </h3>
                  <p className="mt-0.5 text-sm sm:text-base text-[#171412]/85 leading-relaxed">
                    {RESTAURANT_CONFIG.contact.fullAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#6B4028]/10 text-[#6B4028] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                    Opening Hours (Demo)
                  </h3>
                  <p className="mt-0.5 text-sm sm:text-base text-[#171412]/85 tabular-nums">
                    {RESTAURANT_CONFIG.contact.openingHoursFull}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Validated Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-white rounded-2xl border border-[#171412]/10 p-6 sm:p-8 lg:p-9 shadow-[0_14px_38px_rgba(23,20,18,0.06)]"
          >
            <AnimatePresence mode="wait">
              {submittedRecord ? (
                <motion.div
                  key="contact-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  role="status"
                  className="py-8 text-center"
                >
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#171412] text-[#E8B85B] flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-[#171412]">
                    Demo Submission Confirmed
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#171412]/75 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="font-semibold text-[#171412]">{submittedRecord.name}</span>. Your
                    demo inquiry regarding{' '}
                    <span className="font-medium text-[#6B4028]">
                      &ldquo;{submittedRecord.subject}&rdquo;
                    </span>{' '}
                    passed validation cleanly.
                  </p>
                  <p className="mt-3 text-xs text-[#171412]/58 max-w-md mx-auto leading-relaxed">
                    Because Demo Resto is a fictional demonstration website with
                    no connected restaurant backend, no real message or email
                    was transmitted.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="mt-7 px-6 py-3 text-sm font-semibold text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028] rounded-lg transition-colors cursor-pointer"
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
                  <div className="pb-2 border-b border-[#171412]/8">
                    <h3 className="font-serif text-2xl font-semibold text-[#171412]">
                      Send a Message
                    </h3>
                    <p className="mt-1 text-xs text-[#171412]/60">
                      Demo inquiry form — validates fields locally without
                      sending data to a real restaurant.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#171412]/75 mb-2"
                      >
                        Name <span className="text-[#6B4028]">*</span>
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
                        className={`w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white ${
                          errors.name
                            ? 'border-red-600 focus:border-red-600'
                            : 'border-[#171412]/15 focus:border-[#6B4028]'
                        }`}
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

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#171412]/75 mb-2"
                      >
                        Email <span className="text-[#6B4028]">*</span>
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
                        className={`w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white ${
                          errors.email
                            ? 'border-red-600 focus:border-red-600'
                            : 'border-[#171412]/15 focus:border-[#6B4028]'
                        }`}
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
                    {/* Optional Phone */}
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#171412]/75 mb-2"
                      >
                        Phone Number{' '}
                        <span className="normal-case font-normal text-[#171412]/45">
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
                        className={`w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white tabular-nums ${
                          errors.phone
                            ? 'border-red-600 focus:border-red-600'
                            : 'border-[#171412]/15 focus:border-[#6B4028]'
                        }`}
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

                    {/* Subject */}
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#171412]/75 mb-2"
                      >
                        Subject <span className="text-[#6B4028]">*</span>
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
                        className={`w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white ${
                          errors.subject
                            ? 'border-red-600 focus:border-red-600'
                            : 'border-[#171412]/15 focus:border-[#6B4028]'
                        }`}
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

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#171412]/75 mb-2"
                    >
                      Message <span className="text-[#6B4028]">*</span>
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
                      className={`w-full px-4 py-3 text-sm rounded-lg bg-[#FFF8F2]/60 border text-[#171412] placeholder:text-[#171412]/40 transition-colors focus:outline-none focus:bg-white resize-y ${
                        errors.message
                          ? 'border-red-600 focus:border-red-600'
                          : 'border-[#171412]/15 focus:border-[#6B4028]'
                      }`}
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
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] disabled:opacity-70 active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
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
                    </button>
                    <span className="text-xs text-[#171412]/52">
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
