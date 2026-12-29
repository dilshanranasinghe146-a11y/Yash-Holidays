import React, { useEffect, useRef, useState } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Phone,
  Mail,
  Copy,
  Check,
  Plane,
  Compass,
  FileCheck,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { WhatsAppIcon } from './TravelUI';

export const buildWhatsAppUrl = (plainText) =>
  `https://api.whatsapp.com/send?phone=94775841144&text=${encodeURIComponent(plainText)}`;

export const buildMailtoUrl = (subject, plainText) =>
  `mailto:yashholidays.lk@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainText)}`;

const QUICK_PROMPTS = [
  { id: 'prices', label: 'All 8 Tour Prices' },
  { id: 'thailand', label: 'Thailand 5D/4N' },
  { id: 'malaysia', label: 'Malaysia 5D/4N' },
  { id: 'bali', label: 'Bali 6D/5N' },
  { id: 'visa', label: 'Visit Visas' },
  { id: 'flights', label: 'Air Tickets' },
];

export const LiveChatWidget = ({
  isOpen,
  setIsOpen,
  incomingInquiry,
  clearIncomingInquiry,
  destinations = [],
  visaCountries = [],
  handleSelectCountry,
  navigateToTab,
  hotlinePhone = '011 231 2093',
  officialEmail = 'yashholidays.lk@gmail.com',
}) => {
  const [inputVal, setInputVal] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Ayubowan! Welcome to Yash Holidays Pvt Ltd (Boralesgamuwa).\n\nAsk about our 2026 outbound tour prices, visit visas, or lowest air ticket fares — or tap any quick topic below:',
      whatsappText:
        'Hello Yash Holidays! I visited your website and would like assistance planning my trip.',
    },
  ]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll chat thread to latest message
  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Focus input on desktop when opened
  useEffect(() => {
    if (isOpen && window.innerWidth >= 768) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  // Handle form/button inquiries routed into the Live Chat Widget
  useEffect(() => {
    if (!incomingInquiry) return;
    const { title, message } = incomingInquiry;
    const msgId = `inq-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `${msgId}-user`,
        sender: 'user',
        text: message,
      },
      {
        id: `${msgId}-bot`,
        sender: 'bot',
        title: title || 'Your Quote Request Is Ready!',
        text: 'We have prepared your complete inquiry details above. Choose how you would like to connect with our Boralesgamuwa travel specialists right now:',
        whatsappText: message,
        showDeliveryActions: true,
      },
    ]);
    setIsOpen(true);
    if (clearIncomingInquiry) clearIncomingInquiry();
  }, [incomingInquiry, clearIncomingInquiry, setIsOpen]);

  const generateSmartReply = (rawQuery) => {
    const q = rawQuery.toLowerCase().trim();

    // 1. Check if asking for all tour prices / packages overview
    if (
      q === 'all 8 tour prices' ||
      q.includes('all tour') ||
      q.includes('all package') ||
      q.includes('price list') ||
      q === 'prices' ||
      q === 'packages'
    ) {
      const lines = destinations
        .map((d) => `• ${d.country} (${d.duration}): From ${d.priceFrom}`)
        .join('\n');
      return {
        title: '2026 All-Inclusive Outbound Tour Packages (From Colombo)',
        text: `${lines}\n\nAll rates are per person (Twin Share) including return flights, hotels with breakfast, airport transfers & guided sightseeing.`,
        whatsappText:
          'Hello Yash Holidays! Please share your latest 2026 outbound tour package brochures and seasonal offers from Colombo.',
        actionBtn: {
          label: 'Customize a Tour Package',
          onClick: () => {
            setIsOpen(false);
            navigateToTab('home', 'customizer');
          },
        },
        showDeliveryActions: true,
      };
    }

    // 2. Match any specific destination (Bali, Thailand, Malaysia, Singapore, Vietnam, Maldives, India, Azerbaijan)
    const matchedDest = destinations.find(
      (d) =>
        q.includes(d.id) ||
        q.includes(d.name.toLowerCase()) ||
        q.includes(d.country.toLowerCase().split(',')[0])
    );
    if (matchedDest) {
      const incList = (matchedDest.inclusions || []).slice(0, 4).map((inc) => `✓ ${inc}`).join('\n');
      return {
        title: `${matchedDest.country} — ${matchedDest.duration}`,
        text: `Starting From: ${matchedDest.priceFrom} (${matchedDest.packageBasis || 'Per Person • Twin Share'})\nRoute: ${matchedDest.flightRoute}\nVisa: ${matchedDest.visaInfo || 'Full Visa Assistance Included'}\n\n${incList}`,
        whatsappText: `Hello Yash Holidays! I would like the full day-by-day itinerary and best quotation for ${matchedDest.country} (${matchedDest.duration} — Starting from ${matchedDest.priceFrom}).`,
        actionBtn: {
          label: `View ${matchedDest.country} Package`,
          onClick: () => {
            handleSelectCountry(matchedDest.id);
            setIsOpen(false);
            navigateToTab('home', 'holiday-corridors');
          },
        },
        showDeliveryActions: true,
      };
    }

    // 3. Match any specific Visa country or general Visa query
    const matchedVisa = visaCountries.find(
      (v) =>
        q.includes(v.id) ||
        q.includes(v.country.toLowerCase().split(' ')[0]) ||
        (v.id === 'uk' && (q.includes('uk') || q.includes('england') || q.includes('london'))) ||
        (v.id === 'us' && (q.includes('usa') || q.includes('america'))) ||
        (v.id === 'newzealand' && (q.includes('new zealand') || q.includes('nz')))
    );
    if (matchedVisa || q.includes('visa')) {
      if (matchedVisa) {
        return {
          title: `${matchedVisa.country} Visit Visa Assistance`,
          text: `Category: ${matchedVisa.visaType}\nProcessing Time: ${matchedVisa.processingTime}\nValidity: ${matchedVisa.stayValidity}\n\nOur Boralesgamuwa Visa Desk handles document auditing, cover letters, appointment booking & flight/hotel itineraries.`,
          whatsappText: `Hello Yash Holidays Visa Desk! I need assistance applying for a ${matchedVisa.country} Visit Visa (${matchedVisa.visaType}). Please share the checklist and fees.`,
          actionBtn: {
            label: `Open ${matchedVisa.country} Checklist`,
            onClick: () => {
              setIsOpen(false);
              navigateToTab('visa');
            },
          },
          showDeliveryActions: true,
        };
      }
      return {
        title: 'Global Visit Visa Specialists (10+ Countries)',
        text: 'We process high-approval Visit Visas for Canada, UK, New Zealand, USA, Japan, China, Malaysia, Thailand, Vietnam & India — including financial file auditing, embassy cover letters & VFS appointments.',
        whatsappText:
          'Hello Yash Holidays Visa Desk! I would like to consult with a specialist regarding a Visit Visa application.',
        actionBtn: {
          label: 'Explore Visit Visa Checklists',
          onClick: () => {
            setIsOpen(false);
            navigateToTab('visa');
          },
        },
        showDeliveryActions: true,
      };
    }

    // 4. Air Tickets / Flights query
    if (
      q.includes('ticket') ||
      q.includes('flight') ||
      q.includes('fare') ||
      q.includes('airline') ||
      q.includes('multi-city') ||
      q.includes('student')
    ) {
      return {
        title: 'Worldwide Air Ticketing Desk',
        text: 'We offer special agency consolidator fares, student extra-baggage deals (up to 45kg–50kg), Round Trip, One Way & Multi-City itineraries on SriLankan Airlines, Emirates, Qatar Airways, Singapore Airlines, Malaysia Airlines & more.',
        whatsappText: `Hello Yash Holidays Air Ticketing Desk! Please share your lowest airfare quote for: ${rawQuery}`,
        actionBtn: {
          label: 'Open Flight Fare Builder',
          onClick: () => {
            setIsOpen(false);
            navigateToTab('airtickets');
          },
        },
        showDeliveryActions: true,
      };
    }

    // 5. Office Location / Contact / Hours
    if (
      q.includes('address') ||
      q.includes('office') ||
      q.includes('where') ||
      q.includes('phone') ||
      q.includes('call') ||
      q.includes('contact') ||
      q.includes('boralesgamuwa')
    ) {
      return {
        title: 'Yash Holidays Boralesgamuwa Office',
        text: `Address: 276A/2E, Dehiwala Road, Boralesgamuwa, Sri Lanka\nDirect Hotline: ${hotlinePhone}\n24/7 WhatsApp: +94 77 584 1144\nEmail: ${officialEmail}`,
        whatsappText: `Hello Yash Holidays! Message from website chat: ${rawQuery}`,
        actionBtn: {
          label: 'View Office Map & Contact Page',
          onClick: () => {
            setIsOpen(false);
            navigateToTab('contact');
          },
        },
        showDeliveryActions: true,
      };
    }

    // 6. General / Custom customer message
    return {
      title: 'Message Ready for Travel Specialist',
      text: 'Thank you for your message! Tap WhatsApp or Email below to send your exact request directly to our live travel consultant at Yash Holidays (+94 77 584 1144), or call 011 231 2093 for immediate assistance.',
      whatsappText: `Hello Yash Holidays!\n\nInquiry from Website Live Chat:\n"${rawQuery}"\n\nPlease assist me with details and pricing.`,
      showDeliveryActions: true,
    };
  };

  const handleSendText = (customText) => {
    const clean = (typeof customText === 'string' ? customText : inputVal).trim();
    if (!clean) return;

    const reply = generateSmartReply(clean);
    const nowId = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${nowId}`, sender: 'user', text: clean },
      { id: `b-${nowId}`, sender: 'bot', ...reply },
    ]);
    if (typeof customText !== 'string') {
      setInputVal('');
    }
  };

  const handleCopy = async (id, textToCopy) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback copy via textarea
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button (Desktop & Mobile above quick bar) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Yash Holidays Live Chat Box"
          title="Chat with Yash Holidays Travel Desk"
          className="fixed bottom-[4.9rem] min-[1101px]:bottom-6 right-3.5 min-[1101px]:right-6 z-40 inline-flex items-center gap-2.5 px-3.5 min-[1101px]:px-4 py-2.5 min-[1101px]:py-3 min-h-[46px] rounded-full bg-[var(--coral)] hover:bg-[var(--coral-hover)] text-white font-semibold text-xs min-[1101px]:text-sm shadow-[0_8px_24px_rgba(20,50,74,0.22)] transition-all hover:-translate-y-0.5"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#4ADE80]" />
          </span>
          <MessageCircle className="w-4 h-4 min-[1101px]:w-5 min-[1101px]:h-5 shrink-0" aria-hidden="true" />
          <span>Live Chat</span>
        </button>
      )}

      {/* Interactive Live Chat Drawer / Box */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Yash Holidays Live Travel Chat"
          className="fixed bottom-[4.75rem] min-[1101px]:bottom-6 right-3 left-3 sm:left-auto sm:right-5 min-[1101px]:right-6 z-50 sm:w-[390px] max-h-[76dvh] min-[1101px]:max-h-[600px] rounded-2xl bg-white border border-[var(--sky-200)] shadow-[0_12px_42px_rgba(20,50,74,0.22)] flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="bg-[var(--ocean-700)] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[var(--sky-200)]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif text-sm sm:text-base font-bold text-white truncate">
                    Yash Holidays Desk
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-[#4ADE80] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-[11px] text-[var(--sky-100)] truncate">
                  Instant Prices, Visas &amp; WhatsApp Concierge
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href="tel:0112312093"
                title="Call 011 231 2093"
                aria-label="Call Yash Holidays Hotline 011 231 2093"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Live Chat"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[var(--mist)] modal-scroll"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-[var(--ocean-700)] text-white rounded-br-sm'
                      : 'bg-white text-[var(--ink)] border border-[var(--sky-200)] rounded-bl-sm'
                  }`}
                >
                  {m.title && (
                    <p className="font-bold text-[var(--ocean-700)] mb-1 text-xs sm:text-[13px]">
                      {m.title}
                    </p>
                  )}
                  <p>{m.text}</p>

                  {m.actionBtn && (
                    <button
                      type="button"
                      onClick={m.actionBtn.onClick}
                      className="mt-2.5 w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--sky-100)] hover:bg-[var(--sky-200)] text-[var(--ocean-700)] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{m.actionBtn.label}</span>
                    </button>
                  )}

                  {m.showDeliveryActions && m.whatsappText && (
                    <div className="mt-2.5 pt-2.5 border-t border-[var(--sky-100)] space-y-1.5">
                      <a
                        href={buildWhatsAppUrl(m.whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-coral w-full min-h-[40px] py-2 px-3 text-xs"
                      >
                        <WhatsAppIcon className="w-4 h-4 shrink-0" />
                        <span>Send on WhatsApp (+94 77 584 1144)</span>
                      </a>

                      <div className="grid grid-cols-2 gap-1.5">
                        <a
                          href={buildMailtoUrl('Yash Holidays Travel Inquiry', m.whatsappText)}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--sky-200)] bg-[var(--mist)] hover:bg-[var(--sky-100)] text-[var(--ink)] font-semibold text-[11px] inline-flex items-center justify-center gap-1 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-[var(--ocean-500)] shrink-0" aria-hidden="true" />
                          <span>Email Desk</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopy(m.id, m.whatsappText)}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--sky-200)] bg-[var(--mist)] hover:bg-[var(--sky-100)] text-[var(--ink)] font-semibold text-[11px] inline-flex items-center justify-center gap-1 transition-colors"
                        >
                          {copiedId === m.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                              <span className="text-[#15803D]">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[var(--ocean-500)] shrink-0" aria-hidden="true" />
                              <span>Copy Text</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Prompt Chips */}
            <div className="pt-1 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp.id}
                  type="button"
                  onClick={() => handleSendText(qp.label)}
                  className="px-2.5 py-1.5 min-h-[32px] rounded-lg bg-white hover:bg-[var(--sky-100)] border border-[var(--sky-200)] hover:border-[var(--ocean-500)] text-[11px] font-semibold text-[var(--ocean-700)] transition-colors"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendText();
            }}
            className="p-2.5 bg-white border-t border-[var(--sky-200)] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask tour prices, visas, or type message..."
              aria-label="Type your travel message"
              className="travel-input flex-1 px-3 py-2 text-xs sm:text-sm min-h-[42px]"
            />
            <button
              type="submit"
              aria-label="Send chat message"
              className="inline-flex items-center justify-center h-[42px] w-11 rounded-[10px] bg-[var(--coral)] hover:bg-[var(--coral-hover)] text-white shadow-sm transition-colors shrink-0"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
