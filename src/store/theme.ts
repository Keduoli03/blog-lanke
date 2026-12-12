import { atom } from 'jotai'

export const themeAtom = atom<'light' | 'system' | 'dark'>('system')
