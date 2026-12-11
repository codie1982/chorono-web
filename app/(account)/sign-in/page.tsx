const errors: Record<string, string> = {
  expired: 'Your sign-in expired. Please start again.',
  cancelled: 'Sign-in was cancelled.',
  verification: 'Verify your email to continue to Chorono.',
  'sign-in': 'Sign-in could not be completed. Please try again.',
  unavailable: 'Account services are temporarily unavailable. Please try again shortly.',
}

export const metadata = { title: 'Sign in to Chorono' }

export default function SignIn({ searchParams }: { searchParams: { error?: string | string[] } }) {
  const error = typeof searchParams.error === 'string' && Object.prototype.hasOwnProperty.call(errors, searchParams.error)
    ? errors[searchParams.error] : undefined
  return <section className="account-panel" aria-labelledby="account-title">
    <h1 id="account-title">Sign in to Chorono</h1>
    {error && <p role="status">{error}</p>}
    <div className="account-actions">
      <a className="account-primary" href="/login">Sign in</a>
      <a href="/register">Create an account</a>
      <a href="/forgot-password">Forgot password?</a>
    </div>
  </section>
}
