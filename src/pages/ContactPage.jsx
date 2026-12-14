import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, PhoneCall, Send } from 'lucide-react';
import { shopApi } from '../api/shopApi';
import { useShop } from '../context/ShopContext';

export default function ContactPage() {
  const { showToast } = useShop();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Bulk School Lab / STEM Kit Enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await shopApi.submitContact(form);
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: 'Bulk School Lab / STEM Kit Enquiry', message: '' });
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl bg-slate-950 p-8 text-white lg:col-span-5">
          <div>
            <span className="inline-block rounded-full bg-[#d62736] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              ViLab Institutional &amp; Shop Support
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight">
              Let's Equip Your <span className="text-[#ef4444]">STEM &amp; Robotics Lab</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Need institutional quotes, custom hardware bundles, or component compatibility advice? Reach out and our engineering team will reply within 24 hours.
            </p>
          </div>

          <div className="mt-8 space-y-4 text-xs text-slate-300">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[#ef4444]" />
              <span>info@vilab.co.in</span>
            </div>
            <div className="flex items-center gap-3">
              <PhoneCall className="h-4 w-4 text-[#ef4444]" />
              <span>Pan-India School &amp; Maker Support</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-[#ef4444]" />
              <span>Tested Pan-India Hardware Dispatch</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7">
          {sent ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h2 className="mt-4 font-heading text-2xl font-extrabold text-slate-900">Enquiry Received!</h2>
              <p className="mt-2 text-sm text-slate-500">Thank you for contacting ViLab Shop. Our team will reach out shortly.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 rounded-xl bg-[#d62736] px-6 py-3 text-xs font-bold text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-slate-900">Send Us a Message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="vs-float-field">
                  <input
                    type="text"
                    required
                    placeholder=" "
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <label className="vs-float-label">Full Name *</label>
                </div>
                <div className="vs-float-field">
                  <input
                    type="email"
                    required
                    placeholder=" "
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <label className="vs-float-label">Email Address *</label>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="vs-float-field">
                  <input
                    type="tel"
                    placeholder=" "
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                  <label className="vs-float-label">Phone Number</label>
                </div>
                <div className="vs-float-field">
                  <input
                    type="text"
                    placeholder=" "
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                  <label className="vs-float-label">Subject</label>
                </div>
              </div>
              <div className="vs-float-field vs-float-textarea">
                <textarea
                  rows={4}
                  required
                  placeholder=" "
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
                <label className="vs-float-label">Tell us about your requirements *</label>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#d62736] px-6 py-3.5 text-sm font-bold text-white shadow hover:bg-[#b91c1c] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
