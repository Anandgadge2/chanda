'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Landmark,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
  Play,
  Pause,
  FileCheck2,
  History,
  Lock,
  Trees,
  Factory,
  HeartHandshake,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useTranslation } from '../LanguageContext';
import HeroThreeBackdrop from './HeroThreeBackdrop';

const SLIDE_DURATION = 6000; // 6 seconds per slide

const CHANDRAPUR_BANNERS = [
  {
    id: 'collectorate',
    image: '/images/chandrapur_collectorate.jpg',
    shortLabelMr: 'जिल्हा मुख्यालय',
    shortLabelEn: 'District HQ',
    numeralMr: '०१',
    numeralEn: '01',
    badgeMr: 'जिल्हा मुख्यालय • MLRC १९६६',
    badgeEn: 'District HQ • MLRC 1966',
    headlineTopMr: 'जिल्हाधिकारी कार्यालय, चंद्रपूर',
    headlineAccentMr: 'डिजिटल भू-अभिलेख पोर्टल',
    headlineTopEn: 'District Collectorate Chandrapur',
    headlineAccentEn: 'Digital Land Governance',
    descMr: '१९५० मूळ हक्कनोंदी साखळी व ४२,०००+ भूखंडांचे पारदर्शक डिजिटल संनियंत्रण.',
    descEn: '1950 baseline title provenance verification & transparent oversight across 42,000+ parcels.',
    primaryCtaMr: 'महसूल अभिलेख शोधा',
    primaryCtaEn: 'Search Revenue Records',
    primaryHref: '/parcels',
    pillars: [
      { icon: ShieldCheck, titleMr: 'सुरक्षित', titleEn: 'Secure', subMr: 'शासकीय प्रमाणित अभिलेख', subEn: 'Govt verified records' },
      { icon: History, titleMr: '१९५० साखळी', titleEn: '1950 Trace', subMr: 'मूळ मालकी पडताळणी', subEn: 'Baseline title audit' },
      { icon: FileCheck2, titleMr: 'कागदविरहित', titleEn: 'Paperless', subMr: 'तत्काळ डिजिटल ७/१२', subEn: 'Instant digital 7/12' },
    ],
  },
  {
    id: 'collectorate-bhavan',
    image: '/images/chandrapur_collectorate_bhavan.jpg',
    shortLabelMr: 'प्रशासकीय संकुल',
    shortLabelEn: 'Collectorate Campus',
    numeralMr: '०२',
    numeralEn: '02',
    badgeMr: 'मुख्य प्रशासकीय संकुल',
    badgeEn: 'Main Bhavan • Apex HQ',
    headlineTopMr: 'जिल्हाधिकारी मुख्य संकुल',
    headlineAccentMr: 'महसूल व न्यायिक समन्वय',
    headlineTopEn: 'Collectorate Main Campus',
    headlineAccentEn: 'Revenue & Judicial Hub',
    descMr: 'जिल्हादंडाधिकारी, SDO व तहसीलदार कार्यालयांचे एकात्मिक महसूल नियंत्रण केंद्र.',
    descEn: 'Unified revenue headquarters coordinating magisterial oversight & SDO/Tehsildar courts.',
    primaryCtaMr: 'डॅशबोर्ड पहा',
    primaryCtaEn: 'View Dashboard',
    primaryHref: '/dashboard',
    pillars: [
      { icon: Landmark, titleMr: '१५ तालुके', titleEn: '15 Talukas', subMr: 'संपूर्ण जिल्हा संनियंत्रण', subEn: 'District-wide oversight' },
      { icon: Lock, titleMr: 'वैधानिक अचूकता', titleEn: 'Statutory', subMr: 'MLRC १९६६ अंतर्गत', subEn: 'Under MLRC 1966' },
      { icon: FileCheck2, titleMr: 'प्रपत्र-३ अहवाल', titleEn: 'Prapatra-3', subMr: 'स्वयंचलित ऑडिट पुस्तिका', subEn: 'Automated audit export' },
    ],
  },
  {
    id: 'fort',
    image: '/images/chandrapur_fort.jpg',
    shortLabelMr: 'चांदा किल्ला',
    shortLabelEn: 'Chanda Fort',
    numeralMr: '०३',
    numeralEn: '03',
    badgeMr: 'ऐतिहासिक वारसा • गोंड साम्राज्य',
    badgeEn: 'Historic Heritage • Gond Dynasty',
    headlineTopMr: 'चांदा किल्ला व तटबंदी',
    headlineAccentMr: 'ऐतिहासिक भू-सीमा जतन',
    headlineTopEn: 'Historic Chanda Fort',
    headlineAccentEn: 'Sovereign Boundary Vault',
    descMr: '१६ व्या शतकातील पुरातन शासकीय भू-सीमांचे व ऐतिहासिक मालमत्तांचे वैधानिक संरक्षण.',
    descEn: 'Statutory preservation of 16th-century sovereign boundaries & heritage cadastral maps.',
    primaryCtaMr: 'ऐतिहासिक भूखंड पहा',
    primaryCtaEn: 'View Historic Parcels',
    primaryHref: '/parcels?taluka=chandrapur',
    pillars: [
      { icon: Compass, titleMr: 'GIS मोजणी', titleEn: 'GIS Mapped', subMr: 'अचूक गट व सर्व्हे क्र.', subEn: 'Exact Gat & Survey No.' },
      { icon: History, titleMr: 'जुने उतारे', titleEn: 'Old Archives', subMr: 'रॅक व गठ्ठा समन्वय', subEn: 'Rack & bundle linked' },
      { icon: ShieldCheck, titleMr: 'वारसा संरक्षण', titleEn: 'Protected', subMr: 'अतिक्रमण प्रतिबंधित', subEn: 'Encroachment guarded' },
    ],
  },
  {
    id: 'tadoba',
    image: '/images/tadoba_reserve.jpg',
    shortLabelMr: 'ताडोबा वनसंपदा',
    shortLabelEn: 'Tadoba Reserve',
    numeralMr: '०४',
    numeralEn: '04',
    badgeMr: 'वनजमीन व गायरान संरक्षण',
    badgeEn: 'Forest & Gairan Protection',
    headlineTopMr: 'ताडोबा-अंधारी वनसंपदा',
    headlineAccentMr: 'वन व गायरान जमीन सुरक्षा',
    headlineTopEn: 'Tadoba-Andhari Reserve',
    headlineAccentEn: 'Forest & Gairan Shield',
    descMr: 'राखीव वन महसूल हक्क, गायरान जमीन संरक्षण व इको-सेन्सिटिव्ह क्षेत्र संनियंत्रण.',
    descEn: 'Reserved forest revenue rights, gairan grazing land protection & eco-sensitive oversight.',
    primaryCtaMr: 'वन व गायरान अभिलेख',
    primaryCtaEn: 'Forest & Gairan Records',
    primaryHref: '/parcels',
    pillars: [
      { icon: Trees, titleMr: 'वनसंवर्धन', titleEn: 'Eco-Guard', subMr: 'राखीव वनजमीन नोंद', subEn: 'Reserved forest tracking' },
      { icon: ShieldCheck, titleMr: 'कलम ५०-५४', titleEn: 'Sec 50-54', subMr: 'गायरान अतिक्रमण रोख', subEn: 'Gairan encroachment check' },
      { icon: FileCheck2, titleMr: 'शासन जमा', titleEn: 'Govt Vested', subMr: 'त्वरित पुनर्प्राप्ती आदेश', subEn: 'Rapid repossession logs' },
    ],
  },
  {
    id: 'mahakali',
    image: '/images/mahakali_temple.jpg',
    shortLabelMr: 'महाकाली मंदिर',
    shortLabelEn: 'Mahakali Temple',
    numeralMr: '०५',
    numeralEn: '05',
    badgeMr: 'धार्मिक व देवस्थान इनाम जमीन',
    badgeEn: 'Devasthan Inam Land',
    headlineTopMr: 'श्री महाकाली देवस्थान',
    headlineAccentMr: 'इनाम वर्ग-३ हक्क संरक्षण',
    headlineTopEn: 'Shree Mahakali Temple Trust',
    headlineAccentEn: 'Devasthan Inam Governance',
    descMr: 'देवस्थान इनाम वर्ग-३ हक्कनोंदी व सार्वजनिक विश्वस्त भूखंडांचे पारदर्शक व्यवस्थापन.',
    descEn: 'Transparent Devasthan Class-3 inam title governance & public utility land management.',
    primaryCtaMr: 'देवस्थान नोंदी पहा',
    primaryCtaEn: 'Devasthan Land Records',
    primaryHref: '/parcels?taluka=chandrapur',
    pillars: [
      { icon: Lock, titleMr: 'हस्तांतरण बंदी', titleEn: 'Non-Alienable', subMr: 'अनधिकृत विक्रीस प्रतिबंध', subEn: 'Transfer strictly barred' },
      { icon: ShieldCheck, titleMr: 'न्यास नियंत्रण', titleEn: 'Trust Audit', subMr: 'स्पष्ट विश्वस्त मालकी', subEn: 'Verified trust title' },
      { icon: FileCheck2, titleMr: 'फेरफार तपासणी', titleEn: 'Mutation Check', subMr: 'पोकळीस्त नोंदी शोध', subEn: 'Hollow entry detection' },
    ],
  },
  {
    id: 'ballarpur',
    image: '/images/ballarpur_industrial.jpg',
    shortLabelMr: 'बल्लारपूर औद्योगिक',
    shortLabelEn: 'Ballarpur Industrial',
    numeralMr: '०६',
    numeralEn: '06',
    badgeMr: 'खनिज व औद्योगिक विकास',
    badgeEn: 'Mining & Industrial Zone',
    headlineTopMr: 'बल्लारपूर औद्योगिक क्षेत्र',
    headlineAccentMr: 'खनिज पट्टे व NA संनियंत्रण',
    headlineTopEn: 'Ballarpur Industrial Belt',
    headlineAccentEn: 'Mining & NA Oversight',
    descMr: 'खनिज उत्खनन भाडेपट्टे, औद्योगिक भू-संपादन व अकृषिक (NA) वापर तपासणी.',
    descEn: 'Cadastral mining lease oversight, industrial acquisition & NA conversion verification.',
    primaryCtaMr: 'औद्योगिक भूखंड शोधा',
    primaryCtaEn: 'Search Industrial Parcels',
    primaryHref: '/parcels?taluka=ballarpur',
    pillars: [
      { icon: Factory, titleMr: 'NA तपासणी', titleEn: 'NA Audit', subMr: 'कलम ४४ व ४५ पडताळणी', subEn: 'Sec 44 & 45 compliance' },
      { icon: Compass, titleMr: 'भाडेपट्टा नकाशा', titleEn: 'Lease Map', subMr: 'खनिज क्षेत्र सीमांकन', subEn: 'Mining boundary trace' },
      { icon: FileCheck2, titleMr: 'महसूल वसुली', titleEn: 'Revenue', subMr: 'पारदर्शक आकारणी नोंद', subEn: 'Transparent assessment' },
    ],
  },
  {
    id: 'anandwan',
    image: '/images/anandwan_warora.jpg',
    shortLabelMr: 'आनंदवन वरोरा',
    shortLabelEn: 'Anandwan Warora',
    numeralMr: '०७',
    numeralEn: '07',
    badgeMr: 'समाजसेवा भूमी वारसा',
    badgeEn: 'Humanitarian Land Heritage',
    headlineTopMr: 'आनंदवन, वरोरा',
    headlineAccentMr: 'सार्वजनिक विश्वस्त भूमी संरक्षण',
    headlineTopEn: 'Anandwan Warora',
    headlineAccentEn: 'Humanitarian Trust Estate',
    descMr: 'पद्मविभूषण बाबा आमटे यांची कर्मभूमी व सामाजिक विश्वस्त संस्थांच्या भू-अभिलेखांचे जतन.',
    descEn: 'Legacy ground of Padma Vibhushan Baba Amte & statutory protection of public trust estates.',
    primaryCtaMr: 'संस्था भूखंड पहा',
    primaryCtaEn: 'Inspect Trust Records',
    primaryHref: '/parcels?taluka=warora',
    pillars: [
      { icon: HeartHandshake, titleMr: 'विश्वस्त संरक्षण', titleEn: 'Trust Shield', subMr: 'शासकीय अनुदानित भूमी', subEn: 'Granted estate audit' },
      { icon: History, titleMr: 'मूळ दस्तऐवज', titleEn: 'Origin Deeds', subMr: 'डिजिटल दस्तऐवज तिजोरी', subEn: 'Digital DMS archive' },
      { icon: ShieldCheck, titleMr: 'शर्तभंग मुक्त', titleEn: 'Compliant', subMr: 'नियमित क्षेत्र पडताळणी', subEn: 'Regular compliance check' },
    ],
  },
];

