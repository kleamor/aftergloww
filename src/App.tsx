import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Download,
  FlipHorizontal,
  Heart,
  ImagePlus,
  Info,
  LoaderCircle,
  Maximize,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Settings2,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import JSZip from 'jszip'

type Stage = 'home' | 'setup' | 'session' | 'review' | 'editor' | 'printing' | 'finished'
type Filter = 'original' | 'warm' | 'mono' | 'fade' | 'rose'
type Photo = { id: number; src: string; filter: Filter }
type Layout = {
  id: string
  label: string
  count: number
  shape: 'strip' | 'square' | 'wide'
  description: string
}

const layouts: Layout[] = [
  {
    id: 'classic',
    label: 'Classic strip',
    count: 4,
    shape: 'strip',
    description: 'The little original',
  },
  {
    id: 'double',
    label: 'Double strip',
    count: 4,
    shape: 'strip',
    description: 'Two to keep, two to share',
  },
  {
    id: 'square',
    label: 'Square collage',
    count: 4,
    shape: 'square',
    description: 'A little grid of joy',
  },
  { id: 'six', label: 'Six frame', count: 6, shape: 'strip', description: 'A whole afternoon' },
  { id: 'eight', label: 'Eight frame', count: 8, shape: 'strip', description: 'Every silly face' },
  {
    id: 'polaroid',
    label: 'Polaroid',
    count: 1,
    shape: 'square',
    description: 'One lovely moment',
  },
  {
    id: 'film',
    label: 'Film strip',
    count: 3,
    shape: 'strip',
    description: 'A frame-by-frame story',
  },
  {
    id: 'landscape',
    label: 'Landscape',
    count: 4,
    shape: 'wide',
    description: 'Room for everyone',
  },
  {
    id: 'passport',
    label: 'Passport',
    count: 4,
    shape: 'square',
    description: 'A neat little set',
  },
]
const filters: { id: Filter; label: string; css: string }[] = [
  { id: 'original', label: 'Original', css: 'none' },
  { id: 'warm', label: 'Sunday', css: 'sepia(.22) saturate(1.2) contrast(.96)' },
  { id: 'mono', label: 'Silver', css: 'grayscale(1) contrast(1.05)' },
  { id: 'fade', label: 'Faded', css: 'sepia(.13) saturate(.75) brightness(1.08)' },
  { id: 'rose', label: 'Rose', css: 'sepia(.1) hue-rotate(320deg) saturate(.88)' },
]
const languages = ['EN', 'RU', 'KZ'] as const
type Language = (typeof languages)[number]
function savedSettings(): Partial<{
  count: number
  seconds: number
  layoutId: string
  mirror: boolean
  saveMirrored: boolean
  sound: boolean
  flash: boolean
  automatic: boolean
}> {
  try {
    return JSON.parse(localStorage.getItem('afterglow-settings') || '{}') as Partial<{
      count: number
      seconds: number
      layoutId: string
      mirror: boolean
      saveMirrored: boolean
      sound: boolean
      flash: boolean
      automatic: boolean
    }>
  } catch {
    return {}
  }
}
const copy: Record<Language, Record<string, string>> = {
  EN: {
    subtitle: 'A little analog magic, right from your browser.',
    enter: 'Enter the booth',
    upload: 'Use your own photos',
    privacy: 'Your photos stay on this device. Always.',
    privacyLong:
      'Everything happens in your browser. Your photos are never uploaded or stored on a server.',
    booth: 'THE AFTERGLOW BOOTH',
    settings: 'Make it yours',
    shots: 'Frames',
    timer: 'Countdown',
    start: 'Start the session',
    retake: 'Retake this frame',
    next: 'Looks lovely',
    save: 'Print my memories',
    again: 'Another little moment',
    camera: 'Camera',
    noCamera: 'Camera access is unavailable',
    retry: 'Try camera again',
    uploadHint: 'No camera? Bring your own photos.',
    preparing: 'Making something lovely…',
    done: 'A little piece of today',
    editor: 'A keepsake, made by you',
    download: 'Download print',
    back: 'Back',
    filter: 'Film finish',
    frame: 'Paper',
    caption: 'A note on the back',
    captionHint: 'Write a little something…',
    automatic: 'Automatic series',
    mirror: 'Mirror preview',
    saveMirror: 'Save mirrored photos',
    sound: 'Sound',
    flash: 'Flash',
    photoCount: 'Choose a frame count',
    collection: 'Choose a format',
    uploadSelect: 'Choose photos',
    makePrint: 'Print my memories',
    unsupported:
      'Your browser cannot open a camera here. Try HTTPS or choose photos from your device.',
    permission:
      'Camera permission was declined. You can allow it in your browser settings or upload photos instead.',
    busy: 'Your camera may be in use by another app. Close it and try again.',
    none: 'No camera was found. Connect a camera or choose photos.',
  },
  RU: {
    subtitle: 'Маленькое аналоговое волшебство прямо в браузере.',
    enter: 'Войти в фотобудку',
    upload: 'Загрузить свои фото',
    privacy: 'Фотографии остаются на устройстве. Всегда.',
    privacyLong: 'Всё происходит в браузере. Фотографии никогда не загружаются на сервер.',
    booth: 'ФОТОБУДКА AFTERGLOW',
    settings: 'Настроить под себя',
    shots: 'Кадры',
    timer: 'Обратный отсчёт',
    start: 'Начать съёмку',
    retake: 'Переснять кадр',
    next: 'Всё прекрасно',
    save: 'Напечатать воспоминания',
    again: 'Ещё одно мгновение',
    camera: 'Камера',
    noCamera: 'Нет доступа к камере',
    retry: 'Попробовать снова',
    uploadHint: 'Нет камеры? Загрузите свои фотографии.',
    preparing: 'Готовим кое-что чудесное…',
    done: 'Маленькая частичка этого дня',
    editor: 'Память, созданная вами',
    download: 'Скачать снимок',
    back: 'Назад',
    filter: 'Плёночный оттенок',
    frame: 'Бумага',
    caption: 'Подпись на обороте',
    captionHint: 'Напишите пару слов…',
    automatic: 'Серия снимков',
    mirror: 'Зеркальное превью',
    saveMirror: 'Сохранять зеркальные фото',
    sound: 'Звук',
    flash: 'Вспышка',
    photoCount: 'Выберите число кадров',
    collection: 'Выберите формат',
    uploadSelect: 'Выбрать фото',
    makePrint: 'Напечатать воспоминания',
    unsupported: 'Браузер не может открыть камеру. Попробуйте HTTPS или загрузите фотографии.',
    permission: 'Доступ к камере отклонён. Разрешите его в настройках браузера или загрузите фото.',
    busy: 'Камера может использоваться другим приложением. Закройте его и попробуйте снова.',
    none: 'Камера не найдена. Подключите камеру или выберите фотографии.',
  },
  KZ: {
    subtitle: 'Браузеріңіздегі шағын аналог сиқыры.',
    enter: 'Фотобудкаға кіру',
    upload: 'Өз суреттеріңізді қосу',
    privacy: 'Суреттер әрқашан осы құрылғыда қалады.',
    privacyLong: 'Барлығы браузерде орындалады. Суреттер серверге жүктелмейді.',
    booth: 'AFTERGLOW ФОТОБУДКАСЫ',
    settings: 'Өзіңізге бейімдеңіз',
    shots: 'Кадрлар',
    timer: 'Кері санау',
    start: 'Түсірілімді бастау',
    retake: 'Қайта түсіру',
    next: 'Керемет',
    save: 'Естеліктерді басып шығару',
    again: 'Тағы бір сәт',
    camera: 'Камера',
    noCamera: 'Камера қолжетімсіз',
    retry: 'Қайталап көру',
    uploadHint: 'Камера жоқ па? Суреттерді жүктеңіз.',
    preparing: 'Дайындап жатырмыз…',
    done: 'Бүгінгі күннің бір бөлшегі',
    editor: 'Өзіңіз жасаған естелік',
    download: 'Суретті жүктеу',
    back: 'Артқа',
    filter: 'Плёнка реңкі',
    frame: 'Қағаз',
    caption: 'Артқы бетіне жазба',
    captionHint: 'Қысқа жазба қалдырыңыз…',
    automatic: 'Автоматты серия',
    mirror: 'Айна көрінісі',
    saveMirror: 'Айнадағы суретті сақтау',
    sound: 'Дыбыс',
    flash: 'Жарқыл',
    photoCount: 'Кадр санын таңдаңыз',
    collection: 'Пішімді таңдаңыз',
    uploadSelect: 'Суреттерді таңдау',
    makePrint: 'Естеліктерді басып шығару',
    unsupported: 'Бұл браузер камераны аша алмайды. HTTPS қолданыңыз немесе суреттерді жүктеңіз.',
    permission:
      'Камераға рұқсат берілмеді. Браузер баптауынан рұқсат беріңіз немесе суреттерді жүктеңіз.',
    busy: 'Камераны басқа бағдарлама қолданып жатқан болуы мүмкін.',
    none: 'Камера табылмады. Камера қосыңыз немесе суреттерді таңдаңыз.',
  },
}

