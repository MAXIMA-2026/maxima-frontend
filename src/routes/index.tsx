import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import Navbar from '@/components/navbar/wheel/navbar'
import { assetUrl, transformedAssetUrl } from '@/lib/assets'
import {
  HOME_TITLE,
  homeSeoLinks,
  homeSeoMeta,
  homeStructuredData,
} from '@/lib/seo'

const TitleSvg = assetUrl('title.svg')
const sun = assetUrl('sun.svg')
const island1 = assetUrl('island.svg')
const cloud = assetUrl('cloud.svg')
const boat = assetUrl('boat.svg')
const seaSmall = transformedAssetUrl('sea.compressed.png', 768)
const seaMedium = transformedAssetUrl('sea.compressed.png', 1440)
const seaLarge = transformedAssetUrl('sea.compressed.png', 2560)
const sealife = assetUrl('sealife.svg')
const cloud2 = assetUrl('cloud2.svg')
const deck = assetUrl('kapal.svg')
const scroll = assetUrl('scroll.svg')
const deckDivider = assetUrl('deck-divider.svg')
const belowdeckBg = assetUrl('belowdeck-bgV3.svg')
const leftItems = assetUrl('leftside-items-deckV2.svg')
const rightItems = assetUrl('rightside-items-deckV2.svg')
const timelineTitle = assetUrl('timelineBoard.svg')
const frame1 = assetUrl('frame1up.svg')
const frame2 = assetUrl('frame2.svg')
const frame3 = assetUrl('frame3.svg')
const dottedLine = assetUrl('dotted-line.svg')
const seaDivider = assetUrl('sea-deck-dividor.svg')
const topSea = assetUrl('sea-top.svg')
const bottomSea = assetUrl('sea-bottom.svg')
const footer = assetUrl('footer.svg')
const logoAndTitle = assetUrl('logontitle.png')
const instagramIcon = assetUrl('instagram.svg')
const lineIcon = assetUrl('line.svg')
const mailIcon = assetUrl('mail.svg')
const whatsappIcon = assetUrl('whatsapp.svg')

const sponsor_ayamGebok = assetUrl('sponsor/ayamGebok.png')
const sponsor_cinepolis = assetUrl('sponsor/cinepolis.png')
const sponsor_extraJossUltimate = assetUrl('sponsor/extraJossUltimate.png')
const sponsor_mixagrip = assetUrl('sponsor/mixagrip.png')
const sponsor_sakatonikActiv = assetUrl('sponsor/sakatonikActiv.png')
const sponsor_oppo = assetUrl('sponsor/oppoLogo.png')
const sponsor_erafone = assetUrl('sponsor/erafonelogo.png')

const media_aces = assetUrl('media/aceslogo.png')
const media_achar = assetUrl('media/achar.png')
const media_arsawati = assetUrl('media/arsawati.png')
const media_comfest = assetUrl('media/comfest.png')
const media_duniaMice = assetUrl('media/duniaMice.png')
const media_eventCampus = assetUrl('media/eventCampus.jpeg')
const media_feelDFlow = assetUrl('media/feelDFlow.png')
const media_fortius = assetUrl('media/fortius.png')
const media_himpunanPerhotelan = assetUrl('media/himpunanPerhotelan.png')
const media_imkom = assetUrl('media/imkom.png')
const media_jCafe = assetUrl('media/jCafe.png')
const media_lions = assetUrl('media/lions.png')
const media_misterMiss = assetUrl('media/misterMiss.png')
const media_respira = assetUrl('media/respira.png')
const media_starlight = assetUrl('media/starlight.png')
const media_ultimagzRed = assetUrl('media/ultimagzRed.png')

type LogoItem = {
  alt: string
  src: string
}

const sponsorLogos: LogoItem[] = [
  { alt: 'Ayam Gebok', src: sponsor_ayamGebok },
  { alt: 'Cinepolis', src: sponsor_cinepolis },
  { alt: 'Extra Joss Ultimate', src: sponsor_extraJossUltimate },
  { alt: 'Mixagrip', src: sponsor_mixagrip },
  { alt: 'Sakatonik Activ', src: sponsor_sakatonikActiv },
  { alt: 'OPPO', src: sponsor_oppo },
  { alt: 'Erafone', src: sponsor_erafone },
]

