const VARS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
]

const Code = ({ children }) => <code className="rounded bg-beige px-1.5 py-0.5 text-[0.8rem]">{children}</code>

/**
 * Shown when the Firebase config is missing, instead of a blank or broken site.
 * A built site (Vercel or any host) gets hosting steps; the dev server gets local steps.
 */
export default function SetupRequired() {
  const missing = VARS.filter((name) => !import.meta.env[name])
  const deployed = import.meta.env.PROD

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6 py-16">
      <div className="max-w-xl rounded-3xl bg-white p-8 shadow-xl">
        <p className="eyebrow">Rang-o-Dastakari · setup</p>
        <h1 className="display mt-3 text-4xl">Connect Firebase to continue</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          The website needs a Firebase project for products, accounts and orders, and this copy of the site has not been given
          its Firebase settings yet.
        </p>

        {deployed ? (
          <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-soft">
            <li>In the Firebase console, open <strong>Project settings → General → Your apps → Web app</strong> and copy its config.</li>
            <li>
              In Vercel, open this project → <strong>Settings → Environment Variables</strong> and add each value below, plus{' '}
              <Code>VITE_USE_EMULATORS</Code> = <Code>false</Code>.
            </li>
            <li>
              Open <strong>Deployments</strong>, click <strong>⋯</strong> on the latest one and choose <strong>Redeploy</strong>. The settings
              are built into the site, so they only take effect after a new deployment.
            </li>
          </ol>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            To try it on this computer without a Firebase project, stop this server and run <Code>npm run local</Code>. To use your own
            project, copy <Code>.env.example</Code> to <Code>.env.local</Code>, paste your Firebase web app config, and restart.
          </p>
        )}

        {missing.length > 0 && (
          <div className="mt-5 rounded-2xl bg-cream p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Missing settings</p>
            <ul className="mt-2 space-y-1 font-mono text-[0.8rem]">
              {missing.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </div>
        )}
        <p className="mt-5 text-xs text-ink-soft">Full steps: README.md, “Go live” and “Deploy to Vercel”.</p>
      </div>
    </div>
  )
}
