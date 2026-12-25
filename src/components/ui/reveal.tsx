"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Fades its children in the first time they scroll into view. Give
 * siblings increasing `index` values to cascade them.
 */
export function Reveal({
  index = 0,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { index?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { threshold: 0.05 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-visible={visible}
      className={cn("reveal", className)}
      style={{ "--reveal-delay": `${index * 70}ms` } as React.CSSProperties}
      {...props}
    >
      {children}
    </div>
  )
}
