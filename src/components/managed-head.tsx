import { useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { HeadContent } from '@tanstack/react-router'

const STATIC_SEO_SELECTOR = '[data-static-seo]'

export function ManagedHead() {
  useLayoutEffect(() => {
    document.head
      .querySelectorAll(STATIC_SEO_SELECTOR)
      .forEach((element) => element.remove())
  }, [])

  return createPortal(<HeadContent />, document.head)
}
