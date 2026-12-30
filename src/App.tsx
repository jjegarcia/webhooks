import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import hooksLogo from '../app/src/main/res/drawable/hooks_logo.png'
import battleIcon from './assets/battle.png'
import ninjaIcon from './assets/ninja.png'
import AdSenseSlot, { adsConfigured } from './AdSenseSlot'
import { analyticsConsentKey, createAnalytics, loadAnalyticsConsent, saveAnalyticsConsent } from './analytics'
import type { AnalyticsConsent } from './analytics'
import { canAccessMode, loadConsent, saveConsent } from './consentPreference'
import { randomBattleRoot } from './battleRoot'
import type { BattleRootSize, RootSize, Side } from './battleRoot'
import { displayWord, keyLabel, keyboardKeys, physicalKey } from './keyboard'
import type { Language } from './keyboard'
import { loadLanguage, saveLanguage } from './languagePreference'
import { areResultsHidden, getRoundRules, getSideResults } from './roundRules'
import type { Mode } from './roundRules'
import { loadRoot, saveRoot } from './rootPreference'
import { loadBattleRootSize, loadRootSize, saveBattleRootSize, saveRootSize } from './rootSizePreference'
import { rootsByLanguage } from './roots'


const copy = {
  EN: {
    howToPlay: 'How to play',
    practice: 'Practice',
    ninja: 'Ninja',
    battle: 'Battle',
    score: 'SCORE',
    streak: 'STREAK',
    words: 'WORDS',
    left: 'Build to the left',
    right: 'Build to the right',
    leftHint: 'Add a letter before the root',
    rightHint: 'Add a letter after the root',
    hookHints: 'Hook hints',
    hintsOn: 'On',
    hintsOff: 'Off',
    hiddenHook: 'Undiscovered hook',
    correctGuess: 'Correct guess',
    wrongGuess: 'Incorrect guess',
    submittedGuess: 'Submitted guess',
    resultsPending: 'Results will be revealed at the end of the round.',
    correctAnswers: 'Correct answers',
    foundAnswer: 'Found',
    missedAnswer: 'Missed',
    roundResults: 'Round results',
    rightCount: 'Right',
    wrongCount: 'Wrong',
    missedCount: 'Missed',
    leftHooks: 'BEFORE',
    rightHooks: 'AFTER',
    roots: 'Choose a root',
    rootLength: 'Root length',
    rootIndex: 'Jump to roots by first letter',
    newRound: 'New round',
    switchSide: 'Switch side',
    noHooksOnSide: 'No hooks on this side. Switch sides or choose another root.',
    nextRoot: 'Next root',
    restartBattle: 'New root',
    randomRootSize: 'Random size',
    hideResults: 'Hide results',
    showResults: 'Show results',
    stop: 'Stop round',
    stopped: 'Round finished.',
    start: 'Start round',
    rootHint: 'A fresh root is waiting',
    trail: 'Your word trail',
    trailHint: 'Each new word starts with the same root.',
    welcome: '',
    incorrect: 'Not quite — try another letter.',
    repeated: 'You already found that hook.',
    completed: 'All hooks found. Brilliant work!',
    timeUp: "Time's up. What a run!",
    howTitle: 'The art of the hook',
    howBody: 'Start with the highlighted root. Add one letter before it or after it to make a word. Find every hook on one side, then keep going on the other.',
    timed: '40 second round',
    modeNote: 'Choose a mode to make it your own.',
    solved: 'FOUND',
    remaining: 'left to find',
    analyticsSettings: 'Privacy settings',
    analyticsNotice: 'Allow Google Analytics to measure visits and game activity?',
    analyticsAccept: 'Allow analytics',
    analyticsReject: 'Reject analytics',
    advertisingNotice: 'Allow Google AdSense to use cookies and data to show advertising, including personalized ads?',
    advertisingAccept: 'Allow advertising',
    advertisingReject: 'Reject advertising',
    consentAccepted: 'Allowed',
    consentRejected: 'Rejected',
    consentUndecided: 'Not decided',
    consentRequired: 'Ninja and Battle require consent for each service configured on this site. Practice remains available without consent. After allowing the services, select the mode again.',
    analyticsClose: 'Close',
    analyticsSaveError: 'Could not save your preference. A previous choice may return after a reload. Check your browser storage settings and try again.',
    advertisingSaveError: 'Could not save your advertising preference. Ads are hidden, but the advertising script may still run until the page is reloaded. Check browser storage and try again before reloading.',
  },
  ES: {
    howToPlay: 'Cómo jugar',
    practice: 'Práctica',
    ninja: 'Ninja',
    battle: 'Batalla',
    score: 'PUNTOS',
    streak: 'RACHA',
    words: 'PALABRAS',
    left: 'Añade a la izquierda',
    right: 'Añade a la derecha',
    leftHint: 'Añade una letra antes de la raíz',
    rightHint: 'Añade una letra después de la raíz',
    hookHints: 'Pistas de ganchos',
    hintsOn: 'Activadas',
    hintsOff: 'Desactivadas',
    hiddenHook: 'Gancho sin descubrir',
    correctGuess: 'Acierto',
    wrongGuess: 'Error',
    submittedGuess: 'Intento enviado',
    resultsPending: 'Los resultados se mostrarán al finalizar la ronda.',
    correctAnswers: 'Respuestas correctas',
    foundAnswer: 'Encontrada',
    missedAnswer: 'Sin encontrar',
    roundResults: 'Resultados de la ronda',
    rightCount: 'Aciertos',
    wrongCount: 'Errores',
    missedCount: 'Sin encontrar',
    leftHooks: 'ANTES',
    rightHooks: 'DESPUÉS',
    roots: 'Elige una raíz',
    rootLength: 'Longitud de la raíz',
    rootIndex: 'Ir a raíces por letra inicial',
    newRound: 'Nueva ronda',
    switchSide: 'Cambiar lado',
    noHooksOnSide: 'No hay ganchos en este lado. Cambia de lado o elige otra raíz.',
    nextRoot: 'Siguiente raíz',
    restartBattle: 'Nueva raíz',
    randomRootSize: 'Tamaño aleatorio',
    hideResults: 'Ocultar resultados',
    showResults: 'Mostrar resultados',
    stop: 'Terminar ronda',
    stopped: 'Ronda terminada.',
    start: 'Empezar ronda',
    rootHint: 'Una nueva raíz te espera',
    trail: 'Tu camino de palabras',
    trailHint: 'Cada palabra nueva empieza con la misma raíz.',
    welcome: '',
    incorrect: 'No exactamente. Prueba otra letra.',
    repeated: 'Ya encontraste ese gancho.',
    completed: '¡Encontraste todos los ganchos!',
    timeUp: 'Se acabó el tiempo. ¡Qué buena ronda!',
    howTitle: 'El arte del gancho',
    howBody: 'Empieza con la raíz resaltada. Añade una letra antes o después para crear una palabra. Encuentra todos los ganchos de un lado y continúa por el otro.',
    timed: 'Ronda de 40 segundos',
    modeNote: 'Elige un modo y hazlo tuyo.',
    solved: 'ENCONTRADAS',
    remaining: 'por encontrar',
    analyticsSettings: 'Configuración de privacidad',
    analyticsNotice: '¿Permites que Google Analytics mida las visitas y la actividad del juego?',
    analyticsAccept: 'Permitir analítica',
    analyticsReject: 'Rechazar analítica',
    advertisingNotice: '¿Permites que Google AdSense use cookies y datos para mostrar publicidad, incluidos anuncios personalizados?',
    advertisingAccept: 'Permitir publicidad',
    advertisingReject: 'Rechazar publicidad',
    consentAccepted: 'Permitida',
    consentRejected: 'Rechazada',
    consentUndecided: 'Sin decidir',
    consentRequired: 'Ninja y Batalla requieren tu consentimiento para cada servicio configurado en este sitio. Puedes seguir practicando sin consentimiento. Después de permitir los servicios, vuelve a elegir el modo.',
    analyticsClose: 'Cerrar',
    analyticsSaveError: 'No se pudo guardar tu preferencia. Una elección anterior podría volver al recargar la página. Revisa el almacenamiento del navegador e inténtalo de nuevo.',
    advertisingSaveError: 'No se pudo guardar tu preferencia de publicidad. Los anuncios están ocultos, pero el script de publicidad podría seguir funcionando hasta recargar la página. Revisa el almacenamiento e inténtalo de nuevo antes de recargar.',
  },
}

