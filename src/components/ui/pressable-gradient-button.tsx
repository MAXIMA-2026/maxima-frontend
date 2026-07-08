import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'

import { cn } from '@/lib/utils'

type PressableGradientButtonProps = React.ComponentProps<'button'> & {
  asChild?: boolean
  variant?: 'default'
}

function PressableGradientButton({
  asChild = false,
  className,
  variant = 'default',
  ...props
}: PressableGradientButtonProps) {
  const Comp = asChild ? Slot : 'button'
  const variantClass =
    variant === 'default'
      ? 'from-[#701900] via-[#8c1f01] to-[#a42500] shadow-[#52271a] hover:from-[#8d2500] hover:via-[#ad2d03] hover:to-[#ca3a05]'
      : ''

  return (
    <Comp
      className={cn(
        'flex h-16 w-full cursor-pointer items-center justify-center rounded-2xl border-0 bg-linear-to-r px-8 text-center text-2xl font-bold leading-none !text-[#e9e9e9] no-underline shadow-[0_12px_0_0_var(--tw-shadow-color),0_22px_24px_0_rgba(32,32,32,0.5)] outline-none transition duration-150 ease-out hover:-translate-y-0.5 hover:!text-white focus-visible:ring-4 focus-visible:ring-white/60 active:translate-y-3 active:shadow-[0_0_0_0_var(--tw-shadow-color),0_8px_14px_0_rgba(32,32,32,0.35)] sm:text-3xl',
        variantClass,
        className,
      )}
      {...props}
    />
  )
}

export { PressableGradientButton }