const savedLanguage = localStorage.getItem('afterglow-language') as Language
const initialLanguage = languages.includes(savedLanguage) ? savedLanguage : 'EN'
void i18n.use(initReactI18next).init({
  resources: Object.fromEntries(
    languages.map((language) => [language, { translation: copy[language] }]),
  ),
  lng: initialLanguage,
  fallbackLng: 'EN',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

function App() {
  const [stage, setStage] = useState<Stage>('home')
  const [language, setLanguage] = useState<Language>(initialLanguage)
  const { t: translate } = useTranslation()
  const t = useCallback((key: string) => String(translate(key)), [translate])
  const [count, setCount] = useState(() => savedSettings().count ?? 4)
  const [seconds, setSeconds] = useState(() => savedSettings().seconds ?? 5)
  const [layoutId, setLayoutId] = useState(() => savedSettings().layoutId ?? 'classic')
  const [mirror, setMirror] = useState(() => savedSettings().mirror ?? true)
  const [saveMirrored, setSaveMirrored] = useState(() => savedSettings().saveMirrored ?? false)
  const [sound, setSound] = useState(() => savedSettings().sound ?? true)
  const [flash, setFlash] = useState(() => savedSettings().flash ?? true)
  const [automatic, setAutomatic] = useState(() => savedSettings().automatic ?? true)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [filter, setFilter] = useState<Filter>('original')
  const [frame, setFrame] = useState('cream')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [cameraState, setCameraState] = useState<'idle' | 'ready' | 'error'>('idle')
  const [countdown, setCountdown] = useState<number | null>(null)
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const tickRef = useRef<number | undefined>(undefined)
  const [flashOn, setFlashOn] = useState(false)

  useEffect(() => {
    localStorage.setItem('afterglow-language', language)
    void i18n.changeLanguage(language)
  }, [language])
  useEffect(() => {
    localStorage.setItem(
      'afterglow-settings',
      JSON.stringify({ count, seconds, layoutId, mirror, saveMirrored, sound, flash, automatic }),
    )
  }, [count, seconds, layoutId, mirror, saveMirrored, sound, flash, automatic])
  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraState('idle')
  }, [])
  useEffect(
    () => () => {
      stopCamera()
      if (tickRef.current) window.clearInterval(tickRef.current)
    },
    [stopCamera],
  )
  const openCamera = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('error')
      setError(t('unsupported'))
      return
    }
    stopCamera()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      })
      streamRef.current = stream
      stream.getVideoTracks()[0]?.addEventListener(
        'ended',
        () => {
          setCameraState('error')
          setError('The camera disconnected. Reconnect it or choose photos from this device.')
        },
        { once: true },
      )
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraState('ready')
    } catch (e) {
      const err = e as DOMException
      setCameraState('error')
      setError(
        err.name === 'NotAllowedError' || err.name === 'SecurityError'
          ? t('permission')
          : err.name === 'NotFoundError'
            ? t('none')
            : err.name === 'NotReadableError'
              ? t('busy')
              : t('unsupported'),
      )
    }
  }
  const goSetup = () => {
    setStage('setup')
    setError('')
  }
  const startBooth = () => {
    setStage('session')
    setPhotos([])
    setRetakeIndex(null)
    setError('')
    window.setTimeout(() => void openCamera(), 0)
  }
  const capture = useCallback(() => {
    const video = videoRef.current
    if (!video || video.readyState < 2) {
      setError(t('noCamera'))
      return false
    }
    const c = document.createElement('canvas')
    c.width = video.videoWidth || 1280
    c.height = video.videoHeight || 720
    const ctx = c.getContext('2d')
    if (!ctx) return false
    if (saveMirrored) {
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(video, 0, 0, c.width, c.height)
    const photo = { id: Date.now() + Math.random(), src: c.toDataURL('image/jpeg', 0.94), filter }
    setPhotos((prev) => {
      if (retakeIndex !== null) {
        const replacement = [...prev]
        replacement[retakeIndex] = photo
        return replacement
      }
      return [...prev, photo]
    })
    setFlashOn(flash)
    if (flash) {
      window.setTimeout(() => setFlashOn(false), 180)
    }
    if (sound) shutter()
    return true
  }, [retakeIndex, filter, flash, saveMirrored, sound, t])
  const runSession = async () => {
    if (cameraState !== 'ready') {
      await openCamera()
      return
    }
    setBusy(true)
    setError('')
    const takeNext = async () => {
      for (let n = seconds; n > 0; n--) {
        setCountdown(n)
        await new Promise<void>((resolve) => {
          tickRef.current = window.setTimeout(resolve, 1000)
        })
      }
      setCountdown(null)
      if (!capture()) return false
      return true
    }
    const shotsToTake =
      retakeIndex !== null
        ? 1
        : automatic
          ? count - photos.length
          : Math.min(1, count - photos.length)
    let taken = 0
    for (let i = 0; i < shotsToTake; i++) {
      const ok = await takeNext()
      if (!ok) break
      taken++
    }
    setBusy(false)
    setCountdown(null)
    if (retakeIndex !== null) {
      setRetakeIndex(null)
      setStage('review')
      stopCamera()
    } else if (cameraState === 'ready' && photos.length + taken >= count) {
      setStage('review')
      stopCamera()
    }
  }
  const retake = (index: number) => {
    setRetakeIndex(index)
    setStage('session')
    setBusy(false)
    setError('')
    window.setTimeout(() => void openCamera(), 0)
  }
  const addFiles = async (files: FileList | null) => {
    if (!files) return
    const imageFiles = Array.from(files)
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, 8)
    const loaded = await Promise.all(
      imageFiles.map(
        (file) =>
          new Promise<Photo>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () =>
              resolve({
                id: Date.now() + Math.random(),
                src: String(reader.result),
                filter: 'original',
              })
            reader.onerror = () => reject(new Error('Could not read image'))
            reader.readAsDataURL(file)
          }),
      ),
    )
    if (!loaded.length) {
      setError('Please choose one or more image files.')
      return
    }
    stopCamera()
    setPhotos(loaded)
    setCount(loaded.length)
    setStage('review')
    setError('')
  }
  const downloadCanvas = async (type: 'image/png' | 'image/jpeg' = 'image/png') => {
    const c = await renderStrip(photos, layoutId, frame, caption, filter)
    c.toBlob(
      (blob) => {
        if (!blob) {
          setError('The print could not be exported. Please try again.')
          return
        }
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `afterglow-${Date.now()}.${type === 'image/png' ? 'png' : 'jpg'}`
        a.click()
        URL.revokeObjectURL(url)
      },
      type,
      type === 'image/jpeg' ? 0.94 : undefined,
    )
  }
  const downloadZip = async () => {
    try {
      const zip = new JSZip()
      photos.forEach((p, i) => {
        const mime = p.src.slice(5, p.src.indexOf(';'))
        const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'
        zip.file(`afterglow-frame-${i + 1}.${ext}`, p.src.split(',')[1], { base64: true })
      })
      const canvas = await renderStrip(photos, layoutId, frame, caption, filter)
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), 'image/png'),
      )
      zip.file('afterglow-print.png', blob)
      const out = await zip.generateAsync({ type: 'blob' })
      const u = URL.createObjectURL(out)
      const a = document.createElement('a')
      a.href = u
      a.download = 'afterglow-memories.zip'
      a.click()
      URL.revokeObjectURL(u)
    } catch {
      setError('The ZIP could not be created. Please try downloading the print instead.')
    }
  }
  const print = () => {
    setStage('printing')
    setTimeout(() => {
      setStage('finished')
      stopCamera()
    }, 1800)
  }
  const selectedLayout = layouts.find((l) => l.id === layoutId) || layouts[0]
  const withUploaded = () => fileRef.current?.click()
  const reset = () => {
    stopCamera()
    setPhotos([])
    setRetakeIndex(null)
    setStage('home')
    setError('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="wordmark"
          href="#home"
          onClick={(e) => {
            e.preventDefault()
            reset()
          }}
        >
          <span className="brand-sun">✳</span> afterglow
        </a>
        <div className="top-right">
          <span className="top-note">LITTLE MOMENTS, LASTING MEMORIES</span>
          <select
            className="language"
            aria-label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button
            className="icon-button privacy-info"
            title={t('privacyLong')}
            aria-label={t('privacyLong')}
          >
            <Info size={16} />
          </button>
        </div>
      </header>
      <main>
        {stage === 'home' && <Landing t={t} onEnter={goSetup} onUpload={withUploaded} />}
        {stage === 'setup' && (
          <section className="workspace setup-workspace">
            <StepHeader index="01" label={t('settings')} onBack={() => setStage('home')} />
            <div className="setup-grid">
              <div>
                <p className="eyebrow">{t('collection')}</p>
                <div className="layout-grid">
                  {layouts.map((layout, i) => (
                    <button
                      key={layout.id}
                      className={`layout-card ${layoutId === layout.id ? 'selected' : ''}`}
                      onClick={() => {
                        setLayoutId(layout.id)
                        setCount(layout.count)
                      }}
                    >
                      <LayoutPreview layout={layout} accent={i} />
                      <span className="layout-title">{layout.label}</span>
                      <span className="layout-subtitle">{layout.description}</span>
                      {layoutId === layout.id && (
                        <span className="selected-mark">
                          <Check size={13} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="eyebrow count-label">{t('photoCount')}</p>
                <div className="segmented">
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <button
                      key={n}
                      className={count === n ? 'active' : ''}
                      onClick={() => setCount(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="hint">
                  {selectedLayout.label} · {count} {t('shots').toLowerCase()}
                </p>
              </div>
              <aside className="settings-card">
                <div className="settings-title">
                  <Settings2 size={17} />
                  <span>THE LITTLE DETAILS</span>
                </div>
                <label className="setting-row">
                  <span>{t('timer')}</span>
                  <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
                    {[3, 5, 7, 10].map((s) => (
                      <option key={s} value={s}>
                        {s} seconds
                      </option>
                    ))}
                  </select>
                </label>
                <Toggle label={t('mirror')} checked={mirror} onChange={setMirror} />
                <Toggle label={t('saveMirror')} checked={saveMirrored} onChange={setSaveMirrored} />
                <Toggle label={t('automatic')} checked={automatic} onChange={setAutomatic} />
                <Toggle label={t('flash')} checked={flash} onChange={setFlash} />
                <Toggle label={t('sound')} checked={sound} onChange={setSound} />
                <button className="button-primary full" onClick={startBooth}>
                  <Camera size={16} />
                  {t('enter')}
                  <ArrowRight size={16} />
                </button>
                <button className="button-text full" onClick={withUploaded}>
                  <ImagePlus size={16} />
                  {t('uploadSelect')}
                </button>
                <p className="privacy-note">
                  <span>✦</span> {t('privacy')}
                </p>
              </aside>
            </div>
          </section>
        )}
        {stage === 'session' && (
          <section className="workspace booth-workspace">
            <StepHeader
              index="02"
              label={t('booth')}
              onBack={() => {
                stopCamera()
                setStage('setup')
              }}
            />
            <div className="booth-layout">
              <div className="camera-column">
                <div className="camera-screen">
                  <video
                    ref={videoRef}
                    playsInline
                    autoPlay
                    muted
                    className={mirror ? 'camera-mirror' : ''}
                    aria-label="Live camera preview"
                  />
                  <div className="screen-grain" />
                  <div className={`camera-guide guide-${layoutId}`} aria-hidden="true" />
                  <span className="camera-status">
                    <span className={cameraState === 'ready' ? 'dot-live' : ''} />
                    {cameraState === 'ready' ? 'CAMERA READY' : t('camera').toUpperCase()}
                  </span>
                  {countdown !== null && (
                    <motion.div
                      key={countdown}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="countdown-number"
                    >
                      {countdown}
                    </motion.div>
                  )}
                  {flashOn && <div className="flash-overlay" />}
                  {cameraState !== 'ready' && (
                    <div className="camera-placeholder">
                      <Camera size={36} />
                      <span>{t('camera')}</span>
                    </div>
                  )}
                </div>
                <div className="camera-bottom">
                  <div>
                    <span className="eyebrow">FRAME</span>
                    <strong>
                      {Math.min(photos.length + 1, count)} <i>of</i> {count}
                    </strong>
                  </div>
                  <span className="sound-state">
                    {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} {seconds}s{' '}
                    {t('timer').toLowerCase()}
                  </span>
                  <button
                    className="icon-button"
                    aria-label="Switch camera"
                    onClick={async () => {
                      const stream = streamRef.current
                      if (!stream) return
                      const track = stream.getVideoTracks()[0]
                      const devices = await navigator.mediaDevices.enumerateDevices()
                      const cams = devices.filter((d) => d.kind === 'videoinput')
                      if (cams.length > 1) {
                        const currentId = track.getSettings().deviceId
                        const next = cams.find((d) => d.deviceId !== currentId) || cams[0]
                        stopCamera()
                        try {
                          const nextStream = await navigator.mediaDevices.getUserMedia({
                            video: { deviceId: { exact: next.deviceId } },
                            audio: false,
                          })
                          streamRef.current = nextStream
                          if (videoRef.current) {
                            videoRef.current.srcObject = nextStream
                            await videoRef.current.play()
                          }
                          setCameraState('ready')
                        } catch {
                          setError(t('busy'))
                        }
                      }
                    }}
                  >
                    <FlipHorizontal size={16} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Fullscreen"
                    onClick={() => document.querySelector('.camera-screen')?.requestFullscreen?.()}
                  >
                    <Maximize size={16} />
                  </button>
                </div>
                {error && (
                  <div className="inline-error" role="alert">
                    {error} <button onClick={openCamera}>{t('retry')}</button>
                  </div>
                )}
                <div className="filter-pills">
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      className={filter === f.id ? 'active' : ''}
                      onClick={() => setFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <aside className="session-side">
                <p className="eyebrow">YOUR LITTLE CONTACT SHEET</p>
                <div className="thumb-grid">
                  {Array.from({ length: count }, (_, i) => (
                    <div className={`thumb ${photos[i] ? 'filled' : ''}`} key={i}>
                      {photos[i] ? (
                        <>
                          <img src={photos[i].src} alt={`Frame ${i + 1}`} />
                          <button title={t('retake')} onClick={() => retake(i)}>
                            <RotateCcw size={13} />
                          </button>
                        </>
                      ) : (
                        <span>{String(i + 1).padStart(2, '0')}</span>
                      )}
                    </div>
                  ))}
                </div>
                {cameraState === 'error' ? (
                  <button className="button-primary full" onClick={openCamera}>
                    <Camera size={16} />
                    {t('retry')}
                  </button>
                ) : (
                  <button
                    className="button-primary full"
                    disabled={busy || cameraState !== 'ready'}
                    onClick={runSession}
                  >
                    {busy ? (
                      <>
                        <LoaderCircle className="spin" size={16} />{' '}
                        {countdown ? `${countdown}…` : t('preparing')}
                      </>
                    ) : (
                      <>
                        <Play size={15} />
                        {retakeIndex !== null
                          ? `${t('retake')} · ${retakeIndex + 1}`
                          : photos.length
                            ? automatic
                              ? `Continue · ${count - photos.length} ${t('shots').toLowerCase()}`
                              : `Take frame ${photos.length + 1}`
                            : t('start')}
                      </>
                    )}
                  </button>
                )}
                <button
                  className="button-text full"
                  onClick={() => {
                    stopCamera()
                    setStage(photos.length ? 'review' : 'setup')
                  }}
                >
                  <X size={15} />
                  Cancel
                </button>
                <p className="side-tip">A little pose, a soft smile, and be exactly you.</p>
              </aside>
            </div>
          </section>
        )}
        {stage === 'review' && (
          <section className="workspace review-workspace">
            <StepHeader index="03" label="The lovely bits" onBack={() => setStage('session')} />
            <div className="review-layout">
              <div className="review-photos">
                <p className="eyebrow">YOUR FRAMES · {photos.length}</p>
                <div className="review-grid">
                  {photos.map((photo, i) => (
                    <div className="review-photo" key={photo.id}>
                      <img
                        src={photo.src}
                        alt={`Photo ${i + 1}`}
                        style={{ filter: filters.find((f) => f.id === photo.filter)?.css }}
                      />
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      <button title={t('retake')} onClick={() => retake(i)}>
                        <RotateCcw size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="button-text"
                  onClick={() => {
                    setStage('session')
                    openCamera()
                  }}
                >
                  <Plus size={16} /> Add another frame
                </button>
              </div>
              <aside className="review-next">
                <div className="little-spark">✳</div>
                <p className="eyebrow">A KEEPSAKE IS NEXT</p>
                <h2>
                  Ready for
                  <br />
                  <em>the good part?</em>
                </h2>
                <p>
                  Pick a paper, add a small note, and turn this moment into something you can keep.
                </p>
                <button
                  className="button-primary"
                  disabled={!photos.length}
                  onClick={() => setStage('editor')}
                >
                  Make it yours <ArrowRight size={16} />
                </button>
              </aside>
            </div>
          </section>
        )}
        {stage === 'editor' && (
          <section className="workspace editor-workspace">
            <StepHeader index="04" label={t('editor')} onBack={() => setStage('review')} />
            <div className="editor-layout">
              <div
                className={`print-preview print-${frame} ${layoutId === 'double' ? 'layout-double' : ''}`}
              >
                <div
                  className={`print-photos shape-${selectedLayout.shape} ${layoutId === 'square' ? 'grid-square' : ''} ${layoutId === 'landscape' ? 'grid-wide' : ''}`}
                >
                  {photos.map((p, i) => (
                    <div className="print-photo" key={p.id}>
                      <img
                        src={p.src}
                        alt={`Print frame ${i + 1}`}
                        style={{ filter: filters.find((f) => f.id === filter)?.css }}
                      />
                    </div>
                  ))}
                </div>
                <div className="print-caption">{caption || 'little moments, lasting memories'}</div>
                <span className="print-star">✳</span>
              </div>
              <div className="editor-controls">
                <p className="eyebrow">A FEW FINISHING TOUCHES</p>
                <div className="control-group">
                  <label>{t('filter')}</label>
                  <div className="filter-options">
                    {filters.map((f) => (
                      <button
                        className={filter === f.id ? 'active' : ''}
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                      >
                        <span className="filter-swatch" style={{ filter: f.css }} />
                        <small>{f.label}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="control-group">
                  <label>{t('frame')}</label>
                  <div className="frame-options">
                    {[
                      ['cream', 'Vanilla'],
                      ['burgundy', 'Claret'],
                      ['pink', 'Petal'],
                      ['olive', 'Olive'],
                    ].map(([id, name]) => (
                      <button
                        key={id}
                        title={name}
                        aria-label={name}
                        className={`frame-swatch ${id} ${frame === id ? 'active' : ''}`}
                        onClick={() => setFrame(id)}
                      />
                    ))}
                  </div>
                </div>
                <div className="control-group">
                  <label htmlFor="caption">{t('caption')}</label>
                  <input
                    id="caption"
                    maxLength={48}
                    placeholder={t('captionHint')}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>
                <button className="button-primary full" onClick={print}>
                  <Printer size={16} />
                  {t('save')}
                  <ArrowRight size={16} />
                </button>
                <p className="privacy-note">
                  <span>✦</span> Your print is made entirely on this device.
                </p>
              </div>
            </div>
          </section>
        )}
        {stage === 'printing' && (
          <section className="print-stage">
            <div className="printer">
              <div className="printer-slot" />
              <motion.div
                className="paper-roll"
                initial={{ y: -260 }}
                animate={{ y: 0 }}
                transition={{ duration: 1.7, ease: 'easeOut' }}
              >
                <div className="mini-print">
                  {photos.slice(0, 4).map((p) => (
                    <img key={p.id} src={p.src} alt="" />
                  ))}
                  <small>{caption || 'afterglow'}</small>
                </div>
              </motion.div>
            </div>
            <p className="eyebrow">{t('preparing')}</p>
            <h2>
              Just a little
              <br />
              <em>more magic.</em>
            </h2>
          </section>
        )}
        {stage === 'finished' && (
          <section className="workspace finished-workspace">
            <StepHeader index="05" label={t('done')} onBack={() => setStage('editor')} />
            <div className="finished-content">
              <div
                className={`print-preview final-print print-${frame} ${layoutId === 'double' ? 'layout-double' : ''}`}
              >
                <div
                  className={`print-photos shape-${selectedLayout.shape} ${layoutId === 'square' ? 'grid-square' : ''} ${layoutId === 'landscape' ? 'grid-wide' : ''}`}
                >
                  {photos.map((p, i) => (
                    <div className="print-photo" key={p.id}>
                      <img
                        src={p.src}
                        alt={`Print frame ${i + 1}`}
                        style={{ filter: filters.find((f) => f.id === filter)?.css }}
                      />
                    </div>
                  ))}
                </div>
                <div className="print-caption">{caption || 'little moments, lasting memories'}</div>
                <span className="print-star">✳</span>
              </div>
              <div className="finished-info">
                <p className="eyebrow">{t('done').toUpperCase()}</p>
                <h2>
                  Keep this
                  <br />
                  <em>one close.</em>
                </h2>
                <p>{t('privacyLong')}</p>
                <div className="download-stack">
                  <button className="button-primary" onClick={() => downloadCanvas('image/png')}>
                    <Download size={16} />
                    {t('download')} · PNG
                  </button>
                  <button className="button-outline" onClick={() => downloadCanvas('image/jpeg')}>
                    <Download size={16} />
                    Download · JPG
                  </button>
                  <button className="button-outline" onClick={downloadZip}>
                    <Download size={16} />
                    Download all · ZIP
                  </button>
                  <button className="button-outline" onClick={() => window.print()}>
                    <Printer size={16} />
                    Print at home
                  </button>
                  <button
                    className="button-text"
                    onClick={async () => {
                      const canvas = await renderStrip(photos, layoutId, frame, caption, filter)
                      canvas.toBlob(async (blob) => {
                        if (
                          blob &&
                          navigator.share &&
                          navigator.canShare?.({
                            files: [new File([blob], 'afterglow.png', { type: 'image/png' })],
                          })
                        ) {
                          await navigator.share({
                            files: [new File([blob], 'afterglow.png', { type: 'image/png' })],
                            title: 'Afterglow',
                          })
                          return
                        }
                        await downloadCanvas('image/png')
                      }, 'image/png')
                    }}
                  >
                    <Share2 size={15} />
                    Share
                  </button>
                </div>
                <button className="button-text" onClick={reset}>
                  <Heart size={15} />
                  {t('again')}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <span>© AFTERGLOW STUDIO</span>
        <span>
          <i>Made for the moments that stay.</i>
        </span>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          BACK TO TOP <ArrowDown size={12} className="up-arrow" />
        </button>
      </footer>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => void addFiles(e.currentTarget.files)}
      />
    </div>
  )
}

function Landing({
  t,
  onEnter,
  onUpload,
}: {
  t: (key: string) => string
  onEnter: () => void
  onUpload: () => void
}) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="live-dot" /> YOUR VERY OWN LITTLE PHOTO BOOTH
        </p>
        <h1>
          Hold on to
          <br />
          <em>how it felt.</em>
        </h1>
        <p className="hero-sub">
          {t('subtitle')}
          <br />A few frames, a little warmth, a memory to keep.
        </p>
        <div className="hero-actions">
          <button className="button-primary" onClick={onEnter}>
            {t('enter')}
            <ArrowRight size={16} />
          </button>
          <button className="button-text" onClick={onUpload}>
            <ImagePlus size={16} />
            {t('upload')}
          </button>
        </div>
        <div className="hero-footnote">
          <span>✳</span>
          <p>{t('privacyLong')}</p>
        </div>
      </div>
      <div className="hero-art" aria-label="Sample photo booth keepsakes">
        <div className="sun-stamp">
          A LITTLE
          <br />
          LOVE NOTE
          <br />
          <b>№ 004</b>
        </div>
        <div className="art-shadow" />
        <div className="sample-polaroid polaroid-back">
          <div className="sample-image sample-image-two">
            <div className="sun-halo" />
            <div className="figure figure-one" />
            <div className="figure figure-two" />
          </div>
          <span>the long way home</span>
        </div>
        <motion.div
          className="sample-polaroid polaroid-front"
          initial={{ rotate: -4, y: 8 }}
          animate={{ rotate: -7, y: [8, 1, 8] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="sample-image sample-image-one">
            <div className="window-light" />
            <div className="figure figure-three" />
            <div className="flower-dot">✿</div>
          </div>
          <span>somewhere, sunday.</span>
        </motion.div>
        <div className="film-chip">
          <span>AG</span>
          <b>36</b>
        </div>
        <div className="hand-note">
          keep this one <span>↗</span>
        </div>
        <div className="art-caption">01 / A DAY WORTH REMEMBERING</div>
      </div>
      <div className="hero-bottom">
        <div>
          <b>01</b>
          <span>SET THE MOOD</span>
        </div>
        <i />
        <div>
          <b>02</b>
          <span>MAKE A MEMORY</span>
        </div>
        <i />
        <div>
          <b>03</b>
          <span>KEEP IT CLOSE</span>
        </div>
      </div>
    </section>
  )
}
function StepHeader({
  index,
  label,
  onBack,
}: {
  index: string
  label: string
  onBack: () => void
}) {
  return (
    <div className="step-header">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={15} /> Back
      </button>
      <span className="step-mark">
        {index} <i>/</i> 05
      </span>
      <h1>{label}</h1>
      <span className="step-rule" />
    </div>
  )
}
function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      className="setting-row toggle-row"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span>{label}</span>
      <span className={`toggle ${checked ? 'on' : ''}`}>
        <i />
      </span>
    </button>
  )
}
function LayoutPreview({ layout, accent }: { layout: Layout; accent: number }) {
  return (
    <span className={`layout-preview lp-${layout.shape} tint-${accent % 4}`}>
      {Array.from({ length: Math.min(layout.count, 4) }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  )
}
function shutter() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(900, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.075)
    gain.gain.setValueAtTime(0.1, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.12)
    osc.onended = () => void ctx.close()
  } catch {
    /* Audio is optional. */
  }
}
async function renderStrip(
  photos: Photo[],
  layout: string,
  frame: string,
  caption: string,
  filter: Filter,
) {
  const canvas = document.createElement('canvas')
  const square = ['square', 'passport', 'polaroid', 'double'].includes(layout)
  const wide = layout === 'landscape'
  canvas.width = wide ? 1600 : square ? 1200 : 700
  canvas.height = wide ? 1100 : square ? 1200 : Math.max(1300, photos.length * 430 + 180)
  const ctx = canvas.getContext('2d')!
  const colors: Record<string, string> = {
    cream: '#fffaf0',
    burgundy: '#722f37',
    pink: '#f0d6d6',
    olive: '#dfe0cf',
  }
  ctx.fillStyle = colors[frame] || colors.cream
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const cols = square ? 2 : wide ? 2 : 1
  const gap = 32
  const pad = 56
  const cellW = (canvas.width - pad * 2 - gap * (cols - 1)) / cols
  const rows = Math.ceil(photos.length / cols)
  const foot = square ? 160 : wide ? 60 : 120
  const cellH = (canvas.height - pad * 2 - foot - gap * (rows - 1)) / rows
  for (let i = 0; i < photos.length; i++) {
    const img = new Image()
    img.src = photos[i].src
    await new Promise<void>((resolve) => {
      img.onload = () => resolve()
      img.onerror = () => resolve()
    })
    if (!img.naturalWidth || !img.naturalHeight) continue
    const x = pad + (i % cols) * (cellW + gap),
      y = pad + Math.floor(i / cols) * (cellH + gap)
    ctx.save()
    ctx.filter = filters.find((f) => f.id === filter)?.css || 'none'
    const ratio = Math.max(cellW / img.width, cellH / img.height)
    const sw = cellW / ratio,
      sh = cellH / ratio
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, cellW, cellH)
    ctx.restore()
  }
  ctx.fillStyle = frame === 'burgundy' ? '#fffaf0' : '#746356'
  ctx.textAlign = 'center'
  ctx.font = 'italic 30px Georgia'
  ctx.fillText(caption || 'little moments, lasting memories', canvas.width / 2, canvas.height - 45)
  return canvas
}
export default App
