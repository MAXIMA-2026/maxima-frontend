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

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  // functions ig


  return <div id="hero" className="w-full flex-col overflow-x-hidden">
    <div id="title" className="relative z-20w-full bg-[radial-gradient(circle,_#A2D7FF,_#63CEFF)]">
      {/* background */}
      <img src={sun} alt="Sun" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="cloud" className="w-7/10 h-auto absolute bottom-0 left-1/2 -translate-y-4/10 -translate-x-11/20" />
      {/* midground */}
      <img src={island1} alt="island" className="w-[21vw] h-auto absolute top-0" />
      <img src={boat} alt="boat" className="w-[28vw] z-20 h-auto absolute top-4/30 right-0 " />
      {/* foreground */}
      <div className="absolute  w-6/10 left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/4 flex flex-col items-center">
        <img src={TitleSvg} alt="title"/>
        {/* yo me from the future fix the button itu kayaknya size not responsive because of text size */}
        <button className='bg-gradient-to-r from-[#8C1F01] to-[#A42500] shadow-[0_12px_0px_#52271A] text-white -mt-5 px-10 py-3 rounded-lg text-2xl font-[Poppins] hover:from-[#D05B00] hover:to-[#F3A900] hover:scale-105 hover:shadow-[0_12px_0px_#9A4605] transition-colors duration-300'>
          <b>Begin your journey</b>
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
      <img src={scroll} alt="scroll" className="absolute "></img>
    </div>


    
  </div>
}
