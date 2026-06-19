import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import TitleSvg from '../assets/title.svg'
import sun from '../assets/sun.svg'
import island1 from '../assets/island.svg'
import cloud from '../assets/cloud.svg'
import boat from '../assets/boat.svg'
import sea from '../assets/sea.svg'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  // functions ig


  return <div id="home-container" className="flex-col">
    <div id="hero" className="relative w-screen h-screen bg-[radial-gradient(circle,_#A2D7FF,_#63CEFF)]">
      {/* background */}
      <img src={sun} alt="Sun" className="w-full h-auto rotate-[-150] brightness-140 " />
      <img src={cloud} alt="cloud" className="w-8/10 h-auto absolute bottom-0 left-0" />
      {/* midground */}
      <img src={island1} alt="island" className="w-[20vw] h-auto absolute top-0" />
      {/* foreground */}
      <div className="absolute  w-6/10 left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/4 flex flex-col items-center">
        <img src={TitleSvg} alt="title" className='' />
        <button className='bg-[#8C1F01] text-white px-6 py-3 rounded-lg text-lg font-[Poppins] hover:bg-[#FFA500] transition-colors duration-300'>
          <b>Begin your journey</b>
        </button>
      </div>
    </div>
    
  </div>
}
