export const metadata = {
  title: "Support - Nesos",
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-paper-cream px-6 py-16">
      <div className="max-w-2xl mx-auto">

        <h1
          className="text-4xl font-bold tracking-tight text-paper-ink mt-2 mb-2"
          style={{ fontFamily: "var(--font-aboreto)" }}
        >
          Nesos
        </h1>
        <p
          className="text-sm text-paper-ink-light mb-10"
          style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}
        >
          Support
        </p>

        <div
          className="space-y-8 text-paper-ink leading-relaxed"
          style={{ fontFamily: "var(--font-serif)", fontSize: "15px" }}
        >
          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Get in touch
            </h2>
            <p>
              Email{" "}
              <a href="mailto:nesosplanner@gmail.com" className="underline underline-offset-2 hover:text-paper-ink-light transition-colors">nesosplanner@gmail.com</a>{" "}
              and tell us what happened and which device you were on.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Signing in
            </h2>
            <p>
              Sign in with Google or with Apple. An account is created the first time you sign in. There is nothing else to set up.
            </p>
            <p className="mt-3">
              Your projects belong to your email address. If Google and Apple give Nesos the same address, both open the same account. If you chose Apple&apos;s Hide My Email, Apple gives Nesos a different address, so that sign-in is its own separate account.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              My projects are missing on another device
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Check that you signed in the same way you did the first time, with the same account.</li>
              <li>Anything added while using Nesos without an account stays on that device. It does not move to your account.</li>
              <li>Changes show up on your other devices the next time you open Nesos there.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Where Nesos works
            </h2>
            <p>
              Nesos is on iPhone, iPad and Mac, and on the web at nesos.co. Sign in with the same account everywhere and your projects, tasks and the order of your projects follow you.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Deleting your account
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>On the website and in the Mac app: open the menu (···) in the top right corner and choose &quot;Delete account.&quot;</li>
              <li>In the iPhone and iPad app: tap the profile button in the top right corner, then &quot;Delete account.&quot;</li>
            </ul>
            <p className="mt-3">
              This removes your projects, tasks, notes, timer sessions, attached files and settings for good. It cannot be undone.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Your privacy
            </h2>
            <p>
              How Nesos handles your data is explained in the{" "}
              <a href="/privacy" className="underline underline-offset-2 hover:text-paper-ink-light transition-colors">privacy policy</a>.
            </p>
          </section>

          <hr className="border-paper-line/40 mt-10" />
          <p className="text-xs text-paper-ink-light" style={{ fontFamily: "var(--font-body)" }}>
            This page may be updated as the app evolves.
          </p>
        </div>
      </div>
    </div>
  );
}
