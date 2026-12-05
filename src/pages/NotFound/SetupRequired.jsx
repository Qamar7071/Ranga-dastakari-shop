/** Shown when the Firebase config is missing, instead of a blank or broken site. */
export default function SetupRequired() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6 py-16">
      <div className="max-w-xl rounded-3xl bg-white p-8 shadow-xl">
        <p className="eyebrow">Rang-o-Dastakari · setup</p>
        <h1 className="display mt-3 text-4xl">Connect Firebase to continue</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          The website needs a Firebase project for products, accounts and orders. Copy <code className="rounded bg-beige px-1.5">.env.example</code> to{' '}
          <code className="rounded bg-beige px-1.5">.env.local</code> and paste your Firebase web app config, then restart the dev server.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          To try it without a Firebase project, run the local emulators instead: <code className="rounded bg-beige px-1.5">npm run emulators</code>, then{' '}
          <code className="rounded bg-beige px-1.5">npm run seed:emulator</code> and <code className="rounded bg-beige px-1.5">npm run dev:emulator</code>. Full steps are in README.md.
        </p>
      </div>
    </div>
  )
}
