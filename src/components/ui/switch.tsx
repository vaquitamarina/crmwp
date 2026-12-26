"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

// Rectangular track: product green when on, whatever the accent.
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-[5px] p-[3px] transition-colors pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[checked]:bg-tone-green data-[unchecked]:bg-[#7f8680]",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-4 rounded-[3px] bg-card transition-transform",
          "data-[checked]:translate-x-4.5 data-[unchecked]:translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
