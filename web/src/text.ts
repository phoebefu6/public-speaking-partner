import type { CSSProperties } from 'react'
import type { Talk } from './types'

export type Kind = 'line' | 'fragment' | 'question' | 'fixed'
export interface Sentence { text: string; words: number; kind: Kind; para: number }

const LABEL = /^([A-Z][A-Za-z.'’-]*(?:\s+[A-Z][A-Za-z.'’-]*){0,3}):\s*/
const STAGE = /\((?:Applause|Laughter|Music|Video|Audio|Cheers|Singing)[^)]*\)/gi

/** Split a talk into sentences - the raw material for its waveform. */
export function sentencesOf(t: Talk): Sentence[] {
  const paras = t.reviewed && t.reviewed.length === t.paragraphs.length ? t.reviewed : t.paragraphs
  // A sentence counts as fixed only if a real edit (grammar or transcript) landed in its own paragraph.
  const fixed: Record<number, string[]> = {}
  for (const c of t.corrections || []) {
    if ((c.type === 'g' || c.type === 't') && c.now && c.was !== c.now) (fixed[c.p] ??= []).push(c.now.trim())
  }
  const out: Sentence[] = []
  paras.forEach((p, para) => {
    const body = p.replace(LABEL, '').replace(STAGE, ' ')
    for (const raw of body.match(/[^.!?]+[.!?]+["”']?|[^.!?]+$/g) || []) {
      const text = raw.trim()
      if (!text) continue
      const words = text.split(/\s+/).length
      let kind: Kind = 'line'
      if ((fixed[para] || []).some((f) => text.includes(f))) kind = 'fixed'
      else if (text.endsWith('?')) kind = 'question'
      else if (words <= 4) kind = 'fragment'
      out.push({ text, words, kind, para })
    }
  })
  return out
}

export const stripLabel = (p: string) => p.replace(LABEL, '')
export const stageSplit = STAGE

/** Stable hue per label, held to the brand's cool family (sky 210 to violet 275). */
export function hueOf(label: string) {
  let h = 0
  const s = label.toLowerCase()
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997
  return 210 + (h % 66)
}
export const hued = (label: string): CSSProperties => ({ ['--h' as string]: hueOf(label) })
export const minutes = (s: number) => (s ? `${Math.round(s / 60)} min` : '')
export function pick<T>(xs: T[], seed: string): T | undefined {
  if (!xs.length) return undefined
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return xs[h % xs.length]
}
export const today = () => new Date().toISOString().slice(0, 10)