const timedModes: Mode[] = ['battle']
const analytics = createAnalytics(import.meta.env.VITE_GA4_MEASUREMENT_ID || 'G-R7BKQZHK20', window, document)
const advertisingConsentKey = 'hooks.advertisingConsent'
function getSavedRootSelection(language: Language): { rootIndex: number; rootSize: RootSize } {
  const roots = rootsByLanguage[language]
  const savedRoot = loadRoot(language, roots)
  const savedIndex = savedRoot === null ? -1 : roots.findIndex((root) => root.value === savedRoot)
  const savedLength = savedIndex === -1 ? null : roots[savedIndex].value.length
  const savedSize = savedLength === 1 || savedLength === 2 || savedLength === 3 || savedLength === 4 ? savedLength : null
  const rootSize = savedSize ?? loadRootSize()
  return {
    rootSize,
    rootIndex: savedIndex === -1 || savedSize === null
      ? roots.findIndex((root) => root.value.length === rootSize)
      : savedIndex,
  }
}

function ModeIcon({ mode }: { mode: Mode }) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }

  if (mode === 'practice') return <svg {...common}><path d="M12 7v14M12 7c-1.5-2-4-3-8-3v14c4 0 6.5 1 8 3m0-14c1.5-2 4-3 8-3v14c-4 0-6.5 1-8 3" /></svg>
  if (mode === 'ninja') return <img src={ninjaIcon} alt="" aria-hidden="true" />
  return <img src={battleIcon} alt="" aria-hidden="true" />
}

function Icon({ name }: { name: 'spark' | 'clock' | 'arrow' | 'help' | 'leaf' | 'check' | 'refresh' | 'eye' | 'eyeOff' }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }

  if (name === 'clock') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  if (name === 'arrow') return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  if (name === 'help') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.8-2.4 2-2.4 4M12 17.5v.1" /></svg>
  if (name === 'check') return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
  if (name === 'refresh') return <svg {...common}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 17 6.5L20 12M4 12l3 5.5A7 7 0 0 0 18.5 15" /></svg>
  if (name === 'eye') return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
  if (name === 'eyeOff') return <svg {...common}><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a15.7 15.7 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.7 10.7 0 0 0 3-.4" /></svg>
  if (name === 'leaf') return <svg {...common}><path d="M20 4c-8 0-14 3.8-14 10a6 6 0 0 0 6 6c6.2 0 8-7 8-16Z" /><path d="M4 21c3-5 7-8 12-11" /></svg>
  return <svg {...common}><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></svg>
}

