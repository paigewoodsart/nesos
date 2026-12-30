export const metadata = {
  title: "Privacy Policy - Nesos",
};

export default function PrivacyPage() {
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
          Privacy Policy · Effective December 29, 2026
        </p>

        <div
          className="space-y-8 text-paper-ink leading-relaxed"
          style={{ fontFamily: "var(--font-serif)", fontSize: "15px" }}
        >
          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              What we collect
            </h2>
            <p>
              When you sign in with Google or with Apple, Nesos receives your name and email address from them. If you choose Apple&apos;s Hide My Email, we receive the private address Apple creates for you instead. We store this to identify your account and scope your data.
            </p>
            <p className="mt-3">
              We also store what you create in Nesos: projects, tasks, goals, notes, timer sessions, and any files you attach to a project. We store a few settings too, such as your colors, the name you like to be greeted by, and the order of your projects. All of this is tied to your email address.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Using Nesos without an account
            </h2>
            <p>
              You can try Nesos without signing in. In that case nothing you enter is sent to our servers. In the iPhone and iPad app it stays on your device. On the website it is not kept between visits.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              How we store it
            </h2>
            <p>
              Your data is stored in a PostgreSQL database hosted by Supabase. Files you attach are kept in private storage there, and are only opened through short-lived links made for you. Everything is scoped entirely to your email address - no other user can access your data. We do not use shared or pooled data structures.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Services we rely on
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Google and Apple, to sign you in.</li>
              <li>Supabase, to store your data and attached files.</li>
              <li>Vercel, to host Nesos.</li>
              <li>Anthropic, an AI service, to choose the short daily quote on the board. Nothing about you or your content is sent to it.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              What we do not do
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>We do not sell or rent your data, and we do not share it with anyone beyond the services listed above.</li>
              <li>We do not use your data to train machine learning models.</li>
              <li>We do not display advertising.</li>
              <li>We do not track your behavior across other websites or apps.</li>
            </ul>
            <p className="mt-3">
              Basic hosting analytics (page visit counts, error logs) may be collected by Vercel, our hosting provider, in aggregate and anonymous form. No personal data is involved.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Deleting your data
            </h2>
            <p>
              You can permanently delete your account and everything you made in Nesos at any time from within the app.
            </p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>On the website and in the Mac app: open the menu (···) in the top right corner and choose &quot;Delete account.&quot;</li>
              <li>In the iPhone and iPad app: tap the profile button in the top right corner, then &quot;Delete account.&quot;</li>
            </ul>
            <p className="mt-3">
              This action is immediate and irreversible - your projects, tasks, goals, notes, timer sessions, attached files and settings are removed.
            </p>
            <p className="mt-3">
              We keep one small record: your email address and the time you deleted your account. We only use it so that old sign-ins stop working. To have it erased too, email us at the address below.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold uppercase tracking-widest text-paper-ink mb-3" style={{ fontFamily: "var(--font-body)", fontSize: "11px" }}>
              Contact
            </h2>
            <p>
              Questions about this policy or your data can be sent to{" "}
              <a href="mailto:nesosplanner@gmail.com" className="underline underline-offset-2 hover:text-paper-ink-light transition-colors">nesosplanner@gmail.com</a>.
            </p>
            <p className="mt-3">
              Need help using Nesos? See the{" "}
              <a href="/support" className="underline underline-offset-2 hover:text-paper-ink-light transition-colors">support page</a>.
            </p>
          </section>

          <hr className="border-paper-line/40 mt-10" />
          <p className="text-xs text-paper-ink-light" style={{ fontFamily: "var(--font-body)" }}>
            This policy may be updated as the app evolves.
          </p>
        </div>
      </div>
    </div>
  );
}
