"use client"

import type { CSSProperties } from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        style: {
          "--normal-bg": "#f9fafb",
          "--normal-border": "#e5e7eb",
          "--normal-text": "#111827",
          borderRadius: "0.75rem",
          boxShadow: "0 18px 45px rgba(15,23,42,0.12)",
        } as CSSProperties,
        className:
          "backdrop-blur-sm border border-slate-200/80 shadow-lg text-sm",
      }}
      {...props}
    />
  )
}

export { Toaster }