const mediaPartnerLogos: LogoItem[] = [
  { alt: 'ACES', src: media_aces },
  { alt: 'Achar', src: media_achar },
  { alt: 'Arsawati', src: media_arsawati },
  { alt: 'Comfest', src: media_comfest },
  { alt: 'Dunia Mice', src: media_duniaMice },
  { alt: 'Event Campus', src: media_eventCampus },
  { alt: 'Feel D Flow', src: media_feelDFlow },
  { alt: 'Fortius', src: media_fortius },
  { alt: 'Himpunan Perhotelan', src: media_himpunanPerhotelan },
  { alt: 'Imkom', src: media_imkom },
  { alt: 'J Cafe', src: media_jCafe },
  { alt: 'Lions', src: media_lions },
  { alt: 'Mister Miss', src: media_misterMiss },
  { alt: 'Respira', src: media_respira },
  { alt: 'Starlight', src: media_starlight },
  { alt: 'Ultimagz Red', src: media_ultimagzRed },
]

const aboutImages = [
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight1.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight2.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight3.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight4.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight5.webp",
] as const

export const Route = createFileRoute('/')({
  head: () => ({
    meta: homeSeoMeta,
    links: homeSeoLinks,
    scripts: [
      {
        type: 'application/ld+json',
        children: homeStructuredData,
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { t } = useTranslation()
  const footerRef = useRef<HTMLElement>(null)
  const [isFooterVisible, setIsFooterVisible] = useState(false)
  const [aboutImageIndex, setAboutImageIndex] = useState(0)
  const [isFaqReady, setIsFaqReady] = useState(false)
  const [isSeaFooterReady, setIsSeaFooterReady] = useState(false)
  const landingNavigationItems = [
    { label: t('nav.home'), href: '#title' },
    { label: t('nav.about'), href: '#about' },
    { label: t('nav.timeline'), href: '#timeline' },
    { label: t('nav.faq'), href: '#faq' },
  ]
  const faqItems = [
    {
      question: t('landing.faq.whatIsQuestion'),
      answer: <p>{t('landing.faq.whatIsAnswer')}</p>,
    },
    {
      question: t('landing.faq.whenWhereQuestion'),
      answer: (
        <div className="space-y-3">
          <p>{t('landing.faq.whenWhereIntro')}</p>
          <ul className="grid gap-3 sm:grid-cols-3">
            <li className="rounded-xl bg-[#173f65]/7 p-3">
              <strong className="block text-[#0A3560]">SAIL</strong>
              <span>{t('landing.faq.sailDate')}</span>
              <span className="block">{t('landing.faq.sailLocation')}</span>
            </li>
            <li className="rounded-xl bg-[#173f65]/7 p-3">
              <strong className="block text-[#0A3560]">STATE</strong>
              <span>{t('landing.faq.stateDate')}</span>
              <span className="block">{t('landing.faq.stateLocation')}</span>
            </li>
            <li className="rounded-xl bg-[#173f65]/7 p-3">
              <strong className="block text-[#0A3560]">HOME</strong>
              <span>{t('landing.faq.homeDate')}</span>
              <span className="block">{t('landing.faq.homeLobby')}</span>
              <span className="block">{t('landing.faq.homeOjong')}</span>
            </li>
          </ul>
        </div>
      ),
    },
    {
      question: t('landing.faq.skkmQuestion'),
      answer: <p>{t('landing.faq.skkmAnswer')}</p>,
    },
    {
      question: t('landing.faq.registrationQuestion'),
      answer: <p>{t('landing.faq.registrationAnswer')}</p>,
    },
    {
      question: t('landing.faq.preparationQuestion'),
      answer: <p>{t('landing.faq.preparationAnswer')}</p>,
    },
    {
      question: t('landing.faq.joinQuestion'),
      answer: <p>{t('landing.faq.joinAnswer')}</p>,
    },
    {
      question: t('landing.faq.updatesQuestion'),
      answer: <p>{t('landing.faq.updatesAnswer')}</p>,
    },
    {
      question: t('landing.faq.contactQuestion'),
      answer: <p>{t('landing.faq.contactAnswer')}</p>,
    },
  ]

  useEffect(() => {
    const footer = footerRef.current

    if (!footer) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.01 },
    )

    observer.observe(footer)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (aboutImages.length <= 1) return
    const timer = setInterval(() => {
      setAboutImageIndex((prev) => (prev + 1) % aboutImages.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  const handleAboutImageClick = () => {
    setAboutImageIndex((prev) => (prev + 1) % aboutImages.length)
  }

  return <>
    <div id="hero" className="w-full flex-col">
    <div id="title" className="relative z-20w-full bg-[radial-gradient(circle,#A2D7FF,#63CEFF)]">
      {/* background */}
      <img src={sun} alt="" loading="eager" decoding="async" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="" loading="eager" decoding="async" className="w-7/10 h-auto absolute bottom-0 left-1/2 -translate-y-4/10 -translate-x-11/20" />
      {/* midground */}
      <img src={island1} alt="" loading="eager" decoding="async" className="w-[21vw] h-auto absolute top-0" />
      <img src={boat} alt="" loading="eager" decoding="async" className="w-[28vw] z-20 h-auto absolute top-3/30 right-0 " />
      {/* foreground */}
      <div className="absolute z-30 left-1/2 top-1/4 -translate-x-1/2 -translate-y-4/10 flex flex-col items-center">
        <h1 className="sr-only">{HOME_TITLE}</h1>
        <img data-page-loader-critical src={TitleSvg} alt="Helmsman MAXIMA 2026" loading="eager" fetchPriority="high" decoding="async" className="w-[100vh]" />
        <PressableGradientButton
          asChild
          size="fluid"
        >
          <Link to="/onboarding">{t('landing.beginJourney')}</Link>
        </PressableGradientButton>
      </div>
      <div
        aria-hidden={isFooterVisible}
        inert={isFooterVisible}
        className={`transition-opacity duration-150 ease-out ${
          isFooterVisible ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <Navbar floating items={landingNavigationItems} />
      </div>
    </div>

    <div id="sea-divider" className="relative w-full">
      <img
        src={seaLarge}
        srcSet={`${seaSmall} 768w, ${seaMedium} 1440w, ${seaLarge} 2560w`}
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
        width={4096}
        height={2551}
        className="absolute top-0 block h-auto w-full -translate-y-8/20"
      />
      <img src={sealife} alt="" loading="lazy" decoding="async" className="w-full h-auto absolute -translate-y-5/10"></img>
      <img src={cloud2} alt="" loading="lazy" decoding="async" className="w-full h-auto absolute -translate-y-3/20" />
    </div>

    <div id="about" className="relative w-full">
      <img src={deck} alt="deck" loading="lazy" decoding="async" className="w-full h-auto absolute translate-y-2/10" />

      <div className="absolute inset-x-0">
        <img src={scroll} alt="scroll" loading="lazy" decoding="async" className="block w-full h-auto" />

        <div className="absolute inset-0 z-60 flex flex-col items-center justify-center gap-[1vw] px-[10%] text-center lg:translate-y-8 xl:translate-y-12">
          <h2 className="font-[Baskerville] text-[clamp(14px,4.2vw,84px)] leading-tight text-[#4A2E12] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] mt-5">
            <b>{t('landing.aboutTitle')}</b>
          </h2>

          <p className="max-w-[62%] sm:max-w-[58%] md:max-w-[50%] lg:max-w-[68%] xl:max-w-[62%] mx-auto -mt-0.5 font-[Baskerville] text-[clamp(6px,1.6vw,22px)] leading-tight text-[#4A2E12] font-semibold">
            {t('landing.aboutDescription')}
          </p>

          <div className="relative aspect-4/3 w-[clamp(110px,32vw,640px)]">
            {aboutImages.map((src, index) => (
              <img
                key={src + index}
                src={src}
                alt={t('landing.aboutImageAlt', { number: index + 1 })}
                loading="lazy"
                decoding="async"
                onClick={handleAboutImageClick}
                className={`absolute inset-0 h-full w-full cursor-pointer object-cover transition-opacity duration-700 ease-in-out ${
                  index === aboutImageIndex ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                style={{
                  clipPath:
                    'polygon(1% 3%, 15% 0%, 30% 2%, 50% 0%, 70% 2%, 85% 0%, 100% 3%, 99% 20%, 100% 40%, 98% 60%, 100% 80%, 99% 97%, 85% 100%, 70% 98%, 50% 100%, 30% 98%, 15% 100%, 1% 97%, 0% 80%, 2% 60%, 0% 40%, 2% 20%)',
                  filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>

    <div id="deck-divider" className="relative w-full">
      <img src={deckDivider} alt="deck divider" loading="lazy" decoding="async" className="w-full h-auto absolute z-40 translate-y-55/10 pointer-events-none" />
    </div>

    <div id="timeline-section" className="relative w-full">
      <img src={belowdeckBg} alt="" loading="lazy" decoding="async" className="w-full h-auto absolute translate-y-34/100" />
      <img src={leftItems} alt="" loading="lazy" decoding="async" className="absolute w-[61vw] left-0 translate-y-43/100" />
      <img src={rightItems} alt="" loading="lazy" decoding="async" className="absolute w-[55vw] right-0 translate-y-60/20" />
      <div
        id="timeline"
        className="absolute left-1/2 w-[55vw] -translate-x-1/2 translate-y-31/10"
      >
        <img src={timelineTitle} alt={t('landing.timelineArtwork')} loading="lazy" decoding="async" className="h-auto w-full" />
      </div>

      <div className="relative z-50 ">
        <div id="frame 1" className="flex flex-col items-center translate-y-22/10">
          <img src={frame1} alt={t('landing.peakNightArtwork')} loading="lazy" decoding="async" className="w-[58vw]"></img>
          <h2 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>{t('landing.timelineNight')}</b></h2>
          <img src={dottedLine} alt="" loading="lazy" decoding="async" className="absolute w-[2vw] translate-y-37/10" />
        </div>

        <div id="frame 2" className="flex flex-col items-center translate-y-26/10">
          <img src={frame2} alt={t('landing.treasureHuntArtwork')} loading="lazy" decoding="async" className="w-[58vw]"></img>
          <h2 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>{t('landing.timelineHunt')}</b></h2>
          <img src={dottedLine} alt="" loading="lazy" decoding="async" className="absolute w-[2vw] translate-y-37/10" />
        </div>

        <div id="frame 3" className="flex flex-col items-center translate-y-30/10">
          <img
            src={frame3}
            alt={t('landing.feastArtwork')}
            loading="lazy"
            decoding="async"
            className="h-auto w-[58vw]"
          />
          <h2 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>{t('landing.timelineFeast')}</b></h2>
        </div>
      </div>

    </div>

    <div id="seafloor-divider" className="pointer-events-none relative w-full z-10 translate-y-76/100" aria-hidden="true">
      <img src={seaDivider} alt="" loading="lazy" decoding="async" className="w-full h-auto"></img>
    </div>

    <div id="sea" className="relative mt-[16vw] w-full h-auto bg-[linear-gradient(0deg,#0A086F,#5098FC)] sm:mt-[12vw] lg:mt-[10vw]">
      <img
        src={topSea}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setIsFaqReady(true)}
        onError={() => setIsFaqReady(true)}
        className="w-full h-auto"
      />

      <section
        id="faq"
        aria-labelledby="faq-title"
        aria-hidden={!isFaqReady}
        inert={!isFaqReady}
        className={`relative z-60 -mt-[150vw] scroll-mt-12 px-5 py-12 transition-opacity duration-200 ease-out sm:-mt-[130vw] sm:px-8 sm:py-20 lg:-mt-[120vw] lg:px-12 lg:py-28 ${
          isFaqReady ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto max-w-5xl lg:max-w-6xl">
          <header className="mb-6 text-center sm:mb-10 lg:mb-12">
            <p className="mb-2 font-['Poppins',sans-serif] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F4F67E] sm:text-sm sm:tracking-[0.2em] lg:text-base">
              {t('landing.faqEyebrow')}
            </p>
            <h2
              id="faq-title"
              className="font-['Libre_Baskerville',serif] text-[1.65rem] font-bold leading-tight text-white drop-shadow-[0_2px_5px_rgba(10,8,111,0.55)] sm:text-4xl lg:text-6xl"
            >
              {t('landing.faqTitle')}
            </h2>
            <p className="mx-auto mt-2.5 max-w-2xl font-['Poppins',sans-serif] text-xs leading-relaxed text-white/85 sm:mt-3 sm:text-base lg:max-w-3xl lg:text-lg">
              {t('landing.faqDescription')}
            </p>
          </header>

          <Accordion type="single" collapsible className="space-y-2.5 sm:space-y-3 lg:space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={item.question}
                value={`faq-${index + 1}`}
                className="relative isolate overflow-hidden rounded-xl border border-white/45 bg-[#FFF7DC] px-4 text-[#132F4C] shadow-[0_10px_24px_rgba(4,24,72,0.2)] sm:rounded-2xl sm:px-6 sm:shadow-[0_12px_30px_rgba(4,24,72,0.22)] lg:rounded-3xl lg:px-8"
              >
                <AccordionTrigger className="py-4 font-['Poppins',sans-serif] text-[13px] font-semibold leading-snug text-[#102F50] hover:text-[#17639A] focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-[#F4C95D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A65A0] sm:py-5 sm:text-base lg:py-6 lg:text-lg">
                  <span className="flex items-start gap-2.5 sm:gap-3">
                    <span className="mt-0.5 font-['Libre_Baskerville',serif] text-[#B16A21] lg:text-xl" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item.question}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-7.5 font-['Poppins',sans-serif] text-xs leading-5 text-[#29445F] sm:pl-9 sm:text-sm sm:leading-7 lg:pl-11 lg:text-base lg:leading-8">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <div className="relative">
        {/* sponsor and media */}
        <div
          aria-hidden={!isSeaFooterReady}
          inert={!isSeaFooterReady}
          className={`absolute inset-x-0 bottom-[41%] z-50 mx-[clamp(14px,4vw,64px)] flex flex-col gap-[clamp(10px,1.4vw,20px)] transition-opacity duration-200 ease-out ${
            isSeaFooterReady ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <div id="sponsor">
            <LogoMarquee
              eyebrow="Thanks to those who make our journey possible"
              id="sponsor-marquee"
              logos={sponsorLogos}
              rows={1}
              title="Our Sponsors"
            />
          </div>

          <div id="media-partner">
            <LogoMarquee
              id="media-partner-marquee"
              logos={mediaPartnerLogos}
              rows={2}
              title="Our Media Partner"
            />
          </div>
        </div>

        <img
          src={bottomSea}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setIsSeaFooterReady(true)}
          onError={() => setIsSeaFooterReady(true)}
          className="w-full h-auto"
        />

        <footer
        ref={footerRef}
        id="footer"
        aria-label={t('landing.footer')}
        aria-hidden={!isSeaFooterReady}
        inert={!isSeaFooterReady}
        className={`absolute inset-x-0 bottom-0 z-20 w-full overflow-hidden transition-opacity duration-200 ease-out ${
          isSeaFooterReady ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <img
          src={footer}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="relative z-10 block h-auto w-full"
        />

        <div className="absolute inset-x-[7%] bottom-[4%] z-20 font-[Poppins] text-[clamp(6px,1.1vw,17px)] leading-tight text-white">
          <div className="grid grid-cols-[1.15fr_1.3fr_0.65fr] items-start gap-[5vw]">
            <div>
              <img
                src={logoAndTitle}
                alt="Helmsman MAXIMA 2026"
                loading="lazy"
                decoding="async"
                className="mb-[1.25em] h-auto w-[clamp(78px,15vw,240px)] object-contain"
              />
              {/* <p className="max-w-[32em]">
                Student Expression Night is the largest series of events at UMN
                to introduce UMN&apos;s organizations to the freshmen.
              </p> */}
            </div>

            <address className="not-italic">
              <h2 className="mb-[0.35em] text-[clamp(8px,1.5vw,23px)] font-semibold">
                {t('landing.address')}
              </h2>
              <p>
                Universitas Multimedia Nusantara
                <br />
                Jl. Scientia Boulevard, Serpong,
                <br />
                Tangerang, Banten 15810
              </p>
            </address>

            <div>
              <h2 className="mb-[0.55em] text-[clamp(8px,1.5vw,23px)] font-semibold">
                {t('landing.contacts')}
              </h2>
              <ul
                className="flex items-center gap-[clamp(4px,0.8vw,12px)]"
                aria-label={t('landing.contactChannels')}
              >
                <li>
                  <a
                    href="https://wa.me/6285759729954"
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t('landing.whatsappGracia')}
                    title={t('landing.whatsappGracia')}
                  >
                    <img
                      src={whatsappIcon}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-[clamp(13px,2.4vw,38px)]"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href="https://line.me/ti/p/~clswjff"
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t('landing.lineGracia')}
                    title={t('landing.lineGracia')}
                  >
                    <img
                      src={lineIcon}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-[clamp(13px,2.4vw,38px)]"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/maximaumn?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t('landing.instagram')}
                  >
                    <img
                      src={instagramIcon}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-[clamp(13px,2.4vw,38px)]"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:support@mail.maximaumn.com"
                    aria-label="Email Helmsman MAXIMA"
                  >
                    <img
                      src={mailIcon}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-[clamp(13px,2.4vw,38px)]"
                    />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-[2.5vw] border-t border-white/60 pt-[2.5vw] text-[clamp(6px,1vw,16px)] font-medium">
            <div className="flex items-center justify-between gap-4">
              <p>{t('landing.copyright')}</p>
              <p className="text-right font-semibold tracking-[0.04em] uppercase">
                {t('landing.tagline')}
              </p>
            </div>
          </div>
        </div>
        </footer>
      </div>
    </div>
    </div>
  </>
}

function LogoMarquee({
  eyebrow,
  id,
  logos,
  rows,
  title,
}: {
  eyebrow?: string
  id: string
  logos: LogoItem[]
  rows: 1 | 2
  title: string
}) {
  const [isPaused, setIsPaused] = useState(false)
  const logoRows = Array.from({ length: rows }, (_, rowIndex) =>
    logos.filter((_, logoIndex) => logoIndex % rows === rowIndex),
  )

  return (
    <section aria-labelledby={`${id}-title`} className="text-center">
      {eyebrow ? (
        <p className="mb-[clamp(3px,0.5vw,7px)] font-['Poppins',sans-serif] text-[clamp(13px,2vw,28px)] font-medium uppercase tracking-[0.14em] text-white/80">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={`${id}-title`}
        className="mb-[clamp(6px,0.8vw,12px)] font-['Libre_Baskerville',serif] text-[clamp(20px,3.8vw,58px)] font-bold leading-tight text-white/90 drop-shadow-[0_2px_5px_rgba(10,8,111,0.55)]"
      >
        {title}
      </h2>

      <ul className="sr-only">
        {logos.map((logo) => <li key={logo.alt}>{logo.alt}</li>)}
      </ul>

      <button
        type="button"
        aria-pressed={isPaused}
        aria-label={`${isPaused ? 'Resume' : 'Pause'} ${title} logo animation`}
        onClick={() => setIsPaused((paused) => !paused)}
        className="logo-marquee-shell w-full overflow-hidden rounded-[clamp(12px,1.5vw,22px)] bg-transparent py-[clamp(5px,0.8vw,12px)] text-left"
      >
        <span className="sr-only">
          {isPaused ? 'Animation paused. Activate to resume.' : 'Animation playing. Activate to pause.'}
        </span>

        <span className="flex flex-col gap-[clamp(7px,1vw,14px)]">
          {logoRows.map((rowLogos, rowIndex) => (
            <span key={rowIndex} className="logo-marquee-viewport block overflow-hidden">
              <span
                className={`logo-marquee-track flex w-max items-center ${rowIndex % 2 === 1 ? 'logo-marquee-track-reverse' : ''}`}
                style={{
                  animationDuration: rows === 1 ? '24s' : `${30 + rowIndex * 4}s`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
              >
                {[0, 1].map((copyIndex) => (
                  <span
                    key={copyIndex}
                    aria-hidden="true"
                    className="logo-marquee-group flex shrink-0 items-center"
                  >
                    {rowLogos.map((logo) => (
                      <span
                        key={`${copyIndex}-${logo.alt}`}
                        className="mx-[clamp(4px,0.6vw,9px)] flex h-[clamp(52px,6.5vw,88px)] w-[clamp(92px,12.5vw,176px)] shrink-0 items-center justify-center rounded-[clamp(9px,1vw,15px)] bg-white/30 px-[clamp(12px,1.7vw,24px)] lg:h-27.5 lg:w-55 lg:px-8"
                      >
                        <img
                          src={logo.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="h-[54%] w-full select-none object-contain lg:h-[62%]"
                        />
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      </button>
    </section>
  )
}
