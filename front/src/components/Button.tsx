import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

type Variant = 'primary' | 'ghost' | 'sun' | 'danger'

const classNameFor = (variant: Variant) => `btn btn--${variant}`

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={classNameFor(variant)} {...props} />
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant
}

/** Link de navegação com a aparência de um botão. */
export function ButtonLink({ variant = 'primary', ...props }: ButtonLinkProps) {
  return <Link className={classNameFor(variant)} {...props} />
}
