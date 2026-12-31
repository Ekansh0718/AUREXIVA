import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { QuickView, type FlightOrigin } from '@/components/wardrobe/QuickView'
import { formatPrice } from '@/utils/format'
import { wardrobeImage, type WardrobePiece } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

const RAIL_TOP = 14
const DRIFT = 14 // px per second while nobody is touching the rail
const TITLE = 'Pieces worth hanging on to.'

interface Slot {
  piece: WardrobePiece
  copy: number
  index: number
}

interface Body {
  open: number
  openV: number
  sway: number
  swayV: number
  x: number
  y: number
}

const mod = (n: number, m: number) => ((n % m) + m) % m

/**
 * A clothes rail of real products. Pieces hang side-on, turn to face you on
 * hover (or when centred, on touch), and come off the rail on click.
 * All motion runs in one rAF loop that writes transforms directly.
 */
export const WardrobeRail: React.FC<{ pieces: WardrobePiece[] }> = ({ pieces }) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<SVGSVGElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [opened, setOpened] = useState<{ index: number; origin: FlightOrigin } | null>(null)
  const [isTouch] = useState(() => window.matchMedia('(hover: none)').matches)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const sag = Math.min(46, size.w * 0.045)
  const pieceH = Math.max(0, Math.min(330, size.h - RAIL_TOP - sag - 14))
  const gap = pieceH * 0.46
  const loop = pieces.length * gap
  const copies = loop > 0 ? Math.max(1, Math.ceil((size.w + pieceH * 2) / loop)) : 1

  const slots = useMemo<Slot[]>(
    () =>
      Array.from({ length: copies }, (_, copy) => pieces.map((piece, i) => ({ piece, copy, index: copy * pieces.length + i }))).flat(),
    [pieces, copies]
  )

  // Everything the loop reads lives in refs, so React never re-renders per frame.
  const bodies = useRef<Body[]>([])
  const motion = useRef({ offset: 0, v: 0, intro: 1, dragging: false, moved: 0, focus: -1, px: -1, py: -1, lastX: 0, lastT: 0, glide: null as number | null })
  const openedRef = useRef<number | null>(null)
  openedRef.current = opened?.index ?? null

  const dims = useCallback(
    (slot: Slot) => {
      const h = pieceH * slot.piece.art.scale
      return { h, front: (slot.piece.art.front / slot.piece.art.height) * h, side: (slot.piece.art.side / slot.piece.art.height) * h }
    },
    [pieceH]
  )

  useEffect(() => {
    if (!size.w || slots.length === 0) return
    const total = slots.length * gap
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const m = motion.current
    if (reduce) m.intro = 0
    while (bodies.current.length < slots.length) bodies.current.push({ open: 0, openV: 0, sway: 0, swayV: 0, x: 0, y: 0 })
    const sizes = slots.map(dims)
    const railY = (x: number) => RAIL_TOP + sag * (1 - Math.min(1, Math.abs(x / (size.w / 2))) ** 2)

    let raf = 0
    let last = performance.now()
    let lastV = 0
    let shown: number | null = -1

    const frame = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000)
      last = now
      const paused = openedRef.current !== null
      const pointerIn = m.px >= 0 && !isTouch

      // Which piece faces the viewer
      let target = -1
      if (paused) target = openedRef.current as number
      else if (m.focus >= 0) target = m.focus
      else if (isTouch) {
        let best = Infinity
        for (let i = 0; i < slots.length; i++) {
          const d = Math.abs(bodies.current[i].x)
          if (d < best) { best = d; target = i }
        }
      } else if (pointerIn && !m.dragging && m.intro < 0.05) {
        let best = Infinity
        for (let i = 0; i < slots.length; i++) {
          const b = bodies.current[i]
          const half = Math.max(gap * 0.5, (sizes[i].side + (sizes[i].front - sizes[i].side) * b.open) / 2)
          const d = Math.abs(m.px - size.w / 2 - b.x)
          // the piece already turned keeps the pointer until it truly leaves
          const score = d - (i === shown ? half * 0.5 : 0)
          if (d < half && m.py < b.y + sizes[i].h + 12 && score < best) { best = score; target = i }
        }
      }

      // Rail travel
      if (!m.dragging && !paused) {
        if (m.glide !== null) {
          const d = m.glide - m.offset
          m.v = d * 7
          if (Math.abs(d) < 0.5) m.glide = null
        } else {
          const idle = target < 0 && !reduce && !isTouch ? -DRIFT : 0
          m.v += (idle - m.v) * (1 - Math.exp(-dt * 2.6))
        }
        m.offset += m.v * dt
      } else if (m.dragging && now - m.lastT > 60) m.v *= 0.8
      if (m.intro > 0) m.intro = Math.max(0, m.intro - dt / 1.5)
      const slide = m.intro ** 3 * size.w * 0.75
      const travelV = m.v - (m.intro > 0 ? 3 * m.intro ** 2 * size.w * 0.5 : 0)
      const accel = travelV - lastV
      lastV = travelV

      // Turn (spring) and sway (pendulum)
      const list = bodies.current
      for (let i = 0; i < slots.length; i++) {
        const b = list[i]
        const goal = i === target ? 1 : 0
        if (reduce) b.open = goal
        else {
          b.openV += ((goal - b.open) * 120 - b.openV * 19) * dt
          b.open += b.openV * dt
          const stiff = 34 + (i % 5) * 3
          b.swayV += (-b.sway * stiff - b.swayV * 3.4) * dt - Math.max(-60, Math.min(60, accel)) * 0.16
          b.swayV += (i % 2 ? 1 : 0.8) * Math.sin(now / 1100 + i) * 0.05
          b.sway = Math.max(-16, Math.min(16, b.sway + b.swayV * dt))
        }
        b.x = mod(i * gap + m.offset + total / 2, total) - total / 2 + slide
      }

      for (let i = 0; i < slots.length; i++) {
        const b = list[i]
        const el = itemRefs.current[i]
        if (!el) continue
        let x = b.x
        // Neighbours step aside for whatever is turned towards you
        for (let j = 0; j < slots.length; j++) {
          const o = list[j].open
          if (j !== i && o > 0.002) {
            const d = b.x - list[j].x
            const near = Math.max(0, 1 - Math.abs(d) / (size.w * 0.9))
            x += Math.sign(d) * o * Math.max(0, (sizes[j].front - gap * 0.6) / 2) * near
          }
        }
        const y = railY(x)
        b.y = y
        const visible = Math.abs(x) < size.w / 2 + sizes[i].front
        el.style.visibility = visible ? 'visible' : 'hidden'
        if (!visible) continue
        const slope = (-2 * sag * x) / (size.w / 2) ** 2
        el.style.transform = `translate3d(${x.toFixed(2)}px,${(y - 3).toFixed(2)}px,0) rotate(${(b.sway + slope * 12).toFixed(3)}deg)`
        el.style.zIndex = b.open > 0.3 ? '5' : '1'
        el.style.opacity = openedRef.current === i ? '0' : String(Math.min(1, (1 - m.intro) * 2.2))
        const o = Math.max(0, Math.min(1.06, b.open))
        const [side, front] = [el.children[0] as HTMLElement, el.children[1] as HTMLElement]
        const showFront = o >= 0.42
        // Flat pieces get no 3D transform at all: far fewer GPU layers to composite.
        // Writes are skipped when nothing changed.
        const turned = o < 0.004 ? 'none' : `perspective(900px) rotateY(${(showFront ? -90 * (1 - Math.min(1.06, (o - 0.42) / 0.58)) : (o / 0.42) * 90).toFixed(2)}deg)`
        const [shownFace, hiddenFace] = showFront ? [front, side] : [side, front]
        if (shownFace.style.transform !== turned) shownFace.style.transform = turned
        if (shownFace.style.display !== 'block') shownFace.style.display = 'block'
        if (hiddenFace.style.display !== 'none') hiddenFace.style.display = 'none'
      }

      if (progressRef.current) {
        const p = mod(-m.offset, loop) / loop
        progressRef.current.style.transform = `translateX(${(p * 200).toFixed(1)}%)`
      }
      if (target !== shown) {
        shown = target
        setActiveIndex(target < 0 ? null : target % pieces.length)
      }
      raf = requestAnimationFrame(frame)
    }

    // Only animate while the rail is on screen
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    if (stageRef.current) io.observe(stageRef.current)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [size, slots, gap, sag, loop, dims, isTouch, pieces.length])

  const openPiece = useCallback(
    (index: number) => {
      const stage = stageRef.current?.getBoundingClientRect()
      const b = bodies.current[index]
      const el = itemRefs.current[index]
      if (!stage || !b || !el) return
      // Read the real on-screen position, so the piece lifts off exactly where it hangs
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      motion.current.focus = -1
      setOpened({
        index,
        origin: { x: stage.left + stage.width / 2 + matrix.m41, y: stage.top + matrix.m42, height: dims(slots[index]).h },
      })
    },
    [dims, slots]
  )

  const hitTest = (clientX: number, clientY: number) => {
    const stage = stageRef.current?.getBoundingClientRect()
    if (!stage) return -1
    const px = clientX - stage.left - stage.width / 2
    const py = clientY - stage.top
    let best = Infinity
    let hit = -1
    slots.forEach((slot, i) => {
      const b = bodies.current[i]
      const el = itemRefs.current[i]
      if (!b || !el || el.style.visibility === 'hidden') return
      const d = dims(slot)
      const x = new DOMMatrixReadOnly(el.style.transform).m41
      const half = Math.max(gap * 0.5, (d.side + (d.front - d.side) * b.open) / 2)
      const dist = Math.abs(px - x) - (b.open > 0.5 ? half * 0.5 : 0)
      if (Math.abs(px - x) < half && py < b.y + d.h + 12 && dist < best) {
        best = dist
        hit = i
      }
    })
    return hit
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    Object.assign(motion.current, { dragging: true, moved: 0, lastX: e.clientX, lastT: performance.now(), glide: null, focus: -1 })
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const m = motion.current
    const stage = e.currentTarget.getBoundingClientRect()
    m.px = e.clientX - stage.left
    m.py = e.clientY - stage.top
    if (!m.dragging) return
    const dx = e.clientX - m.lastX
    const now = performance.now()
    m.moved += Math.abs(dx)
    if (m.moved > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
    m.offset += dx
    m.v = m.v * 0.6 + (dx / Math.max(8, now - m.lastT)) * 1000 * 0.4
    m.lastX = e.clientX
    m.lastT = now
  }
  const endDrag = (e: React.PointerEvent, cancelled = false) => {
    const m = motion.current
    if (!m.dragging) return
    m.dragging = false
    if (cancelled || m.moved > 6) return
    m.v = 0
    const hit = hitTest(e.clientX, e.clientY)
    if (hit >= 0) openPiece(hit)
  }

  // Trackpad sideways scrolling; vertical scrolling is left to the page
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      motion.current.offset -= e.deltaX
      motion.current.v = -e.deltaX * 12
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const focusPiece = (index: number, viaKeyboard: boolean) => {
    if (!viaKeyboard) return
    const m = motion.current
    m.focus = index
    m.glide = m.offset - bodies.current[index].x
  }

  const active = activeIndex === null ? null : pieces[activeIndex]?.product
  const railPath = `M 0 ${RAIL_TOP} Q ${size.w / 2} ${RAIL_TOP + sag * 2} ${size.w} ${RAIL_TOP}`

  return (
    <section aria-label="The wardrobe" className="relative flex h-[min(calc(100svh-6rem),640px)] min-h-[500px] flex-col overflow-hidden bg-background">
      <div className="px-4 pt-7 text-center sm:pt-9">
        <p className="text-[11px] font-medium text-secondary">
          <span className="font-semibold text-primary">The wardrobe</span>
          <span className="mx-2.5 text-border-custom">|</span>
          Clothing and bags
        </p>
        <h1 className="mt-2.5 text-[clamp(1.75rem,4.4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.04em]">
          {TITLE.split(' ').map((word, i) => (
            <span key={i} className="rail-word" style={{ animationDelay: `${120 + i * 70}ms` }}>
              {word}{' '}
            </span>
          ))}
        </h1>
      </div>

      <div
        ref={stageRef}
        className="relative mt-5 min-h-0 flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing sm:mt-7"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={(e) => endDrag(e, true)}
        onPointerLeave={(e) => {
          motion.current.px = -1
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) motion.current.dragging = false
        }}
      >
        {size.w > 0 && (
          <svg ref={railRef} className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-20 w-full" viewBox={`0 0 ${size.w} 80`} aria-hidden>
            <defs>
              <linearGradient id="rail-steel" x1="0" x2="1">
                <stop offset="0" stopColor="#b9babf" />
                <stop offset="0.5" stopColor="#77797f" />
                <stop offset="1" stopColor="#b9babf" />
              </linearGradient>
            </defs>
            <path d={railPath} fill="none" stroke="url(#rail-steel)" strokeWidth="6" />
            <path d={railPath} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.4" transform="translate(0 -1.4)" />
          </svg>
        )}

        {slots.map((slot) => {
          const { product } = slot.piece
          const { h, front, side } = dims(slot)
          return (
            <button
              key={slot.index}
              ref={(el) => {
                itemRefs.current[slot.index] = el
              }}
              type="button"
              tabIndex={slot.copy === 0 ? 0 : -1}
              aria-hidden={slot.copy === 0 ? undefined : true}
              aria-label={`${product.name}, ${formatPrice(product.price)}. Look closer`}
              className="pointer-events-none absolute left-1/2 top-0 h-0 w-0 opacity-0 transition-none will-change-transform [transform-origin:0_0] focus-visible:outline-none"
              onFocus={(e) => focusPiece(slot.index, e.currentTarget.matches(':focus-visible'))}
              onBlur={() => {
                motion.current.focus = -1
              }}
              onClick={() => openPiece(slot.index)}
            >
              <img
                src={wardrobeImage(product.slug, 'side')}
                alt=""
                draggable={false}
                decoding="async"
                className="absolute top-0 max-w-none"
                style={{ height: h, width: side, left: -side / 2 }}
              />
              <img
                src={wardrobeImage(product.slug, 'front')}
                alt=""
                draggable={false}
                decoding="async"
                className="absolute top-0 max-w-none hidden"
                style={{ height: h, width: front, left: -front / 2 }}
              />
              <span
                className="absolute left-1.5 whitespace-nowrap rounded-[3px] bg-white px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-primary shadow-[0_1px_4px_rgba(17,17,19,0.22)]"
                style={{ top: h * 0.1 }}
              >
                {formatPrice(product.price)}
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-x-6 px-4 pb-5 pt-2 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div className="min-h-10 min-w-0 text-left" aria-hidden>
          {active ? (
            <div key={active.id} className="rail-caption">
              <p className="truncate text-[13px] font-semibold">{active.name}</p>
              <p className="text-[13px] text-secondary">{formatPrice(active.price)}</p>
            </div>
          ) : (
            <p className="pt-5 text-[12px] text-secondary">{isTouch ? 'Swipe the rail, tap a piece' : 'Hover a piece, click to look closer'}</p>
          )}
        </div>
        <span className="mx-auto mb-1 hidden h-[2px] w-28 overflow-hidden bg-border-custom sm:block" aria-hidden>
          <span ref={progressRef} className="block h-full w-1/3 bg-primary" />
        </span>
        <Link
          to="/products"
          className={cn('inline-flex items-center gap-2 justify-self-end border-b border-primary pb-1 text-[13px] font-semibold hover:opacity-60')}
        >
          Shop everything <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {opened && slots[opened.index] && (
        <QuickView
          piece={slots[opened.index].piece}
          position={(opened.index % pieces.length) + 1}
          count={pieces.length}
          origin={opened.origin}
          onClosed={() => setOpened(null)}
        />
      )}
    </section>
  )
}