function App() {
  const [language, setLanguage] = useState<Language>(loadLanguage)
  const [analyticsConsent, setAnalyticsConsent] = useState<AnalyticsConsent | null>(loadAnalyticsConsent)
  const [advertisingConsent, setAdvertisingConsent] = useState<AnalyticsConsent | null>(() => loadConsent(advertisingConsentKey))
  const [analyticsSettingsOpen, setAnalyticsSettingsOpen] = useState(false)
  const [privacyDismissed, setPrivacyDismissed] = useState(false)
  const [consentRequired, setConsentRequired] = useState(false)
  const [analyticsSaveFailed, setAnalyticsSaveFailed] = useState(false)
  const [advertisingSaveFailed, setAdvertisingSaveFailed] = useState(false)
  const advertisingWasLoaded = useRef(adsConfigured && advertisingConsent === 'accepted')
  const [mode, setMode] = useState<Mode>('practice')
  const [initialRootSelection] = useState(() => getSavedRootSelection(language))
  const [rootSize, setRootSize] = useState<RootSize>(initialRootSelection.rootSize)
  const [battleRootSize, setBattleRootSize] = useState<BattleRootSize>(loadBattleRootSize)
  const [rootIndex, setRootIndex] = useState(initialRootSelection.rootIndex)
  const [attemptedRoots, setAttemptedRoots] = useState<string[]>([])
  const [completedRoots, setCompletedRoots] = useState<string[]>([])
  const [side, setSide] = useState<Side>('left')
  const [hintsEnabled, setHintsEnabled] = useState(false)
  const [practiceResultsVisible, setPracticeResultsVisible] = useState(true)
  const [usedHooks, setUsedHooks] = useState<string[]>([])
  const [wrongGuesses, setWrongGuesses] = useState<string[]>([])
  const [trail, setTrail] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [misses, setMisses] = useState(0)
  const [message, setMessage] = useState('')
  const [playing, setPlaying] = useState(true)
  const [seconds, setSeconds] = useState(40)
  const [modal, setModal] = useState<'help' | null>(null)
  const rootPickerRef = useRef<HTMLDivElement>(null)
  const privacyBannerRef = useRef<HTMLElement>(null)
  const practiceRoundStarted = useRef(false)

  const t = copy[language]
  const roots = rootsByLanguage[language]
  const keys = keyboardKeys(language)
  const sizedRoots = useMemo(() => roots
      .map((root, index) => ({ root, index }))
      .filter(({ root }) => root.value.length === rootSize), [roots, rootSize])
  const rootGroups = useMemo(() => keys.map((letter) => ({
    letter,
    entries: sizedRoots
        .filter(({ root }) => root.value.startsWith(letter))
        .sort((a, b) => displayWord(a.root.value).localeCompare(displayWord(b.root.value), language === 'ES' ? 'es' : 'en')),
  })).filter(({ entries }) => entries.length > 0), [sizedRoots, language])
  const currentRoot = roots[rootIndex]
  const completedCount = usedHooks.length
  const { totalHooks, roundComplete, canSubmit, canSwitchSide, canStart } = getRoundRules(mode, currentRoot, side, playing, seconds, completedCount)
  const isTimed = timedModes.includes(mode)
  const canControlRound = isTimed || mode === 'ninja'
  const resultsHidden = areResultsHidden(mode, playing, seconds, roundComplete)
  const revealAnswers = canControlRound && !resultsHidden
  const sideResults = getSideResults(currentRoot, side, usedHooks, wrongGuesses)
  const feedback = resultsHidden ? (usedHooks.length + wrongGuesses.length > 0 ? t.resultsPending : t.welcome) : message || t.welcome
  const hintsAvailable = mode !== 'ninja' && mode !== 'battle'
  const wordCount = trail.length
  const progress = totalHooks > 0 ? (completedCount / totalHooks) * 100 : 0
  const modeAllowed = canAccessMode(mode, analytics.configured, analyticsConsent, adsConfigured, advertisingConsent)

  const keyboardMarkers = useMemo(() => {
    const markers = new Map<string, Side>()
    const activeLetters = side === 'left' ? currentRoot.left : currentRoot.right
    activeLetters.forEach((letter) => {
      if (!usedHooks.includes(`${side}:${letter}`)) markers.set(letter, side)
    })
    return markers
  }, [currentRoot, side, usedHooks])

  useEffect(() => {
    if (analyticsConsent === 'accepted') analytics.enable()
    else analytics.disable()
  }, [analyticsConsent])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === analyticsConsentKey || event.key === null) {
        const consent = loadAnalyticsConsent()
        if (consent !== 'accepted') analytics.disable()
        setAnalyticsConsent(consent)
      }
      if (event.key === advertisingConsentKey || event.key === null) {
        const consent = loadConsent(advertisingConsentKey)
        if (advertisingWasLoaded.current && consent !== 'accepted') {
          window.location.reload()
          return
        }
        if (adsConfigured && consent === 'accepted') advertisingWasLoaded.current = true
        setAdvertisingConsent(consent)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!modeAllowed || !isTimed || !playing || seconds <= 0) return
    const timer = window.setTimeout(() => {
      if (seconds === 1) {
        setPlaying(false)
        setMessage(t.timeUp)
        analytics.event('round_ended', { mode: 'battle', reason: 'timeout' })
      }
      setSeconds(seconds - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [isTimed, modeAllowed, playing, seconds, t.timeUp])

  const selectMode = (nextMode: Mode) => {
    if (!canAccessMode(nextMode, analytics.configured, analyticsConsent, adsConfigured, advertisingConsent)) {
      setConsentRequired(true)
      setAnalyticsSettingsOpen(true)
      return
    }
    analytics.event('mode_selected', { mode: nextMode })
    practiceRoundStarted.current = false
    setMode(nextMode)
    if (nextMode === 'battle') {
      const nextRoot = randomBattleRoot(roots, Math.random, battleRootSize === 'random' ? undefined : battleRootSize)
      setRootIndex(nextRoot.index)
      setSide(nextRoot.side)
    } else {
      const savedSelection = getSavedRootSelection(language)
      setRootSize(savedSelection.rootSize)
      setRootIndex(savedSelection.rootIndex)
      setSide('left')
    }
    setUsedHooks([])
    setWrongGuesses([])
    setTrail([])
    setStreak(0)
    setSeconds(40)
    setPlaying(nextMode === 'practice')
    setMessage('')
  }

  useEffect(() => {
    if (modeAllowed || mode === 'practice') return
    selectMode('practice')
    setConsentRequired(true)
    setAnalyticsSettingsOpen(true)
  }, [modeAllowed, mode])

  useEffect(() => {
    if (analyticsSettingsOpen && consentRequired) privacyBannerRef.current?.focus()
  }, [analyticsSettingsOpen, consentRequired])

  const resetRound = (nextRootIndex = rootIndex, nextSide: Side = 'left') => {
    practiceRoundStarted.current = false
    setRootIndex(nextRootIndex)
    setUsedHooks([])
    setWrongGuesses([])
    setTrail([])
    setSide(nextSide)
    setSeconds(40)
    setPlaying(mode === 'practice')
    setMessage(t.welcome)
    setStreak(0)
  }

  const newRound = () => {
    if (mode === 'battle') {
      const nextRoot = randomBattleRoot(roots, Math.random, battleRootSize === 'random' ? undefined : battleRootSize, rootIndex)
      resetRound(nextRoot.index, nextRoot.side)
    } else {
      resetRound()
    }
  }

  const changeLanguage = () => {
    const nextLanguage = language === 'EN' ? 'ES' : 'EN'
    const nextRoots = rootsByLanguage[nextLanguage]
    saveLanguage(nextLanguage)
    setLanguage(nextLanguage)
    setAttemptedRoots([])
    setCompletedRoots([])
    setScore(0)
    setBestStreak(0)
    setMisses(0)
    if (mode === 'battle') {
      const nextRoot = randomBattleRoot(nextRoots, Math.random, battleRootSize === 'random' ? undefined : battleRootSize)
      resetRound(nextRoot.index, nextRoot.side)
    } else {
      const nextRootIndex = nextRoots.findIndex((root) => root.value.length === rootSize)
      if (nextRootIndex === -1) throw new Error(`No ${rootSize}-letter roots for ${nextLanguage}`)
      saveRoot(nextLanguage, nextRoots[nextRootIndex].value)
      resetRound(nextRootIndex)
    }
    setMessage('')
  }

  const selectRootSize = (size: RootSize) => {
    const firstRootIndex = roots.findIndex((root) => root.value.length === size)
    if (firstRootIndex === -1) return
    setRootSize(size)
    saveRootSize(size)
    saveRoot(language, roots[firstRootIndex].value)
    resetRound(firstRootIndex)
  }

  const selectBattleRootSize = (size: BattleRootSize) => {
    const nextRoot = randomBattleRoot(roots, Math.random, size === 'random' ? undefined : size, rootIndex)
    setBattleRootSize(size)
    saveBattleRootSize(size)
    resetRound(nextRoot.index, nextRoot.side)
  }

  const restartBattle = () => {
    const nextRoot = randomBattleRoot(roots, Math.random, battleRootSize === 'random' ? undefined : battleRootSize, rootIndex)
    resetRound(nextRoot.index, nextRoot.side)
  }

  const selectRoot = (index: number) => {
    const root = roots[index]
    if (!root) return
    const size = root.value.length
    if (size !== 1 && size !== 2 && size !== 3 && size !== 4) throw new Error(`Unsupported root size: ${size}`)
    saveRoot(language, root.value)
    saveRootSize(size)
    setRootSize(size)
    resetRound(index)
  }

  const scrollToRootLetter = (letter: string) => {
    const picker = rootPickerRef.current
    const heading = picker?.querySelector<HTMLElement>(`[data-root-letter="${letter}"]`)
    if (picker && heading) {
      heading.focus({ preventScroll: true })
      picker.scrollTo({ top: heading.offsetTop })
    }
  }

  const submitLetter = (letter: string) => {
    if (!modeAllowed || !keys.includes(letter) || !canSubmit) return
    const possibleLetters = side === 'left' ? currentRoot.left : currentRoot.right
    const key = `${side}:${letter}`
    if (mode === 'ninja' && (usedHooks.includes(key) || wrongGuesses.includes(key))) return
    if (usedHooks.includes(key)) {
      setMessage(t.repeated)
      return
    }
    if (mode === 'practice' && !practiceRoundStarted.current) {
      practiceRoundStarted.current = true
      analytics.event('round_started', { mode })
    }
    setAttemptedRoots((value) => value.includes(currentRoot.value) ? value : [...value, currentRoot.value])
    if (!possibleLetters.includes(letter)) {
      setWrongGuesses((value) => value.includes(key) ? value : [...value, key])
      setMessage(t.incorrect)
      setStreak(0)
      setMisses((value) => value + 1)
      if (mode !== 'practice') setScore((value) => Math.max(0, value - 5))
      return
    }

    const nextUsed = [...usedHooks, key]
    const word = side === 'left' ? `${letter}${currentRoot.value}` : `${currentRoot.value}${letter}`
    setUsedHooks(nextUsed)
    setTrail((value) => [...value, word])
    setScore((value) => value + 10)
    setStreak((value) => {
      const next = value + 1
      setBestStreak((best) => Math.max(best, next))
      return next
    })

    const sideDone = possibleLetters.every((item) => nextUsed.includes(`${side}:${item}`))
    const allDone = nextUsed.length === totalHooks
    if (allDone) {
      if (nextUsed.length === currentRoot.left.length + currentRoot.right.length) {
        setCompletedRoots((value) => value.includes(currentRoot.value) ? value : [...value, currentRoot.value])
      }
      setMessage(t.completed)
      if (mode === 'practice') {
        setPlaying(false)
        analytics.event('round_ended', { mode, reason: 'completed' })
      }
    } else if (mode === 'practice' && sideDone) {
      setSide(side === 'left' ? 'right' : 'left')
      setMessage(language === 'EN'
        ? `${side === 'left' ? 'Left' : 'Right'} side complete — now hook the other side.`
        : `Lado ${side === 'left' ? 'izquierdo' : 'derecho'} completo. ¡Vamos al otro!`)
    } else {
      setMessage('')
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || modal) return
      if (event.target instanceof Element && event.target.closest('.analytics-banner')) return
      if (event.key === 'Escape') {
        setModal(null)
        return
      }
      const letter = physicalKey(event.key, language)
      if (letter) submitLetter(letter)
      if (event.key === 'Backspace' && trail.length > 0 && mode === 'practice') {
        event.preventDefault()
        const lastHook = usedHooks.at(-1)!
        const lastSide = lastHook.startsWith('right:') ? 'right' : 'left'
        setUsedHooks((value) => value.slice(0, -1))
        setTrail((value) => value.slice(0, -1))
        setSide(lastSide)
        setScore((value) => Math.max(0, value - 10))
        setMessage('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modal, submitLetter, trail, usedHooks, side])

  const handleStart = () => {
    if (!modeAllowed) {
      setConsentRequired(true)
      setAnalyticsSettingsOpen(true)
      return
    }
    if (mode === 'ninja' && (seconds === 0 || roundComplete)) {
      newRound()
      return
    }
    if (seconds === 0 || roundComplete) newRound()
    setPlaying(true)
    setMessage('')
    analytics.event('round_started', { mode })
  }

  const handleStop = () => {
    analytics.event('round_ended', { mode, reason: 'stopped' })
    setPlaying(false)
    setSeconds(0)
    setMessage(t.stopped)
  }

  const chooseAnalyticsConsent = (consent: AnalyticsConsent) => {
    if (!saveAnalyticsConsent(consent)) {
      if (consent === 'rejected') {
        analytics.disable()
        setAnalyticsConsent('rejected')
      }
      setAnalyticsSaveFailed(true)
      setAnalyticsSettingsOpen(true)
      return
    }
    if (consent === 'rejected') analytics.disable()
    else analytics.enable()
    setAnalyticsConsent(consent)
    setAnalyticsSaveFailed(false)
  }

  const chooseAdvertisingConsent = (consent: AnalyticsConsent) => {
    if (!saveConsent(advertisingConsentKey, consent)) {
      if (consent === 'rejected') setAdvertisingConsent('rejected')
      setAdvertisingSaveFailed(true)
      setAnalyticsSettingsOpen(true)
      return
    }
    setAdvertisingSaveFailed(false)
    if (consent === 'rejected' && advertisingWasLoaded.current) {
      window.location.reload()
      return
    }
    if (consent === 'accepted') advertisingWasLoaded.current = true
    setAdvertisingConsent(consent)
  }

  const privacyConfigured = analytics.configured || adsConfigured
  const privacyDecided = (!analytics.configured || analyticsConsent !== null) && (!adsConfigured || advertisingConsent !== null)
  const consentStatus = (consent: AnalyticsConsent | null) => consent === 'accepted' ? t.consentAccepted : consent === 'rejected' ? t.consentRejected : t.consentUndecided

  const rootSideLabel = (targetSide: Side) => targetSide === 'left'
    ? `_${displayWord(currentRoot.value)}`
    : `${displayWord(currentRoot.value)}_`

  return (
      <div className="app-shell">
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
          <filter id="mode-icon-green" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1" result="silhouette" />
            <feComposite in="silhouette" in2="SourceGraphic" operator="in" result="image-silhouette" />
            <feComponentTransfer in="image-silhouette" result="transparent-background">
              <feFuncA type="linear" slope="1.12" intercept="-0.1" />
            </feComponentTransfer>
            <feFlood floodColor="var(--root-green)" result="green" />
            <feComposite in="green" in2="transparent-background" operator="in" />
          </filter>
        </svg>
        <header className="topbar">
          <a className="brand" href="#" aria-label="Hooks home">
            <span className="brand-mark"><img src={hooksLogo} alt="" /></span>
            <span className="brand-name">hooks<span>.</span></span>
          </a>
          <div className="topbar-actions">
            <button className="icon-button help-button" aria-label={t.howToPlay} onClick={() => setModal('help')}><Icon name="help" /></button>
            <span className="topbar-divider" />
            <button className="language-toggle" onClick={changeLanguage} aria-label={language === 'ES' ? 'Idioma: Español. Cambiar a inglés' : 'Language: English. Switch to Spanish'}>
              <svg className="language-flag" viewBox="0 0 30 20" aria-hidden="true" focusable="false">
                {language === 'EN' ? <>
                  <rect width="30" height="20" fill="#fff" />
                  <path d="M12 0h6v20h-6zM0 7h30v6H0z" fill="#ce1124" />
                </> : <>
                  <rect width="30" height="20" fill="#aa151b" />
                  <rect y="5" width="30" height="10" fill="#f1bf00" />
                </>}
              </svg>
              {language}<span className="chevron" aria-hidden="true">⌄</span>
            </button>
          </div>
        </header>

        <main className="page-content">
          {advertisingConsent === 'accepted' && <AdSenseSlot language={language} />}

          <div className="mode-row">
            <div className="mode-switch" role="group" aria-label="Game mode">
              {(['practice', 'ninja', 'battle'] as Mode[]).map((item) => (
                  <button key={item} className={`mode-option ${mode === item ? 'selected' : ''}`} onClick={() => selectMode(item)} aria-pressed={mode === item}>
                    <span className={`mode-symbol ${item}`}><ModeIcon mode={item} /></span>{t[item]}
                  </button>
              ))}
            </div>
            <div className="mode-description">{isTimed && <><Icon name="clock" />{t.timed}</>}</div>
            {mode === 'battle' && <div className="battle-root-controls">
              <label className="battle-size-control">
                <span>{t.rootLength}</span>
                <select value={battleRootSize} disabled={playing} onChange={(event) => {
                  if (event.target.value === 'random') {
                    selectBattleRootSize('random')
                    return
                  }
                  const size = Number(event.target.value)
                  if (size === 1 || size === 2 || size === 3 || size === 4) selectBattleRootSize(size)
                }} aria-label={t.rootLength}>
                  <option value="random">{t.randomRootSize}</option>
                  {([1, 2, 3, 4] as const).map((size) => <option key={size} value={size}>{size} {language === 'EN' ? size === 1 ? 'letter' : 'letters' : size === 1 ? 'letra' : 'letras'}</option>)}
                </select>
              </label>
              <button type="button" className="subtle-button" onClick={restartBattle} disabled={playing}><Icon name="refresh" />{t.restartBattle}</button>
            </div>}
          </div>

          <div className={`dashboard ${mode === 'battle' ? 'dashboard-no-sidebar' : ''}`}>
            <section className="game-column">
              {isTimed && <div className="timer-row">
                <div className="stat-card timer-stat timer-on">
                  <span className="stat-label"><Icon name="clock" />{language === 'EN' ? 'TIME' : 'TIEMPO'}</span>
                  <strong>0:{seconds.toString().padStart(2, '0')}</strong>
                  <span className="stat-caption">{playing ? language === 'EN' ? 'Round in progress' : 'Ronda en curso' : t.start}</span>
                </div>
              </div>}

              <section className="board-card">
                {canControlRound && <div className="board-card-header">
                  <div className="board-actions">
                    {canControlRound && !playing ? (
                        <button className="primary-button compact-button" onClick={handleStart} disabled={!canStart}><span className="play-triangle">▶</span>{seconds === 0 || roundComplete ? t.newRound : t.start}</button>
                    ) : null}
                    {canControlRound && playing && <button className="stop-button" onClick={handleStop} aria-label={t.stop} title={t.stop}><span className="stop-icon" aria-hidden="true" /></button>}
                  </div>
                </div>}

                <div className="progress-track"><span style={{ width: `${resultsHidden ? 0 : progress}%` }} /></div>

                {(hintsAvailable || revealAnswers) && <section className="side-card hooks-card">
                  <div className="side-card-title">
                    {revealAnswers && <span className="section-kicker">{t.correctAnswers}</span>}
                    <span className="hook-count">{completedCount}<span>/{totalHooks}</span></span>
                    {mode === 'practice' && <button
                      type="button"
                      className="results-visibility-toggle"
                      aria-label={practiceResultsVisible ? t.hideResults : t.showResults}
                      aria-expanded={practiceResultsVisible}
                      aria-controls="practice-results-content"
                      onClick={() => setPracticeResultsVisible((visible) => !visible)}
                    ><Icon name={practiceResultsVisible ? 'eyeOff' : 'eye'} /></button>}
                  </div>
                  <div id={mode === 'practice' ? 'practice-results-content' : undefined} hidden={mode === 'practice' && !practiceResultsVisible}>
                  {(mode === 'practice' || side === 'left') && <div className="hook-list">
                    <div className="hook-list-heading"><span className="hook-direction">←</span><strong aria-label={t.leftHooks}>{rootSideLabel('left')}</strong><span>{currentRoot.left.length - usedHooks.filter((key) => key.startsWith('left:')).length} {t.remaining}</span></div>
                    <div className="hook-letters">
                      {currentRoot.left.map((letter) => {
                        const found = usedHooks.includes(`left:${letter}`)
                        const word = `${letter}${currentRoot.value}`
                        return <span className={`hook-chip ${found ? 'found' : ''}`} key={letter} aria-label={revealAnswers ? `${displayWord(word)}, ${found ? t.foundAnswer : t.missedAnswer}` : !hintsEnabled && !found ? t.hiddenHook : undefined}>{revealAnswers ? displayWord(word) : hintsEnabled || found ? keyLabel(letter) : '?'}{found && <Icon name="check" />}{revealAnswers && !found && <span>({t.missedAnswer})</span>}</span>
                      })}
                    </div>
                  </div>}
                  {(mode === 'practice' || side === 'right') && <div className="hook-list">
                    <div className="hook-list-heading"><span className="hook-direction">→</span><strong aria-label={t.rightHooks}>{rootSideLabel('right')}</strong><span>{currentRoot.right.length - usedHooks.filter((key) => key.startsWith('right:')).length} {t.remaining}</span></div>
                    <div className="hook-letters">
                      {currentRoot.right.map((letter) => {
                        const found = usedHooks.includes(`right:${letter}`)
                        const word = `${currentRoot.value}${letter}`
                        return <span className={`hook-chip ${found ? 'found' : ''}`} key={letter} aria-label={revealAnswers ? `${displayWord(word)}, ${found ? t.foundAnswer : t.missedAnswer}` : !hintsEnabled && !found ? t.hiddenHook : undefined}>{revealAnswers ? displayWord(word) : hintsEnabled || found ? keyLabel(letter) : '?'}{found && <Icon name="check" />}{revealAnswers && !found && <span>({t.missedAnswer})</span>}</span>
                      })}
                    </div>
                  </div>}
                  <div className="root-progress"><div className="progress-copy"><span>{t.solved}</span><strong>{Math.round(progress)}%</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
                  </div>
                </section>}

                <div className="round-feedback">
                  <div className={`feedback-line ${feedback === t.incorrect || feedback === t.repeated ? 'feedback-warn' : ''} ${feedback === t.completed ? 'feedback-success' : ''}`} aria-live="polite">
                    {(feedback || mode === 'ninja' && !playing && seconds > 0 && totalHooks === 0) && <>
                      <span className="feedback-mark">{feedback === t.incorrect || feedback === t.repeated ? '!' : feedback === t.completed ? '✓' : '✦'}</span>
                      <span>{mode === 'ninja' && !playing && seconds > 0 && totalHooks === 0 ? t.noHooksOnSide : feedback}</span>
                    </>}
                    {mode !== 'battle' && roundComplete && !resultsHidden && <button className="next-root-button" onClick={() => {
                      const currentSizeIndex = sizedRoots.findIndex(({ index }) => index === rootIndex)
                      const nextRoot = sizedRoots[(currentSizeIndex + 1) % sizedRoots.length]
                      if (nextRoot) selectRoot(nextRoot.index)
                    }}>{t.nextRoot}<Icon name="arrow" /></button>}
                  </div>
                </div>

                <div className="keyboard-section">
                  <div className="keyboard-heading">
                    <span className="active-root" aria-label={`${side === 'left' ? t.left : t.right}: ${rootSideLabel(side)}`}>{rootSideLabel(side)}</span>
                    {hintsAvailable && (
                        <button className="hints-toggle" type="button" aria-pressed={hintsEnabled} onClick={() => setHintsEnabled((value) => !value)}>
                          {t.hookHints}: {hintsEnabled ? t.hintsOn : t.hintsOff}
                        </button>
                    )}
                  </div>
                  <div className="letter-grid">
                    {keys.map((letter) => {
                      const marker = hintsAvailable && hintsEnabled ? keyboardMarkers.get(letter) : undefined
                      const correct = usedHooks.includes(`${side}:${letter}`)
                      const used = hintsAvailable && hintsEnabled && correct
                      const guesses = (mode === 'practice' ? (['left', 'right'] as const) : [side]).flatMap((guessSide) => {
                        const found = usedHooks.includes(`${guessSide}:${letter}`)
                        const wrong = wrongGuesses.includes(`${guessSide}:${letter}`)
                        const unguessed = revealAnswers && !found && currentRoot[guessSide].includes(letter)
                        if (!found && !wrong && !unguessed) return []
                        return [{
                          side: guessSide,
                          status: resultsHidden ? 'submitted' : found ? 'correct' : unguessed ? 'unguessed' : 'wrong',
                          label: `${guessSide === 'left' ? t.leftHooks : t.rightHooks}: ${resultsHidden ? t.submittedGuess : found ? t.correctGuess : unguessed ? t.missedAnswer : t.wrongGuess}`,
                        }]
                      })
                      return (
                          <button
                              key={letter}
                              data-key={letter}
                              className={`letter-key ${marker ? 'key-available' : ''} ${used ? 'key-used' : ''}`}
                              onClick={() => submitLetter(letter)}
                              disabled={!canSubmit}
                              aria-label={`${keyLabel(letter)}${guesses.length > 0 ? `, ${guesses.map((guess) => guess.label).join(', ')}` : marker ? `, ${side === 'left' ? t.leftHooks : t.rightHooks}` : ''}`}
                          >
                            {keyLabel(letter)}
                            {guesses.map((guess) => <span key={guess.side} className={`key-dot ${guess.side} ${guess.status}`} aria-hidden="true" />)}
                          </button>
                      )
                    })}
                  </div>
                  <div className="keyboard-footer">
                    {hintsAvailable && hintsEnabled && <>
                      <span><i className="legend-dot green" />{language === 'EN' ? 'Available' : 'Disponible'}</span>
                      <span><i className="legend-dot grey" />{language === 'EN' ? 'Not a hook' : 'No es un gancho'}</span>
                    </>}
                    {resultsHidden ? (
                        <span><i className="legend-dot submitted" />{t.submittedGuess}</span>
                    ) : <>
                      <span><i className="legend-dot correct" />{t.correctGuess}</span>
                      <span><i className="legend-dot wrong" />{t.wrongGuess}</span>
                      {revealAnswers && <span><i className="legend-dot unguessed" />{t.missedAnswer}</span>}
                    </>}
                    {(mode === 'practice' || mode === 'ninja') && <button className="switch-side" onClick={() => setSide((value) => value === 'left' ? 'right' : 'left')} disabled={!canSwitchSide}>
                      {t.switchSide}<span>⇄</span>
                    </button>}
                  </div>
                </div>
              </section>
              {mode === 'ninja' && revealAnswers && <section className="round-results" aria-label={t.roundResults} aria-live="polite">
                <h2>{t.roundResults}</h2>
                <div className="round-result-counts">
                  <span>{t.rightCount} <strong>{sideResults.right}</strong></span>
                  <span>{t.wrongCount} <strong>{sideResults.wrong}</strong></span>
                  <span>{t.missedCount} <strong>{sideResults.missed}</strong></span>
                </div>
              </section>}
              <div className="stats-row">
                <div className="stat-card score-stat">
                  <span className="stat-label">{t.score}</span>
                  <strong>{resultsHidden ? '—' : score.toLocaleString(language === 'EN' ? 'en-US' : 'es-ES')}</strong>
                  <span className="stat-caption"><span className="stat-trend">↗</span> {language === 'EN' ? 'Keep it going' : '¡Sigue así!'}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">{t.streak}</span>
                  <strong>{resultsHidden ? '—' : streak}<span className="stat-unit">×</span></strong>
                  <span className="stat-caption"><span className="streak-icon">✳</span> {language === 'EN' ? `Best ${resultsHidden ? '—' : bestStreak}` : `Mejor ${resultsHidden ? '—' : bestStreak}`}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">{t.words}</span>
                  <strong>{resultsHidden ? '—' : wordCount.toString().padStart(2, '0')}</strong>
                  <span className="stat-caption">{resultsHidden ? '—' : misses} {language === 'EN' ? 'misses' : 'errores'}</span>
                </div>
              </div>
            </section>

            {mode !== 'battle' && <aside className="sidebar">
              <section className="side-card root-card">
                <div className="side-card-title"><span className="section-kicker">{t.roots} ({sizedRoots.length})</span></div>
                <div className="root-size-control">
                  <span className="section-kicker">{t.rootLength}</span>
                  <div className="root-size-options" role="group" aria-label={t.rootLength}>
                    {([1, 2, 3, 4] as const).map((size) => (
                        <button key={size} className={`root-size-option ${rootSize === size ? 'active' : ''}`} type="button" onClick={() => selectRootSize(size)} aria-pressed={rootSize === size}>
                          {size} {language === 'EN' ? size === 1 ? 'letter' : 'letters' : size === 1 ? 'letra' : 'letras'}
                        </button>
                    ))}
                  </div>
                </div>
                <nav className="root-index" aria-label={t.rootIndex}>
                  {rootGroups.map(({ letter }) => (
                      <button key={letter} type="button" onClick={() => scrollToRootLetter(letter)} aria-label={`${t.rootIndex}: ${keyLabel(letter)}`}>{keyLabel(letter)}</button>
                  ))}
                </nav>
                <div className="root-picker" ref={rootPickerRef} key={rootSize}>
                  {rootGroups.map(({ letter, entries }) => (
                      <Fragment key={letter}>
                        <div className="root-group-heading" data-root-letter={letter} tabIndex={-1}>{keyLabel(letter)}</div>
                        {entries.map(({ root, index }) => {
                          const completed = completedRoots.includes(root.value)
                          const attempted = attemptedRoots.includes(root.value)
                          const pending = resultsHidden && rootIndex === index && usedHooks.length + wrongGuesses.length > 0
                          return (
                              <button key={root.value} className={`root-chip ${rootIndex === index ? 'active' : ''}`} onClick={() => selectRoot(index)} aria-pressed={rootIndex === index}>
                                {displayWord(root.value)}
                                {attempted && <span className={`root-chip-dot ${pending ? 'submitted' : completed ? 'completed' : 'attempted'}`} aria-label={pending ? t.submittedGuess : completed ? 'All hooks discovered' : 'Attempted'} />}
                              </button>
                          )
                        })}
                      </Fragment>
                  ))}
                </div>
              </section>

            </aside>}
          </div>
        </main>

        {privacyConfigured && <div className="analytics-settings">
          <button type="button" className="analytics-settings-button" onClick={() => setAnalyticsSettingsOpen(true)}>{t.analyticsSettings}</button>
        </div>}
        {privacyConfigured && ((!privacyDecided && !privacyDismissed) || analyticsSettingsOpen || analyticsSaveFailed || advertisingSaveFailed) && <section ref={privacyBannerRef} tabIndex={-1} className="analytics-banner" aria-label={t.analyticsSettings}>
          {consentRequired && <p role="status">{t.consentRequired}</p>}
          {analytics.configured && <div className="consent-section">
            <p>{t.analyticsNotice} <strong>{consentStatus(analyticsConsent)}</strong></p>
            {analyticsSaveFailed && <p className="analytics-error" role="alert">{t.analyticsSaveError}</p>}
            <div className="analytics-actions">
              <button type="button" className="subtle-button" aria-pressed={analyticsConsent === 'accepted'} onClick={() => chooseAnalyticsConsent('accepted')}>{t.analyticsAccept}</button>
              <button type="button" className="subtle-button" aria-pressed={analyticsConsent === 'rejected'} onClick={() => chooseAnalyticsConsent('rejected')}>{t.analyticsReject}</button>
            </div>
          </div>}
          {adsConfigured && <div className="consent-section">
            <p>{t.advertisingNotice} <strong>{consentStatus(advertisingConsent)}</strong></p>
            {advertisingSaveFailed && <p className="analytics-error" role="alert">{t.advertisingSaveError}</p>}
            <div className="analytics-actions">
              <button type="button" className="subtle-button" aria-pressed={advertisingConsent === 'accepted'} onClick={() => chooseAdvertisingConsent('accepted')}>{t.advertisingAccept}</button>
              <button type="button" className="subtle-button" aria-pressed={advertisingConsent === 'rejected'} onClick={() => chooseAdvertisingConsent('rejected')}>{t.advertisingReject}</button>
            </div>
          </div>}
          {!analyticsSaveFailed && !advertisingSaveFailed && <button type="button" className="subtle-button consent-close" onClick={() => {
            setAnalyticsSettingsOpen(false)
            setPrivacyDismissed(true)
            setConsentRequired(false)
          }}>{t.analyticsClose}</button>}
        </section>}

        {modal && (
            <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null) }}>
              <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                <button className="modal-close" onClick={() => setModal(null)} aria-label={language === 'EN' ? 'Close dialog' : 'Cerrar diálogo'}>×</button>
                <div className="modal-icon"><Icon name="spark" /></div>
                <span className="section-kicker">{t.howToPlay}</span>
                <h2 id="modal-title">{t.howTitle}</h2>
                <p>{t.howBody}</p>
                <button className="primary-button modal-action" onClick={() => setModal(null)}>{language === 'EN' ? 'Got it' : 'Entendido'}<Icon name="arrow" /></button>
              </section>
            </div>
        )}
      </div>
  )
}

export default App
