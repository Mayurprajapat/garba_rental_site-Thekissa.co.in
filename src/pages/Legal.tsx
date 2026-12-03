import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation, Search } from 'lucide-react';
import Logo from '../components/Logo';
import { Footer } from '../components/Sections';
import { STORE } from '../data/store';
import { getDelivery, listDeliveries, type Delivery } from '../lib/delivery';

export const BUSINESS = {
  name: STORE.name,
  brand: STORE.brand,
  address: STORE.addressLong,
  phone: STORE.phoneDisplay,
  phoneHref: STORE.phoneHref,
  email: STORE.email,
  hours: STORE.hours,
};

function Shell({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#22302a]">
      <header className="sticky top-0 z-30 border-b border-[#e3e0d6] bg-[#f7f6ef]/95 backdrop-blur">
        <div className="container-x flex items-center gap-2.5 py-3">
          <Link to="/" className="flex items-center gap-2.5" aria-label={`${STORE.brand} home`}>
            <Logo className="h-9 w-9" />
            <span className="whitespace-nowrap font-display text-lg text-[#22302a]">{STORE.brand}</span>
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#d9d5c7] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#22302a] transition hover:border-[#22302a] hover:bg-[#f1efe6]"
          >
            <ArrowLeft size={14} /> Back to shop
          </Link>
        </div>
      </header>
      <main className="container-x max-w-3xl py-10 md:py-14">
        <h1 className="font-display font-black text-3xl text-[#22302a] sm:text-4xl">{title}</h1>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6d7368]">Last updated: {updated}</p>
        <div className="mt-6 space-y-5 text-[14.5px] leading-relaxed text-[#3f4a42]">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-2 text-[17px] font-bold text-[#a45c3c]">{children}</h2>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p>{children}</p>;
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function AboutPage() {
  return (
    <Shell title="About Us" updated="October 2026">
      <P>
        <b>{BUSINESS.name}</b> is an online clothing and accessories store based in Indore, India.
        TheKissa is moving to a purchase-only collection. Product listings and prices shown on the
        website reflect the current catalog; please contact us if you need more information before ordering.
      </P>
      <H>Our collection</H>
      <P>We are building a purchase-only collection of clothing and accessories for women and men, with new styles added over time.</P>
      <H>Contact us</H>
      <P>
        {BUSINESS.address}
        <br />
        Phone: <a className="underline font-semibold" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>
        <br />
        Email: <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
        <br />
        Hours: {BUSINESS.hours}
      </P>
    </Shell>
  );
}

export function ContactPage() {
  return (
    <Shell title="Contact Us" updated="October 2026">
      <P>For product, payment, delivery or order questions, contact TheKissa through these channels.</P>
      <H>Store information</H>
      <P>{BUSINESS.address}</P>
      <H>Phone &amp; WhatsApp</H>
      <P>
        <a className="underline font-semibold" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a> — call or WhatsApp “Hi TheKissa.co!”.
      </P>
      <H>Email</H>
      <P>
        <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> — for queries, customer support and formal requests.
      </P>
      <H>Hours</H>
      <P>{BUSINESS.hours}</P>
    </Shell>
  );
}

export function TermsPage() {
  return (
    <Shell title="Terms & Conditions" updated="October 2026">
      <P>
        These terms apply to purchases from {BUSINESS.name} (“TheKissa.co”, “we”). Please review the product details
        and contact us with questions before placing an order.
      </P>
      <H>1. Product information</H>
      <P>Product descriptions, sizes, images and prices are provided with each listing. Contact us to confirm any detail you need before purchase.</P>
      <H>2. Orders &amp; payment</H>
      <Ul
        items={[
          'The online checkout currently accepts full payment through UPI QR.',
          'After payment, submit the transaction reference and payment screenshot so the store can review the payment.',
          'An order is confirmed after the store verifies the payment and availability.',
        ]}
      />
      <H>3. Delivery, cancellations &amp; exchanges</H>
      <P>Delivery, cancellation, refund and exchange terms may depend on the item and order. Contact us to confirm the applicable terms before paying.</P>
      <H>4. Governing law</H>
      <P>These terms are governed by the laws of India. Disputes fall under the jurisdiction of courts in Indore, Madhya Pradesh.</P>
      <H>5. Contact</H>
      <P>
        Questions about these terms: <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> /{' '}
        <a className="underline font-semibold" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>.
      </P>
    </Shell>
  );
}

export function PrivacyPage() {
  return (
    <Shell title="Privacy Policy" updated="October 2026">
      <P>
        {BUSINESS.name} respects your privacy. This policy explains what data we collect, why, and your rights. By
        using our website you consent to this policy.
      </P>
      <H>1. Data we collect</H>
      <Ul
        items={[
          'Contact details you share when placing an order: name, mobile number, email and delivery address.',
          'Order details: items, sizes, quantities, amounts, payment mode, transaction reference and payment proof.',
          'Information you send when contacting us about a product or order.',
        ]}
      />
      <H>2. How we use it</H>
      <Ul
        items={[
          'To review payment details, confirm purchases and arrange order-related support.',
          'To contact you about your order on call, SMS or WhatsApp.',
          'To maintain order records and improve the store. We do not sell your personal data.',
        ]}
      />
      <H>3. Payments</H>
      <P>
        UPI payments are completed in your own UPI app. TheKissa does not ask for your UPI PIN;
        we receive the payment reference and proof you submit for order verification.
      </P>
      <H>4. Data sharing</H>
      <P>
        We share relevant order details with service providers where needed to handle your order,
        and with authorities when legally required.
      </P>
      <H>5. Retention &amp; deletion</H>
      <P>
        Order records may be retained for business and legal requirements. You can contact us to request correction or
        deletion of personal data, subject to records we are required to keep, by emailing{' '}
        <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.
      </P>
      <H>6. Grievance contact</H>
      <P>
        Grievance officer: Support Manager, {BUSINESS.name} (online only · Indore). Email:{' '}
        <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>, Phone:{' '}
        <a className="underline font-semibold" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a>.
      </P>
    </Shell>
  );
}

export function RefundsPage() {
  return (
    <Shell title="Refund & Cancellation Policy" updated="October 2026">
      <P>
        TheKissa sells products for purchase. Please contact us to confirm the cancellation, refund and exchange terms
        that apply to an item before paying. For a payment or order query, contact us at{' '}
        <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or{' '}
        <a className="underline font-semibold" href={BUSINESS.phoneHref}>{BUSINESS.phone}</a> with your Order ID.
      </P>
      <H>Payment review</H>
      <P>Orders are confirmed after the store reviews the submitted UPI payment reference and screenshot. If a payment is duplicated or an order needs attention, contact us with the Order ID and transaction reference.</P>
      <H>Returns and exchanges</H>
      <P>Return and exchange terms are not yet listed for the refreshed clothing catalog. Please ask the store to confirm the terms for your item before completing payment.</P>
    </Shell>
  );
}

export function TrackPage() {
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<Delivery | null | undefined>(undefined);
  const [matches, setMatches] = useState<Delivery[] | null>(null);
  const [msg, setMsg] = useState('');

  const findByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setMatches(null);
    if (!code.trim()) return;
    const d = await getDelivery(code.trim());
    setResult(d);
    if (!d) setMsg('Code not found — please copy it from the SMS/WhatsApp link.');
  };

  const findByPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setResult(undefined);
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length < 10) { setMsg('Please enter a valid 10-digit mobile number.'); return; }
    const all = await listDeliveries();
    const found = all.filter((d) => (d.phone || '').replace(/\D/g, '').slice(-10) === digits);
    setMatches(found);
    if (!found.length) setMsg('No live delivery found for this number — the link arrives on SMS/WhatsApp after dispatch.');
  };

  return (
    <Shell title="Track your delivery" updated="October 2026">
      <P>See how far your delivery partner has reached — live on the map. You get the tracking code on SMS/WhatsApp after dispatch, or enter your mobile number below.</P>
      <div className="grid sm:grid-cols-2 gap-3">
        <form onSubmit={findByCode} className="card p-4">
          <b className="text-[14px] flex items-center gap-1.5"><Search size={14} /> Via tracking code</b>
          <div className="flex gap-2 min-w-0">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. A1B2C3" className="input-pro uppercase min-w-0" maxLength={10} />
            <button className="btn-primary !py-2.5 !px-5 shrink-0 !text-[13px]">Track</button>
          </div>
        </form>
        <form onSubmit={findByPhone} className="card p-4">
          <b className="text-[14px] flex items-center gap-1.5"><Navigation size={14} /> Via mobile number</b>
          <div className="flex gap-2 min-w-0">
            <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile" inputMode="numeric" className="input-pro min-w-0" maxLength={10} />
            <button className="btn-primary !py-2.5 !px-5 shrink-0 !text-[13px]">Find</button>
          </div>
        </form>
      </div>
      {msg && <p className="text-[13px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">{msg}</p>}
      {result && (
        <Link to={`/t/${result.code}`} className="card p-4 flex items-center gap-3 card-shadow">
          <span className="w-10 h-10 rounded-xl grid place-items-center bg-[#641629] text-[#e8c66a] shrink-0"><MapPin size={17} /></span>
          <span className="min-w-0">
            <b className="block text-[14px]">Live delivery · {result.code}</b>
            <span className="text-[12.5px] text-[#6d7368] capitalize">{result.status} · {result.agent} · tap to see the map →</span>
          </span>
        </Link>
      )}
      {!!matches?.length && (
        <div className="space-y-2">
          {matches.map((d) => (
            <Link key={d.code} to={`/t/${d.code}`} className="card p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl grid place-items-center bg-[#641629] text-[#e8c66a] shrink-0"><MapPin size={17} /></span>
              <span className="min-w-0">
                <b className="block text-[14px]">Live delivery · {d.code}</b>
                <span className="text-[12.5px] text-[#6d7368] capitalize">{d.status} · {d.customer} · {d.agent}{d.createdAt ? ` · ${new Date(d.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : ''} · tap to see the map →</span>
              </span>
            </Link>
          ))}
        </div>
      )}
      <P><span className="text-[13px] text-[#6d7368]">Note: live location appears only when the delivery partner has sharing ON on their phone. For help, write to <a className="underline font-semibold" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.</span></P>
    </Shell>
  );
}
