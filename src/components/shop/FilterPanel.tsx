import React, { useId, useState } from 'react'
import { Slider } from 'radix-ui'
import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatPrice } from '@/utils/format'

export interface FacetOption {
  value: string
  label: string
  count: number
  swatch?: string
}

const VISIBLE = 6

const GroupHeader: React.FC<{ id: string; title: string; canReset: boolean; onReset: () => void }> = ({
  id,
  title,
  canReset,
  onReset,
}) => (
  <div className="mb-1.5 flex h-6 items-center justify-between">
    <h2 id={id} className="font-sans text-[14px] font-semibold tracking-normal">{title}</h2>
    <button
      type="button"
      disabled={!canReset}
      aria-label={`Reset ${title.toLowerCase()}`}
      onClick={onReset}
      className="cursor-pointer text-[12px] text-secondary hover:text-primary disabled:invisible"
    >
      Reset
    </button>
  </div>
)

interface FacetGroupProps {
  title: string
  options: FacetOption[]
  selected: string[]
  onChange: (next: string[]) => void
}

export const FacetGroup: React.FC<FacetGroupProps> = ({ title, options, selected, onChange }) => {
  const id = useId()
  const [expanded, setExpanded] = useState(false)
  if (options.length === 0) return null

  // A ticked option never hides behind "Show more".
  const shown = expanded ? options : options.filter((o, i) => i < VISIBLE || selected.includes(o.value))

  return (
    <div role="group" aria-labelledby={id}>
      <GroupHeader id={id} title={title} canReset={selected.length > 0} onReset={() => onChange([])} />
      {shown.map((option) => {
        const checked = selected.includes(option.value)
        return (
          <label
            key={option.value}
            className={cn(
              'group/row flex min-h-9 cursor-pointer items-center gap-2.5 text-[13px] lg:min-h-8',
              option.count === 0 && !checked && 'text-secondary/60'
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onChange(checked ? selected.filter((s) => s !== option.value) : [...selected, option.value])}
              className="peer sr-only"
            />
            <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border border-[#cfcfd4] bg-card text-white group-hover/row:border-primary peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
              {checked && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            {option.swatch && (
              <span className="h-3 w-3 shrink-0 rounded-full border border-black/15" style={{ background: option.swatch }} />
            )}
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className="min-w-7 rounded-md border border-border-custom px-1.5 text-center text-[11px] leading-[18px] tabular-nums text-secondary">
              {option.count}
            </span>
          </label>
        )
      })}
      {options.length > VISIBLE && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-2 h-9 w-full cursor-pointer rounded-full border border-border-custom bg-card text-[12px] font-medium hover:border-primary hover:bg-primary hover:text-white"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  )
}

interface PriceRangeProps {
  /** Distinct prices, ascending. The slider steps through these, so cheap items aren't squashed by one expensive one. */
  prices: number[]
  min: number | null
  max: number | null
  onChange: (min: number | null, max: number | null) => void
}

export const PriceRange: React.FC<PriceRangeProps> = ({ prices, min, max, onChange }) => {
  const id = useId()
  const [drag, setDrag] = useState<number[] | null>(null)
  if (prices.length < 2) return null

  const last = prices.length - 1
  const from = min === null ? 0 : prices.findIndex((p) => p >= min)
  const to = max === null ? last : prices.findLastIndex((p) => p <= max)
  const low = from === -1 ? last : from
  const [a, b] = drag ?? [low, Math.max(low, to)]

  return (
    <div role="group" aria-labelledby={id}>
      <GroupHeader id={id} title="Price" canReset={min !== null || max !== null} onReset={() => onChange(null, null)} />
      <Slider.Root
        min={0}
        max={last}
        value={[a, b]}
        onValueChange={setDrag}
        onValueCommit={([x, y]) => {
          setDrag(null)
          onChange(x === 0 ? null : prices[x], y === last ? null : prices[y])
        }}
        className="relative mx-0.5 flex h-7 touch-none select-none items-center"
      >
        <Slider.Track className="relative h-1.5 grow rounded-full bg-border-custom">
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        {[a, b].map((step, i) => (
          <Slider.Thumb
            key={i}
            aria-label={i === 0 ? 'Lowest price' : 'Highest price'}
            aria-valuetext={formatPrice(prices[step])}
            className="block h-4 w-4 cursor-grab rounded-full border-[3px] border-card bg-primary shadow-[0_0_0_1px_var(--color-primary)] active:cursor-grabbing"
          />
        ))}
      </Slider.Root>
      <div className="mt-1 flex justify-between text-[12px] tabular-nums">
        <span>{formatPrice(prices[a])}</span>
        <span>{formatPrice(prices[b])}</span>
      </div>
    </div>
  )
}
