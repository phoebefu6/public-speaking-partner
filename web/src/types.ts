export interface Correction { p: number; type: 'g' | 't' | 'q' | 'k'; was?: string; now?: string; why?: string }
export interface Talk {
  id: string; title: string; speaker: string; source: string; url?: string; date?: string
  duration: number; words: number; difficulty: string; topics: string[]; status: string
  paragraphs: string[]; reviewed?: string[]; corrections?: Correction[]; speakers?: (string | null)[]
  languageNotes?: string; craft?: string
}
export interface Word { word: string; ipa?: string; zh?: string; band?: string; pos?: string; talk?: string; talkTitle?: string; context?: string; body?: string }
export interface Phrase { id?: string; category: string; categoryLabel: string; text: string; talk?: string; talkTitle?: string; speaker?: string; body?: string }
export interface Note { title: string; body: string }
export interface Library { generated?: string; talks: Talk[]; words: Word[]; phrases: Phrase[]; craft: Note[]; coaching: Note[] }
