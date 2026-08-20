import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FlowBackButton } from '@/components/flow-back-button'
import { AuthenticatedNavbar } from '@/components/tickets/ticket-page-shell'
import { assetUrl } from '@/lib/assets'

const backgroundMap = assetUrl('website-login-bg.webp')
const crewMarksGrid = assetUrl('maxchallenge/sail/crew-marks-grid.svg')
const maxchallengepapersail = assetUrl('maxchallenge/sail/maxchallengepapersail.svg')
const sailTitle = assetUrl('maxchallenge/sail/sail-title.svg')
const sailTag = assetUrl('maxchallenge/sail/maxchallenge-tag-sail.svg')
const welcomeText = assetUrl('maxchallenge/sail/welcome-text.svg')
const seeYouAtState = assetUrl('maxchallenge/sail/see-you-at-state.svg')

export const Route = createFileRoute('/_authenticated/maxchallenge_/sail')({
  component: MaxChallengeSailPage,
})

function MaxChallengeSailPage() {
  const { t } = useTranslation()

  return (
    <div className="font-['Poppins',sans-serif] text-white">
      <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#2b1608] px-4 py-8 sm:px-8 sm:py-12">
        {/* Background Image */}
        <img src={backgroundMap} alt="" className="absolute inset-0 -z-30 h-full w-full object-cover object-center" />

        {/* FULL-SCREEN GLASSY OVERLAY ON TOP OF THE BACKGROUND IMAGE */}
        <div className="absolute inset-0 -z-20 bg-black/25 backdrop-blur-sm" />

        <FlowBackButton to="/maxchallenge" />

        {/* The paper container (back to standard sizing) */}
        <div className="relative mx-auto aspect-[598/844] w-full min-w-[480px] max-w-[850px] sm:min-w-[650px]">
          <img src={maxchallengepapersail} alt="" className="absolute inset-0 -z-10 h-full w-full select-none object-contain" />

          {/* Content boundaries */}
          <div className="absolute top-[17%] right-[12%] bottom-[18%] left-[20%]">
          
          {/* SAIL Ribbon */}
          <div className="absolute top-0 left-0 w-[42%] -rotate-2">
            <img 
              src={sailTitle} 
              alt={t('quest1.sail', 'SAIL')} 
              className="w-full select-none object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]" 
            />
          </div>

          {/* 1st Quest Tag */}
          <div className="absolute top-[1%] right-0 w-[48%]">
            <img 
              src={sailTag} 
              alt={t('quest1.questTitle', '1st Quest: Collect your Crew Marks!')} 
              className="w-full select-none object-contain" 
            />
          </div>

          {/* Welcome Text Image */}
          <div className="absolute top-[17%] left-0 w-full">
            <img 
              src={welcomeText} 
              alt={t(
                'quest1.instructionsAlt', 
                'Welcome to SAIL. Visit the selected organization booths, interact with them, and complete one fun activity at each booth to earn a sticker.'
              )} 
              className="w-full select-none object-contain" 
            />
          </div>

          {/* Crew Marks Grid */}
          <div className="absolute top-[42%] left-[2%] w-[96%]">
            <img
              src={crewMarksGrid}
              alt={t('quest1.gridAlt', 'Crew marks category grid')}
              className="w-full select-none object-contain"
            />
          </div>

          {/* Warning Text */}
          <div className="absolute bottom-[8%] left-[2%] w-[96%] text-center">
            <p className="font-['Libre_Baskerville',Georgia,serif] text-[clamp(0.6rem,1.5vw,0.7rem)] font-bold italic leading-snug text-[#a01818]">
              <span className="mr-1">!</span>
              {t('quest1.warning', 'Make sure to COMPLETE ALL STAMPS by category to finish the quest')}
            </p>
          </div>

          {/* SEE YOU AT STATE RIBBON */}
          <div className="absolute -bottom-[22%] -right-[2%] w-[80%] rotate-[-6deg] sm:-bottom-[15%] sm:-right-[15%] sm:w-[85%]">
            <img 
              src={seeYouAtState} 
              alt={t('quest1.seeYouAtStage', 'SEE YOU AT STAGE')}
              className="w-full select-none object-contain drop-shadow-lg"
            />
          </div>

          </div>
        </div>
      </main>
      <AuthenticatedNavbar activeItem="Challenge" />
    </div>
  )
}
