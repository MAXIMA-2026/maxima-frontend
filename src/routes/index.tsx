import { Link, createFileRoute } from '@tanstack/react-router'
import { PressableGradientButton } from '@/components/ui/pressable-gradient-button'
import TitleSvg from '../assets/title.svg'
import sun from '../assets/sun.svg'
import island1 from '../assets/island.svg'
import cloud from '../assets/cloud.svg'
import boat from '../assets/boat.svg'
import sea from '../assets/sea.svg'
import sealife from '../assets/sealife.svg'
import cloud2 from '../assets/cloud2.svg'
import deck from '../assets/kapal.svg'
import scroll from '../assets/scroll.svg'
import navbar from '../assets/navbar.svg'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div id="hero" className="w-full flex-col ">
    <div id="title" className="relative z-20w-full bg-[radial-gradient(circle,#A2D7FF,#63CEFF)]">
      {/* background */}
      <img src={sun} alt="Sun" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="cloud" className="w-7/10 h-auto absolute bottom-0 left-1/2 -translate-y-4/10 -translate-x-11/20" />
      {/* midground */}
      <img src={island1} alt="island" className="w-[21vw] h-auto absolute top-0" />
      <img src={boat} alt="boat" className="w-[28vw] z-20 h-auto absolute top-4/30 right-0 " />
      {/* foreground */}
      <div className="absolute w-6/10 left-1/2 top-1/5 -translate-x-1/2 -translate-y-1/4 flex flex-col items-center">
        <img src={TitleSvg} alt="title"/>
        <div className="-mt-5 px-0 w-full max-w-64 md:max-w-84 lg:max-w-96">
            <PressableGradientButton asChild size="phone" className="whitespace-nowrap">
              <Link to="/onboarding">Begin your journey</Link>
            </PressableGradientButton>
          </div>
        <img
          src={navbar}
          alt="Navigation"
          className="mt-8 w-[min(72vw,508px)] h-auto"
        />
      </div>
    </div>

    <div id="sea-divider" className="relative w-full">
      <img src={sea} alt="sea" className="w-full h-auto top-0 absolute -translate-y-7/20" />
      <img src={sealife} alt="sealife" className="w-full h-auto absolute -translate-y-5/10"></img>
      <img src={cloud2} alt="cloud2" className="w-full h-auto absolute -translate-y-3/20" />
    </div>    

    <div id="About" className="relative w-full">
      <img src={deck} alt="deck" className="w-full h-auto absolute translate-y-2/10" />
      <img src={scroll} alt="scroll" className="absolute  "></img>
    </div>


    
  </div>
}
