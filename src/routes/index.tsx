import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import { LoadingScreen } from '@/components/loading-screen'
import Navbar from '@/components/navbar/wheel/navbar'
import navbarPegs from '@/assets/navbarComponents/pegs.png'
import navbarStand from '@/assets/navbarComponents/stand.png'
import navbarWheel from '@/assets/navbarComponents/wheel.png'
import { useAssetPreloader } from '@/hooks/use-asset-preloader'
import { assetUrl } from '@/lib/assets'

const TitleSvg = assetUrl('title.svg')
const sun = assetUrl('sun.svg')
const island1 = assetUrl('island.svg')
const cloud = assetUrl('cloud.svg')
const boat = assetUrl('boat.svg')
const sea = assetUrl('sea.compressed.png')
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

const criticalAssets = [
  TitleSvg,
  sun,
  island1,
  cloud,
  boat,
  sea,
  navbarPegs,
  navbarStand,
  navbarWheel,
] as const

const aboutImages = [
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight1.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight2.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight3.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight4.webp",
  "https://assets.maximaumn.com/femxm/2026-v1/highlightPhotos/highlight5.webp",
] as const

const landingNavigationItems = [
  { label: 'Home', href: '#title' },
  { label: 'About', href: '#about' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'FAQ', href: '#faq' },
]

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { progress, isLoading } = useAssetPreloader(criticalAssets)
  const footerRef = useRef<HTMLElement>(null)
  const [isFooterVisible, setIsFooterVisible] = useState(false)
  const [aboutImageIndex, setAboutImageIndex] = useState(0)

  useEffect(() => {
    const footer = footerRef.current

    if (!footer) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.01 },
    )

    observer.observe(footer)

    return () => observer.disconnect()
  }, [isLoading])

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
    <div
      id="hero"
      aria-hidden={isLoading}
      inert={isLoading}
      className="w-full flex-col"
    >
    <div id="title" className="relative z-20w-full bg-[radial-gradient(circle,#A2D7FF,#63CEFF)]">
      {/* background */}
      <img src={sun} alt="Sun" loading="eager" fetchPriority="high" decoding="async" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="cloud" loading="eager" decoding="async" className="w-7/10 h-auto absolute bottom-0 left-1/2 -translate-y-4/10 -translate-x-11/20" />
      {/* midground */}
      <img src={island1} alt="island" loading="eager" decoding="async" className="w-[21vw] h-auto absolute top-0" />
      <img src={boat} alt="boat" loading="eager" decoding="async" className="w-[28vw] z-20 h-auto absolute top-3/30 right-0 " />
      {/* foreground */}
      <div className="absolute z-30 left-1/2 top-1/4 -translate-x-1/2 -translate-y-4/10 flex flex-col items-center">
        <img src={TitleSvg} alt="title" loading="eager" fetchPriority="high" decoding="async" className="w-[100vh]" />
        <PressableGradientButton
          asChild
          size="fluid"
        >
          <Link to="/onboarding">Begin your journey</Link>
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
      {/* <img src={sea} alt="sea" className="w-full h-auto top-0 absolute -translate-y-7/20" /> */}
      <img
        src={sea}
        alt="Sea"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        width={4096}
        height={2551}
        className="absolute top-0 block h-auto w-full -translate-y-8/20"
      />
      <img src={sealife} alt="sealife" loading="lazy" decoding="async" className="w-full h-auto absolute -translate-y-5/10"></img>
      <img src={cloud2} alt="cloud2" loading="lazy" decoding="async" className="w-full h-auto absolute -translate-y-3/20" />
    </div>

    <div id="about" className="relative w-full">
      <img src={deck} alt="deck" loading="lazy" decoding="async" className="w-full h-auto absolute translate-y-2/10" />

      <div className="absolute inset-x-0">
        <img src={scroll} alt="scroll" loading="lazy" decoding="async" className="block w-full h-auto" />

        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-1 px-[10%] text-center sm:gap-2 md:gap-4 lg:translate-y-6 lg:gap-6 xl:translate-y-10">
          <h1 className="font-[Baskerville] text-xs text-[#4A2E12] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] sm:text-base md:text-3xl lg:text-6xl xl:text-7xl">
            <b>What is MAXIMA?</b>
          </h1>
          <p className="max-w-[85%] -mt-0.5 font-[Poppins] text-[6px] leading-tight text-[#4A2E12] sm:max-w-[75%] sm:text-[8px] md:mt-0 md:text-xs lg:text-base xl:text-lg">
            Malam Ekspresi Mahasiswa adalah rangkaian acara terbesar di UMN bagi para
            mahasiswa baru untuk mengenal dan mempelajari organisasi yang terdapat di
            perkuliahan.
          </p>

          <div className="relative aspect-[4/3] w-24 sm:w-36 md:w-52 lg:w-[420px] xl:w-[560px]">
            {aboutImages.map((src, index) => (
              <img
                key={src + index}
                src={src}
                alt={`About MAXIMA visual ${index + 1}`}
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
      <img src={belowdeckBg} alt="below deck background" loading="lazy" decoding="async" className="w-full h-auto absolute translate-y-34/100" />
      <img src={leftItems} alt="left items" loading="lazy" decoding="async" className="absolute w-[61vw] left-0 translate-y-43/100" />
      <img src={rightItems} alt="right items" loading="lazy" decoding="async" className="absolute w-[55vw] right-0 translate-y-60/20" />
      <div
        id="timeline"
        className="absolute left-1/2 w-[55vw] -translate-x-1/2 translate-y-31/10"
      >
        <img src={timelineTitle} alt="timeline items" loading="lazy" decoding="async" className="h-auto w-full" />
      </div>

      <div className="relative z-50 ">
        <div id="frame 1" className="flex flex-col items-center translate-y-22/10">
          <img src={frame1} alt="malam puncak" loading="lazy" decoding="async" className="w-[58vw]"></img>
          <h1 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>22<sup>nd</sup> August 2026</b></h1>
          <img src={dottedLine} alt="dotted line" loading="lazy" decoding="async" className="absolute w-[2vw] translate-y-37/10" />
        </div>

        <div id="frame 2" className="flex flex-col items-center translate-y-26/10">
          <img src={frame2} alt="treasure hunt" loading="lazy" decoding="async" className="w-[58vw]"></img>
          <h1 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>1<sup>st</sup>-12<sup>nd</sup> September 2026</b></h1>
          <img src={dottedLine} alt="dotted line" loading="lazy" decoding="async" className="absolute w-[2vw] translate-y-37/10" />
        </div>

        <div id="frame 3" className="flex flex-col items-center translate-y-30/10">
          <img
            src={frame3}
            alt="feast"
            loading="lazy"
            decoding="async"
            className="h-auto w-[58vw]"
          />
          <h1 className="font-[Baskerville] text-[4vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>14<sup>th</sup>-26<sup>th</sup> September 2026</b></h1>
        </div>
      </div>

    </div>

    <div id="seafloor-divider" className="relative w-full z-10 translate-y-81/100">
      <img src={seaDivider} alt="sea floor divider" loading="lazy" decoding="async" className="w-full h-auto"></img>
    </div>

    <div id="sea" className="relative w-full h-auto bg-[linear-gradient(0deg,#0A086F,#5098FC)] translate-y-5/100">
      <img src={topSea} alt="top sea" loading="lazy" decoding="async" className="w-full h-auto " />
      <img src={bottomSea} alt="bottom sea" loading="lazy" decoding="async" className="w-full h-auto" />

      <footer
        ref={footerRef}
        id="footer"
        aria-label="Site footer"
        className="absolute inset-x-0 bottom-0 z-20 w-full overflow-hidden"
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
                Address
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
                Contacts
              </h2>
              <ul
                className="flex items-center gap-[clamp(4px,0.8vw,12px)]"
                aria-label="Contact channels"
              >
                <li>
                  <img
                    src={whatsappIcon}
                    alt="WhatsApp"
                    loading="lazy"
                    decoding="async"
                    className="size-[clamp(13px,2.4vw,38px)]"
                  />
                </li>
                <li>
                  <img
                    src={lineIcon}
                    alt="Line"
                    loading="lazy"
                    decoding="async"
                    className="size-[clamp(13px,2.4vw,38px)]"
                  />
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/maximaumn?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Visit MAXIMA UMN on Instagram"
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
                    href="mailto:helmsmanmaxima@gmail.com"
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
              <p>© Helmsman MAXIMA 2026. All rights reserved.</p>
              <p className="text-right font-semibold tracking-[0.04em] uppercase">
                Sail the sea of expression
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>


    </div>
    {isLoading && <LoadingScreen progress={progress} />}
  </>
}
