// نسخة Vite من IconRenderer تبع student: نفس الاستخدام <IconRenderer name="..." />
// بدل next/dynamic منستخدم import.meta.glob + React.lazy، وبدل كلاسات Tailwind ستايل مباشر.
import { lazy, Suspense, type ComponentType, type CSSProperties, type FC, type SVGProps } from 'react'
import type { iconName } from './types'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const modules = import.meta.glob<Record<string, IconComponent>>('../*.tsx')
const iconCache: Record<string, IconComponent> = {}

const loadIcon = (name: iconName): IconComponent => {
  if (iconCache[name]) return iconCache[name]
  const load = modules[`../${name}.tsx`]
  const Lazy = lazy(async (): Promise<{ default: IconComponent }> => {
    if (!load) return { default: () => null }
    const mod = await load()
    const component = (mod.default ?? Object.values(mod)[0]) as IconComponent
    return { default: component }
  })
  iconCache[name] = Lazy
  return Lazy
}

interface IconProps extends SVGProps<SVGSVGElement> {
  name: iconName
}

export const IconRenderer: FC<IconProps> = ({ name, className, width, height, color, style, ...props }) => {
  const Icon = loadIcon(name)
  const box: CSSProperties = {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: width ?? 20,
    height: height ?? 20,
    ...style,
  }

  return (
    <span className={className} style={box}>
      <Suspense fallback={null}>
        <Icon {...props} width="100%" height="100%" color={color ?? 'currentColor'} style={{ display: 'block' }} />
      </Suspense>
    </span>
  )
}
