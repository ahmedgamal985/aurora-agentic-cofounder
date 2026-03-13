import React from 'react'

const iconSize = 40

export function FoundationIcon() {
  return (
    <svg width={iconSize} height={iconSize} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" fill="rgba(236,72,153,0.2)" stroke="rgba(236,72,153,0.5)" strokeWidth="1.5" />
      <circle cx="20" cy="14" r="4" fill="#f97316" />
      <path d="M20 18v8l-6 6M20 18v8l6 6" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function PlanningIcon() {
  return (
    <svg width={iconSize} height={iconSize} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="6" width="24" height="28" rx="2" fill="rgba(59,130,246,0.2)" stroke="rgba(59,130,246,0.6)" strokeWidth="1.5" />
      <path d="M8 14h24M14 14v14M20 14v10M26 14v6" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function LaunchIcon() {
  return (
    <svg width={iconSize} height={iconSize} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 8l-4 12H8l10 8-4 12 10-10 10 10-4-12 10-8h-8L20 8z" fill="rgba(239,68,68,0.3)" stroke="#ef4444" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export function GrowthIcon() {
  return (
    <svg width={iconSize} height={iconSize} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 28V18h6v10H6zM14 28V12h6v16h-6zM22 28V14h6v14h-6zM30 28V8h6v20h-6z" fill="rgba(34,197,94,0.3)" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function FinancialsIcon() {
  return (
    <svg width={iconSize} height={iconSize} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="16" fill="rgba(234,179,8,0.2)" stroke="rgba(234,179,8,0.7)" strokeWidth="1.5" />
      <text x="20" y="25" textAnchor="middle" fill="#eab308" fontSize="18" fontWeight="bold">$</text>
    </svg>
  )
}

const sectionIcons: Record<string, React.FC> = {
  '01': FoundationIcon,
  '02': PlanningIcon,
  '03': LaunchIcon,
  '04': GrowthIcon,
  '05': FinancialsIcon,
}

export function getSectionIcon(id: string): React.FC {
  return sectionIcons[id] || FoundationIcon
}
