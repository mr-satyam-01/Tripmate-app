import Image from 'next/image'

const STORAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`
const TINTS = ['#ffd9e7', '#ffe7b8', '#d5e4ff', '#cdeee3', '#e6daff']

type Props = { name: string | null | undefined; src: string | null | undefined; size: number; className?: string }

export function Avatar({ name, src, size, className = '' }: Props) {
  const box = `shrink-0 rounded-full object-cover ${className}`
  const style = { width: size, height: size }

  if (src?.startsWith(STORAGE)) {
    return <Image src={src} alt="" width={size} height={size} className={box} style={style} />
  }
  if (src) {
    // Any other host is shown as is, since only our own storage is allowed through the optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" decoding="async" className={box} style={style} />
  }

  const label = name?.trim() || '?'
  const tint = TINTS[[...label].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TINTS.length]
  return (
    <span
      aria-hidden
      className={`inline-flex items-center justify-center font-display font-semibold text-gray-900 ${box}`}
      style={{ ...style, background: tint, fontSize: size * 0.42 }}
    >
      {label[0].toUpperCase()}
    </span>
  )
}
