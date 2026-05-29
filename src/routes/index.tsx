import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import TitleSvg from '../assets/title.svg'
import sun from '../assets/sun.svg'
import island1 from '../assets/island.svg'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  // functions ig


  return <div id="home-container" className="flex-col">
    <div id="hero" className="relative bg-[radial-gradient(circle,_#A2D7FF,_#63CEFF)]">
      <img src={sun} alt="Sun" className="w-full h-full rotate-[-150] brightness-130 " />
      <img src={island1} alt="island" className="w-[20vw] h-auto absolute bottom-0" />
      <img src={TitleSvg} alt="title" className='w-[848.94px] h-[531.52px] absolute top-0 left-1/5' />
    </div>
    
  </div>
}
