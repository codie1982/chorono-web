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

export function AuthScreen({ mode, notice }: { mode: AuthMode; notice?: string }) {
  const { title, description } = headings[mode]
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
        <AuthForm mode={mode} />
      </section>
    </div>
    <figure className="auth-visual">
      <div className="auth-preview">
        <div className="auth-preview-top"><span>Chorono Editor</span><span>Animation workspace</span></div>
        <Image src="/hero/editor-captures/animation-workspace.jpg" width={1600} height={1000}
          sizes="(max-width: 799px) 1px, 50vw" priority
          alt="Chorono Editor showing the animation canvas, the layer panel and a keyframe timeline" />
        <figcaption><a href="/animations">Explore the animation library <ArrowUpRight size={16} aria-hidden="true" /></a></figcaption>
      </div>
    </figure>
  </div>
}
