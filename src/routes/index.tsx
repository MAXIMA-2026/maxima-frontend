import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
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
import deckDivider from '../assets/deck-divider.svg'
import belowdeckBg from '../assets/belowdeck-bgV3.svg'
import leftItems from '../assets/leftside-items-deckV2.svg'
import rightItems from '../assets/rightside-items-deckV2.svg'
import timelineTitle from '../assets/timelineBoard.svg'
import frame1 from '../assets/frame1.svg'
import frame2 from '../assets/frame2.svg'
import dottedLine from '../assets/dotted-line.svg'
import seaDivider from '../assets/sea-deck-dividor.svg'
import topSea from '../assets/sea-top.svg'
import bottomSea from '../assets/sea-bottom.svg'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  // functions ig

  return <div id="hero" className="w-full flex-col ">
    <div id="title" className="relative z-20w-full bg-[radial-gradient(circle,_#A2D7FF,_#63CEFF)]">
      {/* background */}
      <img src={sun} alt="Sun" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="cloud" className="w-7/10 h-auto absolute bottom-0 left-1/2 -translate-y-4/10 -translate-x-11/20" />
      {/* midground */}
      <img src={island1} alt="island" className="w-[21vw] h-auto absolute top-0" />
      <img src={boat} alt="boat" className="w-[28vw] z-20 h-auto absolute top-4/30 right-0 " />
      {/* foreground */}
      <div className="absolute z-30 left-1/2 top-1/4 -translate-x-1/2 -translate-y-4/10 flex flex-col items-center">
        <img src={TitleSvg} alt="title" className="w-[100vh]" />
        {/* yo me from the future fix the button itu kayaknya size not responsive because of text size */}
        <button className='bg-gradient-to-r from-[#8C1F01] to-[#A42500] shadow-[0_clamp(4px,1vw,12px)_0px_#52271A] text-white mt-1 px-[clamp(8px,2vw,20px)] py-[clamp(4px,1.5vw,12px)] rounded-[clamp(4px,1vw,8px)] text-[1.6vw] font-[Poppins] hover:from-[#D05B00] hover:to-[#F3A900] hover:scale-105 hover:shadow-[0_clamp(4px,1vw,12px)_0px_#9A4605] cursor-pointer transition-colors duration-300'>
          <b>  Begin your journey</b>
        </button>
      </div>
    </div>

    <div id="sea-divider" className="relative w-full">
      <img src={sea} alt="sea" className="w-full h-auto top-0 absolute -translate-y-7/20" />
      <img src={sealife} alt="sealife" className="w-full h-auto absolute -translate-y-5/10"></img>
      <img src={cloud2} alt="cloud2" className="w-full h-auto absolute -translate-y-3/20" />
    </div>    

    <div id="About" className="relative w-full">
      <img src={deck} alt="deck" className="w-full h-auto absolute translate-y-2/10" />
      <img src={scroll} alt="scroll" className="absolute w-[100vw] left-1/2 -translate-x-1/2"></img>
    </div>

    <div id="deck-divider" className="relative w-full">
      <img src={deckDivider} alt="deck divider" className="w-full h-auto absolute z-40 translate-y-55/10" />
    </div>

    <div id="timeline" className="relative w-full">
      <img src={belowdeckBg} alt="below deck background" className="w-full h-auto absolute translate-y-34/100" />
      <img src={leftItems} alt="left items" className="absolute w-[61vw] left-0 translate-y-43/100" />
      <img src={rightItems} alt="right items" className="absolute w-[55vw] right-0 translate-y-57/20" />
      <img src={timelineTitle} alt="timeline items" className="absolute w-[55vw] left-1/2 -translate-x-1/2 translate-y-31/10"/>

      <div className="relative z-50 ">
        <div id="frame 1" className="flex flex-col items-center translate-y-22/10">
          <img src={frame1} alt="malam puncak" className="w-[58vw]"></img>
          <h1 className="font-[Baskerville] text-[3vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>22<sup>nd</sup> August 2026</b></h1>
          <img src={dottedLine} alt="dotted line" className="absolute w-[2vw] translate-y-37/10"/>
        </div>

        <div id="frame 2" className="flex flex-col items-center translate-y-26/10">
          <img src={frame2} alt="treasure hunt" className="w-[58vw]"></img>
          <h1 className="font-[Baskerville] text-[3vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>1<sup>st</sup>-12<sup>nd</sup> September 2026</b></h1>
          <img src={dottedLine} alt="dotted line" className="absolute w-[2vw] translate-y-37/10"/>
        </div>
      
        <div id="frame 3" className="flex flex-col items-center translate-y-30/10">
          <img src={frame1} alt="feast" className="w-[58vw]"></img>
          <h1 className="font-[Baskerville] text-[3vw] text-[#F4F67E] drop-shadow-[0_0_2px_#FEFFD4]"><b>14<sup>th</sup>-26<sup>th</sup> September 2026</b></h1>
        </div>
      </div>
      
    </div>

    <div id="seafloor-divider" className="relative w-full z-10 translate-y-81/100">
      <img src={seaDivider} alt="sea floor divider" className="w-full h-auto"></img>
    </div>

    <div id="sea" className="relative w-full h-[auto] bg-[linear-gradient(0deg,_#0A086F,_#5098FC)] translate-y-5/100">
      <img src={topSea} alt="top sea" className="w-full h-auto "/>
      <img src={bottomSea} alt="bottom sea" className="w-full h-auto"/>
    </div>

    
  </div>
}
