"use client";

import { ContactButton } from "./contact-modal";
import Reveal from "./reveal";

import Image from "next/image";
import { useLang } from "../app/i18n";

const copy = {
  ko: {
    label: "FOR ENTERTAINMENT",
    title: "엔터테인먼트 기업을 위한",
    accent: "맞춤 소프트웨어와\nAI 자동화",
    intro: "창작 현장과 엔터테인먼트 비즈니스 사이.\n오디오 소프트웨어를 만드는 경험으로\n여러분의 서비스와 업무 시스템을 함께 만듭니다.",
    areas: [
      { label: "MUSIC & AUDIO", title: "음악과 오디오 기술", body: "음악이 만들어지고 전달되는 과정을 이해합니다. 제작 도구부터 협업 서비스까지 함께 설계합니다." },
      { label: "CUSTOM DEVELOPMENT", title: "우리 회사에 맞는 시스템", body: "기존 서비스로 채우기 어려운 부분을 개발합니다. 엔터사의 운영 방식과 구성원의 역할을 설계에 담습니다." },
      { label: "AI & AUTOMATION", title: "현장에서 쓰이는 AI", body: "창작자의 판단은 남겨둡니다. 반복 업무와 도구 사이의 연결에 AI와 자동화를 적용합니다." },
    ],
    closing: "개발 및 도입 상담",
    closingBody: "구상 중인 서비스나 개선이 필요한 업무를 알려주세요.",
    brochure: "기업용 소개서 다운로드",
    cta: "도입 문의", subject: "엔터테인먼트 기술 협업 문의",
    imageAlt: "스튜디오에서 함께 음원을 작업하는 음악 제작자들",
    detailAlt: "MixLab 랜딩페이지에서 사용한 유리 외벽의 오피스 빌딩",
  },
  en: {
    label: "FOR ENTERTAINMENT",
    title: "For entertainment companies",
    accent: "Custom software\nand AI automation",
    intro: "Where creative work meets the music business.\nWe bring our experience in audio software\nto your services and business systems.",
    areas: [
      { label: "MUSIC & AUDIO", title: "Music & audio technology", body: "We understand how music is made and shared. We design production tools and collaboration services with you." },
      { label: "CUSTOM DEVELOPMENT", title: "Systems shaped around your team", body: "We build what off-the-shelf services cannot cover, with your operations and team roles in mind." },
      { label: "AI & AUTOMATION", title: "AI for the work itself", body: "Creative decisions stay with people. We apply AI and automation to repetitive work and connections between tools." },
    ],
    closing: "Development & implementation",
    closingBody: "Tell us about your planned service or a workflow you need to improve.",
    brochure: "Enterprise brochure (Korean)",
    cta: "Work with us", subject: "Entertainment technology partnership",
    imageAlt: "Music creators working together in a recording studio",
    detailAlt: "Glass-fronted office building featured on the MixLab landing page",
  },
};

export default function BusinessServices() {
  const { locale } = useLang();
  const t = copy[locale];
  return (
    <section id="business" aria-labelledby="business-title" className="scroll-mt-20 border-t border-border bg-white py-20 md:py-24">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="grid lg:grid-cols-[1.15fr_1fr] items-center gap-9 lg:gap-14">
          <div className="lg:order-2">
            <p className="text-xs font-semibold tracking-widest text-muted mb-5">{t.label}</p>
            <h2 id="business-title" className="text-3xl md:text-[38px] font-bold tracking-tight leading-[1.4] break-keep"><span className="block text-xl md:text-2xl mb-3">{t.title}</span><span className="text-orange whitespace-pre-line">{t.accent}</span></h2>
            <p className="mt-6 text-[15px] md:text-base text-muted leading-[1.9] whitespace-pre-line">{t.intro}</p>
          </div>
          <div className="lg:order-1 min-w-0 grid gap-3">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-black">
              <Image src="/business/mixlab-songcamp.jpg" alt={t.imageAlt} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-center" />
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-black">
              <Image src="/business/mixlab-anr.jpg" alt={t.detailAlt} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-center" />
            </div>
          </div>
        </Reveal>

        <Reveal stagger className="grid md:grid-cols-3 gap-8 md:gap-10 mt-12 md:mt-16">
          {t.areas.map(area => <article key={area.label} className="border-t border-border pt-6">
            <p className="text-[11px] tracking-wider font-semibold text-muted mb-3">{area.label}</p>
            <h3 className="text-xl font-semibold tracking-tight">{area.title}</h3>
            <p className="mt-3 text-[15px] text-muted leading-relaxed">{area.body}</p>
          </article>)}
        </Reveal>

        <Reveal className="mt-12 md:mt-14 pt-7 border-t border-border flex flex-col sm:flex-row justify-between sm:items-center gap-5">
          <div><h3 className="text-lg font-semibold">{t.closing}</h3><p className="text-sm text-muted mt-2">{t.closingBody}</p></div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a href="/api/downloads/enterprise" className="inline-flex items-center gap-2 rounded-full bg-bg-alt px-5 py-3.5 text-sm font-semibold hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{t.brochure}<span aria-hidden="true">↓</span></a>
            <ContactButton className="shrink-0 self-start sm:self-auto inline-flex items-center gap-5 rounded-full bg-primary text-white px-6 py-3.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{t.cta}<span aria-hidden="true">↗</span></ContactButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
