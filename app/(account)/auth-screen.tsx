import { enabledProviders, type providerProblem } from '@/lib/login-providers'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { AuthForm, type AuthMode } from './auth-form'

const headings: Record<AuthMode, { title: string; description: string }> = {
  login: { title: 'Sign in', description: 'Enter your email and password to open your dashboard.' },
  register: { title: 'Create your account', description: 'We’ll email you a verification link so you can set your password.' },
  'forgot-password': { title: 'Reset your password', description: 'Enter your account email to request a password reset link.' },
  'verify-email': { title: 'Finish setting up your account', description: 'Choose a password to verify your email and finish registration.' },
  'reset-password': { title: 'Choose a new password', description: 'Set a new password for your Chorono account.' },
}

export function AuthScreen({ mode, notice, desktop, children, confirmAccount, intro }: {
  mode: AuthMode; notice?: string; desktop?: string; children?: ReactNode; confirmAccount?: boolean; intro?: { title: string; description: string }
}) {
  const providers = !children && (mode === 'login' || mode === 'register') ? enabledProviders() : []
  const { title, description } = intro ?? (desktop ? {
    title: children ? 'Return to Chorono Editor' : 'Sign in to Chorono Editor',
    description: children ? 'Your account is ready in the browser.' : 'Sign in here to continue in the desktop app.',
  } : providers.length ? {
    title: headings[mode].title,
    description: mode === 'register' ? 'Choose an account or use your email to get a verification link.'
      : 'Choose an account or use your email and password.',
  } : headings[mode])
  return <div className="auth-screen">
    <div className="auth-left">
      <header className="auth-bar">
        <a className="auth-brand" href="/" aria-label="Chorono home"><span className="auth-mark" aria-hidden="true" />chorono</a>
        <a className="auth-back" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to site</a>
      </header>
      <section className="auth-content" aria-labelledby="auth-title">
        <header className="auth-intro">
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </header>
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        {children ?? <AuthForm providers={providers} mode={mode} desktop={desktop} confirmAccount={confirmAccount} />}
      </section>
    </div>
    <div className="auth-visual">
      <figure className="auth-preview">
        <Image src="/hero/chorono-auth-motion.jpg" width={1586} height={992}
          sizes="(max-width: 799px) 1px, 50vw" priority
          alt="An illuminated orange ribbon curling across a dark blue stage" />
        <figcaption><a href="/animations">Explore the animation library <ArrowUpRight size={16} aria-hidden="true" /></a></figcaption>
      </figure>
    </div>
  </div>
}

export function SignInProblem({ problem, desktop, confirmAccount, register }: {
  problem: NonNullable<ReturnType<typeof providerProblem>>
  desktop?: string
  confirmAccount?: boolean
  register?: boolean
}) {
  const intent = desktop ?? (confirmAccount ? 'account' : register ? 'register' : 'login')
  const email = desktop ? '/login?desktop=' + desktop : confirmAccount ? '/login?confirm=account' : register ? '/register' : '/login'
  const google = enabledProviders().includes('google')
  return <AuthScreen mode={register ? 'register' : 'login'} intro={problem}>
    {google && <form className="auth-providers" method="post" action={`/auth/provider?provider=google&intent=${intent}`}>
      <button type="submit"><img src="/icons/google-g.png" width="20" height="20" alt="" /> Try again with Google</button>
    </form>}
    <p className="auth-switch"><a href={email}>Continue with email <ArrowUpRight size={16} aria-hidden="true" /></a></p>
  </AuthScreen>
}
