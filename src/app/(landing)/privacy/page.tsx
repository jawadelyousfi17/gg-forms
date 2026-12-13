import Link from "next/link";
import { ArrowLeft } from "@/components/icons";

export default function page() {
  return (
    <div className="min-h-screen bg-background pb-24 pt-12 text-sm selection:bg-selection md:pb-32 md:pt-20">
      <main className="mx-auto max-w-[45rem] px-4 md:px-6">
        
        <Link
          href="/"
          className="group mb-10 inline-flex items-center gap-2 text-dense text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <ArrowLeft
            className="size-3.5 transition-transform duration-fast ease-snap group-hover:-translate-x-0.5"
            strokeWidth={1.75}
          />
          <span>Back to home</span>
        </Link>

        {/* Header */}
        <div className="mb-12 space-y-4">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Privacy Policy
          </h1>
          <p className="font-mono text-micro text-muted-foreground/80">
            Last updated: December 10, 2026
          </p>
        </div>

        {/* Content */}
        <div className="space-y-10 text-foreground-secondary">
          
          <section className="space-y-4 leading-relaxed">
            <p>
              Transcendence Forms is a web application for building forms, sharing
              them with a link, and analysing the answers. It was created by team
              l4afla as a student project at 1337 (42 Network). This policy
              explains what personal data we collect, why we collect it, how long
              we keep it, and what rights you have.
            </p>
            <p>
              We keep it simple: we collect only what the service needs, we do not
              sell data, we do not show ads, and we do not use third-party
              analytics or tracking.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              1. Who we are and how to contact us
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                Transcendence Forms is operated by team l4afla ("we", "us"). You can
                contact us at <a href="mailto:privacy@transcendence.local" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">privacy@transcendence.local</a>.
              </p>
              <p>Two roles matter here:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-medium text-foreground">Account and service data</strong> (your account,
                  your workspaces, technical data): we decide why and how it is
                  used, so we are responsible for it.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Form responses</strong> (answers that people submit
                  through a form): the person or workspace that created the form
                  decides what to ask and why, so they are responsible for those
                  answers. We store and process them on their behalf. See section 5.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              2. Data we collect
            </h2>
            <div className="mb-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-foreground">
                    <th className="pb-3 pr-4 font-medium">Category</th>
                    <th className="pb-3 pr-4 font-medium">What we collect</th>
                    <th className="pb-3 font-medium">Whose data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Account</td>
                    <td className="py-3 pr-4 align-top">Name, email address, password (stored only as a salted hash, never in readable form), optional avatar</td>
                    <td className="py-3 align-top">Registered users</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Google sign-in</td>
                    <td className="py-3 pr-4 align-top">Your Google account identifier, name and email address. We never see your Google password</td>
                    <td className="py-3 align-top">Users who sign in with Google</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Workspaces</td>
                    <td className="py-3 pr-4 align-top">Workspace name, your membership and role (Admin or Editor), invitations you send or receive (email address, role, status)</td>
                    <td className="py-3 align-top">Registered users</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Forms</td>
                    <td className="py-3 pr-4 align-top">Titles, descriptions, questions, settings and publishing status</td>
                    <td className="py-3 align-top">Registered users</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Form responses</td>
                    <td className="py-3 pr-4 align-top">The answers submitted, any files uploaded, and the time of submission</td>
                    <td className="py-3 align-top">People who fill in a form</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Friends and activity</td>
                    <td className="py-3 pr-4 align-top">Friend requests, your friends list, and a "last active" time used to show online status</td>
                    <td className="py-3 align-top">Registered users</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Notifications</td>
                    <td className="py-3 pr-4 align-top">The notifications we send you and your notification preferences</td>
                    <td className="py-3 align-top">Registered users</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Technical data</td>
                    <td className="py-3 pr-4 align-top">IP address, browser and device information, request times, a session identifier</td>
                    <td className="py-3 align-top">Everyone who visits</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="leading-relaxed">
              Form owners choose what their forms ask. Our Terms of Service forbid using
              forms to collect highly sensitive data such as passwords, payment card numbers
              or government ID numbers.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              3. How we use your data
            </h2>
            <div className="mb-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-foreground">
                    <th className="pb-3 pr-4 font-medium">Purpose</th>
                    <th className="pb-3 pr-4 font-medium">Data used</th>
                    <th className="pb-3 font-medium">Legal basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="py-3 pr-4 align-top">Provide the service: accounts, workspaces, forms, responses, files</td>
                    <td className="py-3 pr-4 align-top">Account, workspace, form, response data</td>
                    <td className="py-3 align-top">Performing our contract with you</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Keep the service secure and prevent abuse (rate limiting, spam protection, logs)</td>
                    <td className="py-3 pr-4 align-top">Technical data</td>
                    <td className="py-3 align-top">Legitimate interests (protecting the service and its users)</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Send service emails: password reset, invitations, and notifications you enabled</td>
                    <td className="py-3 pr-4 align-top">Name, email address, notification data</td>
                    <td className="py-3 align-top">Performing our contract / legitimate interests</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Show your online status to your friends</td>
                    <td className="py-3 pr-4 align-top">"Last active" time</td>
                    <td className="py-3 align-top">Performing our contract (it is a feature you use)</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Measure performance and reliability using aggregate metrics (request counts, response times)</td>
                    <td className="py-3 pr-4 align-top">Technical data, not linked to you personally</td>
                    <td className="py-3 align-top">Legitimate interests</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Meet legal obligations</td>
                    <td className="py-3 pr-4 align-top">Any data we are legally required to disclose</td>
                    <td className="py-3 align-top">Legal obligation</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="leading-relaxed">
              We do not sell personal data, we do not use it for advertising, and we do
              not build marketing profiles. We only send service emails, never marketing emails.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              4. Who can see your data
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                Members of your workspace can see the workspace's forms, the
                responses to those forms, and the names and avatars of other members.
              </li>
              <li>
                Other registered users can find you by name and see your name and avatar.
                Your friends can see your online status.
              </li>
              <li>
                Respondents do not need an account and cannot see other people's answers.
              </li>
              <li>
                Service providers that help us run the service: hosting (our secure servers in Khouribga, Morocco)
                and email delivery (our secure SMTP provider). They process data only to provide those services.
              </li>
              <li>
                Google, only for the sign-in flow if you choose "Sign in with Google".
              </li>
              <li>
                Authorities, if we are legally required to disclose data.
              </li>
            </ul>
            <p className="mt-4 leading-relaxed">
              The people who run the servers can technically access stored data. We do not
              access the content of forms or responses except to operate, secure or fix the
              service, or when the law requires it.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              5. Form responses: who is responsible
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                When you fill in a form, the form's owner (the workspace that created it)
                decides what questions to ask and what to do with your answers. We store the
                answers for them and do not use them for our own purposes.
              </p>
              <p>
                If you are a respondent and want to see, correct or delete your answers,
                contact the form's owner first. You can also contact us at{" "}
                <a href="mailto:privacy@transcendence.local" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">privacy@transcendence.local</a>{" "}
                and we will help pass your request on.
              </p>
              <p>
                If you create forms, you are responsible for having a valid reason to collect
                the data, telling respondents what you do with it, and handling their
                requests. Section 6 of our Terms of Service covers this.
              </p>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              6. Cookies and local storage
            </h2>
            <p className="mb-4 leading-relaxed">
              We use only what is needed to run the service and remember your choices. We do
              not use advertising or analytics cookies and we do not use third-party trackers.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-foreground">
                    <th className="pb-3 pr-4 font-medium">Name or purpose</th>
                    <th className="pb-3 pr-4 font-medium">What it does</th>
                    <th className="pb-3 font-medium">Lifetime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Session cookie</td>
                    <td className="py-3 pr-4 align-top">Keeps you signed in</td>
                    <td className="py-3 align-top">Until you sign out or it expires (30 days)</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Active workspace cookie</td>
                    <td className="py-3 pr-4 align-top">Remembers which workspace you are viewing</td>
                    <td className="py-3 align-top">Same as the session</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Sign-in security cookie</td>
                    <td className="py-3 pr-4 align-top">Protects the Google sign-in flow against forgery</td>
                    <td className="py-3 align-top">A few minutes</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Theme preference (local storage)</td>
                    <td className="py-3 pr-4 align-top">Remembers light or dark mode</td>
                    <td className="py-3 align-top">Until you clear your browser data</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              7. How long we keep data
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-foreground">
                    <th className="pb-3 pr-4 font-medium">Data</th>
                    <th className="pb-3 font-medium">Retention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Account data</td>
                    <td className="py-3 align-top">Deleted from active systems when your account deletion is processed. Copies may remain in backups for up to 10 days.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Sessions</td>
                    <td className="py-3 align-top">Until you sign out or they expire (30 days)</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Password reset links</td>
                    <td className="py-3 align-top">Single use, expire after 1 hour</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Invitations</td>
                    <td className="py-3 align-top">Expire after 7 days</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Forms and responses</td>
                    <td className="py-3 align-top">Until the owner or an Admin deletes them, or the workspace is deleted</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Uploaded files</td>
                    <td className="py-3 align-top">Stored with the response they belong to. Files that were uploaded but never submitted are deleted after 24 hours</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Notifications</td>
                    <td className="py-3 align-top">90 days</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Server logs</td>
                    <td className="py-3 align-top">30 days</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-foreground">Backups</td>
                    <td className="py-3 align-top">Backups are retained for 7 days. Deleted personal data may remain in a backup until it expires, up to 10 days.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              8. Security
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>All connections to the service use HTTPS.</li>
              <li>Passwords are stored as salted hashes.</li>
              <li>
                Access is limited by workspace and role. Uploaded files are stored
                privately and only served to people allowed to see them.
              </li>
              <li>We rate-limit requests and use spam protection on public forms.</li>
              <li>We make regular backups.</li>
            </ul>
            <p className="mt-4 leading-relaxed">
              No system is completely secure. If a data breach affects you, we will tell
              you and the relevant authorities where the law requires it.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              9. Your rights
            </h2>
            <p className="mb-4 leading-relaxed">
              Depending on where you live, data protection law (for example the GDPR or Moroccan Law 09-08)
              gives you rights over your personal data: access, correction, deletion, portability,
              restriction, objection, and the right to withdraw consent where we rely on it.
            </p>
            <p className="mb-4 leading-relaxed">You can do most of this yourself:</p>
            <ul className="mb-4 list-disc space-y-2 pl-5 leading-relaxed">
              <li><strong>Edit your information:</strong> Settings &gt; Profile.</li>
              <li><strong>Download your data:</strong> Settings &gt; Privacy &gt; "Export my data".</li>
              <li><strong>Delete your account:</strong> Settings &gt; Privacy &gt; "Delete account".</li>
            </ul>
            <p className="mb-4 leading-relaxed">
              For anything else, email <a href="mailto:privacy@transcendence.local" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">privacy@transcendence.local</a>. We aim to
              answer within 30 days. You can also complain to your local data protection
              authority (such as the CNDP in Morocco).
            </p>
            
            <h3 className="mb-2 mt-6 font-medium text-foreground">
              What happens when you delete your account
            </h3>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>Your account data, sessions, friendships, notifications and memberships are deleted from active systems when account deletion is processed. We email you afterward to report that deletion; no email confirmation is required. Copies may remain in backups for up to 10 days.</li>
              <li>
                Workspaces where you are the only member are deleted, together with their
                forms, responses and files.
              </li>
              <li>
                If you are the only Admin of an workspace that has other members, you must
                promote another Admin or delete the workspace first.
              </li>
              <li>
                Forms you created in an workspace that continues to exist stay with that
                organization, and are no longer linked to your account.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              10. Children
            </h2>
            <p className="leading-relaxed">
              Transcendence Forms is not intended for people under 16, and we do not
              knowingly collect their data. If you believe a child has created an account,
              contact us and we will delete it.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              11. Changes to this policy
            </h2>
            <p className="leading-relaxed">
              If we make important changes, we will update the date at the top and notify
              signed-in users in the app. Using the service after a change means you accept
              the updated policy.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              12. Contact
            </h2>
            <p className="leading-relaxed">
              Questions about this policy or your data:{" "}
              <a href="mailto:privacy@transcendence.local" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
                privacy@transcendence.local
              </a>.
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}
