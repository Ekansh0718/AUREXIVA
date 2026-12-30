import React from 'react'
import { cn } from '@/utils/cn'

/** Colour words used in the catalogue. More specific words come first. */
const COLOR_HEX: [string, string][] = [
  ['midnight gold', '#B99A5B'],
  ['rose gold', '#D9A79A'],
  ['neon green', '#7BE33C'],
  ['leaf-green', '#5E9C3A'],
  ['olive', '#6B6B3A'],
  ['dark green', '#1F4A35'],
  ['dark blue', '#1E2F55'],
  ['navy', '#1C2540'],
  ['sky blue', '#8CC4EA'],
  ['teal', '#1F7A7D'],
  ['charcoal', '#3B3C40'],
  ['maroon', '#6A1B2A'],
  ['khaki', '#B5A27A'],
  ['beige', '#DCCBB0'],
  ['peach', '#F6BFA0'],
  ['orange', '#E8742C'],
  ['yellow', '#F0C92E'],
  ['brown', '#6F4A32'],
  ['pink', '#EFA3B8'],
  ['white', '#FFFFFF'],
  ['black', '#17171A'],
  ['grey', '#9A9CA3'],
  ['green', '#2F8050'],
  ['blue', '#2F5FB3'],
  ['red', '#C62F2B'],
]

/** "Beige/Black" gives two colours. Null when any part is not a known colour. */
const toHexes = (name: string): string[] | null => {
  const hexes = name
    .toLowerCase()
    .split(/[/+]/)
    .map((part) => COLOR_HEX.find(([word]) => part.includes(word))?.[1])
  return hexes.every((hex) => hex !== undefined) ? (hexes as string[]) : null
}

interface ColorSwatchesProps {
  options: string[]
  value: string
  onChange: (value: string) => void
}

export const ColorSwatches: React.FC<ColorSwatchesProps> = ({ options, value, onChange }) => {
  if (options.length === 0) return null
  return (
    <div role="group" aria-label="Colour">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const hexes = toHexes(option)
          return (
            <button
              key={option}
              type="button"
              title={option}
              aria-label={option}
              aria-pressed={value === option}
              onClick={() => onChange(option)}
              className={cn(
                'grid h-13 min-w-14 cursor-pointer place-items-center rounded-lg border bg-tile px-3 text-[13px]',
                value === option ? 'border-primary' : 'border-transparent hover:border-secondary'
              )}
            >
              {hexes ? (
                <span className="flex h-7 w-7 overflow-hidden rounded-full border border-black/15">
                  {hexes.map((hex, i) => (
                    <span key={i} className="flex-1" style={{ backgroundColor: hex }} />
                  ))}
                </span>
              ) : (
                option
              )}
            </button>
          )
        })}
      </div>
      {/* A swatch without a dot already spells out its name. */}
      {(!value || toHexes(value)) && (
        <p className="mt-2 text-[13px] text-secondary">{value || 'Choose a colour'}</p>
      )}
    </div>
  )
}
