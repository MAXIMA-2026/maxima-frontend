import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const pressableGradientButtonVariants = cva(
  "flex w-full cursor-pointer items-center justify-center border-0 bg-linear-to-r font-['Poppins',sans-serif] font-bold leading-none text-[#e9e9e9]! no-underline outline-none transition duration-150 ease-out hover:text-[#e9e9e9]! focus-visible:ring-4 focus-visible:ring-white/60 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70",
  {
    variants: {
      variant: {
        primary:
          'from-[#701900] via-[#8c1f01] to-[#a42500] [--pressable-shadow:#52271a] hover:from-[#8d2500] hover:via-[#ad2d03] hover:to-[#ca3a05]',
        secondary:
          'from-[#a43900] via-[#c77227] to-[#ff9e03] [--pressable-shadow:#b04e03] hover:from-[#c04a06] hover:via-[#df8730] hover:to-[#ffb033]',
      },
      size: {
        fluid:
          'h-[clamp(15px,4.17vw,60px)] w-[clamp(88px,23.82vw,343px)] rounded-[clamp(3.75px,1.04vw,15px)] px-0 text-[clamp(7.5px,2.08vw,30px)] [box-shadow:0_clamp(3px,0.83vw,12px)_0_0_var(--pressable-shadow),0_clamp(5.5px,1.53vw,22px)_clamp(1.5px,0.42vw,6px)_0_rgba(32,32,32,0.12)] hover:-translate-y-[clamp(1px,0.14vw,2px)] active:translate-y-[clamp(3px,0.83vw,12px)] active:[box-shadow:0_0_0_0_var(--pressable-shadow),0_clamp(2px,0.56vw,8px)_clamp(1.5px,0.42vw,6px)_0_rgba(32,32,32,0.12)]',
        phone:
          'h-10 rounded-lg px-5 text-base shadow-[0_6px_0_0_var(--pressable-shadow),0_12px_16px_0_rgba(32,32,32,0.45)] hover:-translate-y-0.5 active:translate-y-1.5 active:shadow-[0_0_0_0_var(--pressable-shadow),0_4px_8px_0_rgba(32,32,32,0.3)] min-[390px]:h-11 min-[390px]:text-lg',
        sm: 'h-12 rounded-xl px-6 text-lg shadow-[0_8px_0_0_var(--pressable-shadow),0_16px_20px_0_rgba(32,32,32,0.5)] hover:-translate-y-0.5 active:translate-y-2 active:shadow-[0_0_0_0_var(--pressable-shadow),0_6px_10px_0_rgba(32,32,32,0.35)] sm:text-xl',
        default:
          'h-16 rounded-2xl px-8 text-2xl shadow-[0_12px_0_0_var(--pressable-shadow),0_22px_24px_0_rgba(32,32,32,0.5)] hover:-translate-y-0.5 active:translate-y-3 active:shadow-[0_0_0_0_var(--pressable-shadow),0_8px_14px_0_rgba(32,32,32,0.35)] sm:text-3xl',
        lg: 'h-20 rounded-2xl px-10 text-3xl shadow-[0_16px_0_0_var(--pressable-shadow),0_28px_28px_0_rgba(32,32,32,0.5)] hover:-translate-y-0.5 active:translate-y-4 active:shadow-[0_0_0_0_var(--pressable-shadow),0_10px_16px_0_rgba(32,32,32,0.35)] sm:text-4xl',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

type PressableGradientButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof pressableGradientButtonVariants> & {
  asChild?: boolean
}

function PressableGradientButton({
  asChild = false,
  children,
  className,
  variant = 'primary',
  size = 'default',
  ...props
}: PressableGradientButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="pressable-gradient-button"
      data-size={size}
      data-variant={variant}
      className={cn(pressableGradientButtonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </Comp>
  )
}

export { PressableGradientButton, pressableGradientButtonVariants }