export default function LandingHero({ onOpenAuth }) {
  const { isMarathi } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liveStats, setLiveStats] = useState({
    talukas: 15,
    villages: 663,
    parcels: 42452,
  });

  // Fetch live analytics summary
  useEffect(() => {
    api.getAnalyticsSummary()
      .then((data) => {
        if (data) {
          setLiveStats({
            talukas: data.totalTalukas || 15,
            villages: data.totalVillages || 663,
            parcels: data.totalParcels || 42452,
          });
        }
      })
      .catch(() => {});
  }, []);

  const goToNextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % CHANDRAPUR_BANNERS.length);
  }, []);

  const goToPrevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + CHANDRAPUR_BANNERS.length) % CHANDRAPUR_BANNERS.length);
  }, []);

  const goToSlide = useCallback((index) => {
    setCurrentSlide(index);
  }, []);

  // Autoplay timer
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      goToNextSlide();
    }, SLIDE_DURATION);

    return () => clearInterval(interval);
  }, [isPaused, goToNextSlide]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      goToPrevSlide();
    } else if (e.key === 'ArrowRight') {
      goToNextSlide();
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsPaused((p) => !p);
    }
  };

  const activeBanner = CHANDRAPUR_BANNERS[currentSlide];
  const prevIndex = (currentSlide - 1 + CHANDRAPUR_BANNERS.length) % CHANDRAPUR_BANNERS.length;
  const nextIndex = (currentSlide + 1) % CHANDRAPUR_BANNERS.length;
  const prevBanner = CHANDRAPUR_BANNERS[prevIndex];
  const nextBanner = CHANDRAPUR_BANNERS[nextIndex];

  // Touch swipe support for mobile
  const [touchStartX, setTouchStartX] = useState(null);
  const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goToNextSlide();
      else goToPrevSlide();
    }
    setTouchStartX(null);
  };

  return (
    <section
      id="search-section"
      className="relative bg-gradient-to-br from-slate-200 via-stone-100 to-amber-50/80 text-governance-900 pt-6 sm:pt-8 pb-8 sm:pb-10 border-b border-slate-300/70 overflow-hidden"
      aria-label={isMarathi ? 'चंद्रपूर जिल्हा प्रशासन मुख्य बॅनर' : 'Chandrapur District Administration Main Banner'}
    >
      {/* Interactive Three.js Topographical & Particle Backdrop */}
      <HeroThreeBackdrop activeSlide={currentSlide} />

      {/* DigiLocker-Style Center-Stage Peeking Carousel */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={isMarathi ? 'जिल्हाधिकारी कार्यालय चंद्रपूर मुख्य दालन' : 'District Collectorate Chandrapur Main Showcase'}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full mb-6 sm:mb-8 focus:outline-hidden"
      >
        <div className="w-full px-[clamp(1rem,4vw,4rem)] flex items-stretch justify-center gap-[clamp(0.75rem,1.5vw,1.5rem)]">
          {/* Left Peeking Previous Slide (Desktop / Tablet) */}
          <button
            type="button"
            onClick={goToPrevSlide}
            aria-label={isMarathi ? 'मागील स्लाइड पहा' : 'View previous slide'}
            className="hidden lg:flex shrink-0 w-[6%] xl:w-[7%] min-w-[56px] max-w-[110px] rounded-2xl sm:rounded-3xl overflow-hidden bg-white/20 backdrop-blur-md border border-white/30 shadow-lg opacity-75 hover:opacity-95 transition-all duration-300 cursor-pointer relative text-left"
          >
            <img
              src={prevBanner.image}
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-indigo-900/50 via-indigo-900/20 to-transparent" />
          </button>

          {/* Center Active Slide Card */}
          <div className="relative flex-1 min-w-0 rounded-2xl sm:rounded-3xl overflow-hidden bg-stone-100/90 backdrop-blur-xl border border-amber-200/60 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.28)] grid grid-cols-1 md:grid-cols-12 min-h-[420px] sm:min-h-[440px] lg:min-h-[460px]">
            {/* Left Content Zone */}
            <div className="md:col-span-5 relative z-20 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 bg-gradient-to-br from-amber-50/95 via-stone-100/95 to-teal-50/90 backdrop-blur-md">
              <div>
                {/* Top Badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-saffron-50 text-saffron-800 border border-saffron-200/90 mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-saffron-500 animate-pulse" />
                  <span>{isMarathi ? activeBanner.badgeMr : activeBanner.badgeEn}</span>
                </div>

                {/* DigiLocker-style 2-Line Headline */}
                <h2 className="text-xl xs:text-2xl sm:text-[26px] lg:text-[28px] font-extrabold text-governance-900 leading-[1.22] tracking-tight">
                  <span className="block">
                    {isMarathi ? activeBanner.headlineTopMr : activeBanner.headlineTopEn}
                  </span>
                  <span className="block text-brand-600 mt-1">
                    {isMarathi ? activeBanner.headlineAccentMr : activeBanner.headlineAccentEn}
                  </span>
                </h2>

                {/* Accent Underline Bar */}
                <div className="w-11 h-1 rounded-full bg-saffron-500 mt-3.5 mb-3.5" aria-hidden="true" />

                {/* Subtitle */}
                <p className="text-sm text-governance-700 font-normal leading-relaxed max-w-md">
                  {isMarathi ? activeBanner.descMr : activeBanner.descEn}
                </p>
              </div>

              {/* 3-Column Feature Pillars (DigiLocker Style) */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-slate-200/80">
                {activeBanner.pillars.map((pillar, idx) => {
                  const PillarIcon = pillar.icon;
                  return (
                    <div key={idx} className="flex flex-col items-start text-left">
                      <div className="w-8 h-8 rounded-xl bg-brand-50 border border-brand-200/80 text-brand-600 flex items-center justify-center mb-2">
                        <PillarIcon className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-governance-900 leading-tight">
                        {isMarathi ? pillar.titleMr : pillar.titleEn}
                      </span>
                      <span className="text-xs text-governance-600 leading-snug mt-0.5 line-clamp-2">
                        {isMarathi ? pillar.subMr : pillar.subEn}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* CTA & Slide Dots Row */}
              <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
                <Link
                  href={activeBanner.primaryHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-sm shadow-brand-700/20 transition-all active:scale-95 group/btn"
                >
                  <span>{isMarathi ? activeBanner.primaryCtaMr : activeBanner.primaryCtaEn}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>

                {/* Slide Indicator Dots */}
                <div className="flex items-center gap-1.5" aria-label="Slide pagination">
                  {CHANDRAPUR_BANNERS.map((banner, index) => {
                    const isActive = index === currentSlide;
                    return (
                      <button
                        key={banner.id}
                        type="button"
                        onClick={() => goToSlide(index)}
                        aria-label={`${isMarathi ? 'स्लाइड' : 'Slide'} ${index + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive ? 'w-6 bg-brand-600' : 'w-1.5 bg-slate-300 hover:bg-saffron-500'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Visual Zone — Full Crisp Visibility with Subtle Edge Blend */}
            <div className="md:col-span-7 relative min-h-[240px] sm:min-h-[280px] md:min-h-full overflow-hidden bg-brand-950">
              {CHANDRAPUR_BANNERS.map((banner, index) => {
                const isActive = index === currentSlide;
                return (
                  <img
                    key={banner.id}
                    src={banner.image}
                    alt={isMarathi ? banner.headlineTopMr : banner.headlineTopEn}
                    className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out ${
                      isActive ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-100 pointer-events-none'
                    }`}
                  />
                );
              })}

              {/* Subtle Narrow Left-to-Right Blend so Full Image Remains Crisp & Visible */}
              <div
                className="hidden md:block absolute inset-y-0 left-0 w-12 lg:w-16 bg-gradient-to-r from-stone-100/90 via-stone-100/45 to-transparent z-10 pointer-events-none"
                aria-hidden="true"
              />
              {/* Subtle Top-to-Bottom Blend (Mobile) */}
              <div
                className="md:hidden absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-stone-100/90 to-transparent z-10 pointer-events-none"
                aria-hidden="true"
              />

              {/* Subtle Bottom Vignette for Floating Controls Contrast */}
              <div
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-governance-950/45 to-transparent z-10 pointer-events-none"
                aria-hidden="true"
              />

              {/* Floating Bottom-Right Circular Controls (< || >) — DigiLocker Signature */}
              <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToPrevSlide}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-governance-900 border border-parchment-300/80 shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  aria-label={isMarathi ? 'मागील (Previous slide)' : 'Previous slide'}
                  title={isMarathi ? 'मागील (Previous)' : 'Previous'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-brand-700 border border-parchment-300/80 shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  aria-label={isPaused ? (isMarathi ? 'सुरू करा (Play)' : 'Play') : (isMarathi ? 'थांबवा (Pause)' : 'Pause')}
                  title={isPaused ? (isMarathi ? 'सुरू करा (Play)' : 'Play') : (isMarathi ? 'थांबवा (Pause)' : 'Pause')}
                >
                  {isPaused ? (
                    <Play className="w-3.5 h-3.5 fill-brand-700 text-brand-700 ml-0.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 text-brand-700" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={goToNextSlide}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-governance-900 border border-parchment-300/80 shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  aria-label={isMarathi ? 'पुढील (Next slide)' : 'Next slide'}
                  title={isMarathi ? 'पुढील (Next)' : 'Next'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Peeking Next Slide (Desktop / Tablet) */}
          <button
            type="button"
            onClick={goToNextSlide}
            aria-label={isMarathi ? 'पुढील स्लाइड पहा' : 'View next slide'}
            className="hidden lg:flex shrink-0 w-[6%] xl:w-[7%] min-w-[56px] max-w-[110px] rounded-2xl sm:rounded-3xl overflow-hidden bg-parchment-50 border border-parchment-300/80 shadow-md opacity-60 hover:opacity-85 transition-all duration-300 cursor-pointer relative text-left"
          >
            <img
              src={nextBanner.image}
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-parchment-100/75 via-parchment-100/35 to-parchment-100/15" />
          </button>
        </div>
      </div>

      {/* Solid Color Telemetry Metrics Dock */}
      <div className="w-full px-[clamp(1rem,4vw,4rem)] text-white">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left border border-brand-500/80 bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-700/20 hover:shadow-xl hover:shadow-brand-700/30 transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1">
            <div className="absolute top-0 inset-x-0 h-px bg-saffron-300/40 pointer-events-none" />
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-brand-100 group-hover:text-white transition-colors">
                {isMarathi ? 'प्रशासकीय तालुके' : 'Administrative Talukas'}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border border-white/20 bg-white/15 flex items-center justify-center text-white transition-all duration-200 group-hover:scale-105 group-hover:bg-white/25 shadow-2xs">
                <Landmark className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 sm:mt-3.5 flex items-baseline justify-between gap-1">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono tabular-nums leading-none text-white">
                {liveStats.talukas.toLocaleString(isMarathi ? 'mr-IN' : 'en-IN')}
              </p>
              <span className="text-[10px] sm:text-[11px] font-medium text-brand-200/90 truncate">
                {isMarathi ? '१५ तालुके' : '15 Talukas'}
              </span>
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left border border-emeraldGov-500/80 bg-emeraldGov-500 hover:bg-emeraldGov-600 shadow-md shadow-emeraldGov-600/20 hover:shadow-xl hover:shadow-emeraldGov-600/30 transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1">
            <div className="absolute top-0 inset-x-0 h-px bg-white/25 pointer-events-none" />
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-emerald-100 group-hover:text-white transition-colors">
                {isMarathi ? 'महसूल गावे' : 'Revenue Villages'}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border border-white/20 bg-white/15 flex items-center justify-center text-white transition-all duration-200 group-hover:scale-105 group-hover:bg-white/25 shadow-2xs">
                <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 sm:mt-3.5 flex items-baseline justify-between gap-1">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono tabular-nums leading-none text-white">
                {liveStats.villages.toLocaleString(isMarathi ? 'mr-IN' : 'en-IN')}
              </p>
              <span className="text-[10px] sm:text-[11px] font-medium text-emerald-200/90 truncate">
                {isMarathi ? 'तपासणी अभिलेख' : 'Audited Villages'}
              </span>
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left border border-cyber-400/80 bg-cyber-500 hover:bg-cyber-600 shadow-md shadow-cyber-600/20 hover:shadow-xl hover:shadow-cyber-600/30 transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1">
            <div className="absolute top-0 inset-x-0 h-px bg-white/25 pointer-events-none" />
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-sky-100 group-hover:text-white transition-colors">
                {isMarathi ? 'नोंदणीकृत भूखंड' : 'Registered Parcels'}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border border-white/20 bg-white/15 flex items-center justify-center text-white transition-all duration-200 group-hover:scale-105 group-hover:bg-white/25 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 sm:mt-3.5 flex items-baseline justify-between gap-1">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono tabular-nums leading-none text-white">
                {liveStats.parcels.toLocaleString(isMarathi ? 'mr-IN' : 'en-IN')}
              </p>
              <span className="text-[10px] sm:text-[11px] font-medium text-sky-100/90 truncate">
                {isMarathi ? 'डिजिटल ७/१२ साठा' : 'Digital 7/12 Records'}
              </span>
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left border border-saffron-500/80 bg-saffron-600 hover:bg-saffron-700 shadow-md shadow-saffron-700/20 hover:shadow-xl hover:shadow-saffron-700/30 transition-all duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1">
            <div className="absolute top-0 inset-x-0 h-px bg-white/25 pointer-events-none" />
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-semibold tracking-tight text-saffron-100 group-hover:text-white transition-colors">
                {isMarathi ? 'वैधानिक संरक्षण' : 'Statutory Protection'}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl border border-white/20 bg-white/15 flex items-center justify-center text-white transition-all duration-200 group-hover:scale-105 group-hover:bg-white/25 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
            <div className="mt-3 sm:mt-3.5 flex items-baseline justify-between gap-1">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono tabular-nums leading-none text-white">
                {isMarathi ? 'MLRC १९६६' : 'MLRC 1966'}
              </p>
              <span className="text-[10px] sm:text-[11px] font-medium text-saffron-100/90 truncate">
                {isMarathi ? '१९५० मूळ शीर्षक' : '1950 Baseline'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
</section>
  );
}
