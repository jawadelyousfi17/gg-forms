import Link from "next/link";
import { ArrowLeft } from "@/components/icons";

export default function page() {
  return (
    <div className="min-h-screen bg-background pb-24 pt-12 text-sm selection:bg-selection md:pb-32 md:pt-20">
      <main className="mx-auto max-w-[45rem] px-4 md:px-6">
        
        <Link
          href="/"
          className="group mb-10 inline-flex items-center gap-2 text-dense text-muted-foreground transition-colors duration-fast hover:text-foreground"
        >
          <ArrowLeft
            className="size-3.5 transition-transform duration-fast ease-snap group-hover:-translate-x-0.5"
            strokeWidth={1.75}
          />
          <span>Back to home</span>
        </Link>

        <div className="mb-12 space-y-4">
          <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            Terms of Service
          </h1>
          <p className="font-mono text-micro text-muted-foreground/80">
            Last updated: October 23, 2026
          </p>
        </div>

        <div className="space-y-10 text-foreground-secondary">
          <section className="space-y-4 leading-relaxed">
            <p>
              These terms govern your use of Transcendence Forms. By creating an account or using
              the service, you agree to them. If you do not agree, do not use the service.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              1. About the service
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                Transcendence Forms lets you build forms, share them with a link, collect answers,
                and view analytics, working alone or with a team in an workspace.
              </p>
              <p>
                Transcendence Forms was created by team l4afla as a student project at 1337
                (42 Network). It is an educational project, not a commercial product. See section
                11 for what that means for you.
              </p>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              2. Who can use it
            </h2>
            <p className="leading-relaxed">
              You must be at least 16 years old and able to enter into a binding agreement. People
              who only fill in a form do not need an account.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              3. Your account
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                <strong className="font-medium text-foreground">Accuracy:</strong> Give accurate
                information and keep it up to date.
              </li>
              <li>
                <strong className="font-medium text-foreground">Security:</strong> Keep your
                password secret. You are responsible for what happens under your account. Tell us at{" "}
                <a href="mailto:aerrami588@gmail.com" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">aerrami588@gmail.com</a>{" "}
                if you think it has been compromised.
              </li>
              <li>
                <strong className="font-medium text-foreground">Single user:</strong> One person
                per account. Do not share your login.
              </li>
              <li>
                <strong className="font-medium text-foreground">Authentication:</strong> You can
                sign in with email and password or with your Google account. Your use of Google is also
                covered by Google&apos;s own terms.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              4. Workspaces and roles
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                <strong className="font-medium text-foreground">Creation:</strong> Any user can
                create an workspace and becomes its Admin.
              </li>
              <li>
                <strong className="font-medium text-foreground">Permissions:</strong> Admins can
                invite and remove members, change roles, manage workspace settings, and delete
                the workspace. Editors can create and edit forms and view responses.
              </li>
              <li>
                <strong className="font-medium text-foreground">Ownership:</strong> Forms and
                responses belong to the workspace. Admins and Editors of that workspace can
                see them.
              </li>
              <li>
                <strong className="font-medium text-foreground">Admin requirement:</strong> An
                workspace must always have at least one Admin. The last Admin of an workspace
                with other members cannot leave or delete their account until another Admin exists.
              </li>
              <li>
                <strong className="font-medium text-foreground">Data deletion:</strong> Deleting
                an workspace permanently deletes its forms, responses and files.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              5. Your content
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                "Your content" means the forms, questions, responses and files you or your
                workspace create or collect through the service.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-medium text-foreground">You own it.</strong> We do not
                  claim ownership of your content.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Our permission to run the service.</strong>{" "}
                  You give us the right to store, process and display your content only as needed
                  to operate the service for you.
                </li>
                <li>
                  <strong className="font-medium text-foreground">You are responsible for it.</strong>{" "}
                  You promise that you have the right to use it and that it follows the law and
                  these terms.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              6. If you create forms: your responsibilities
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                You decide what your forms ask and what you do with the answers. That makes you
                responsible for:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-medium text-foreground">Valid purpose:</strong> Having a
                  valid reason to collect the data, and telling respondents who you are and how
                  their answers will be used.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Respondent rights:</strong>{" "}
                  Answering respondents who ask to see, correct or delete their answers.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Sensitive data:</strong> Not
                  collecting highly sensitive data, including passwords, payment card numbers,
                  government ID numbers, or other data the law treats as especially sensitive
                  (for example health or biometric data), unless you have a legal basis and the
                  proper safeguards, which this service is not designed to provide.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Data retention:</strong> Deleting
                  responses you no longer need.
                </li>
              </ul>
              <p>
                For response data, we act as your service provider and process it on your behalf,
                as described in our{" "}
                <Link href="/privacy" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">Privacy Policy</Link>.
              </p>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              7. Acceptable use
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>You agree not to:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-medium text-foreground">Illegal content:</strong> Break
                  the law or use the service to collect, store or share illegal content.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Deception:</strong> Use forms
                  to deceive people, including phishing, scams, or impersonating others.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Unconsented data:</strong>{" "}
                  Collect data about people without telling them or without a valid reason.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Malware:</strong> Upload malware
                  or anything meant to harm other systems or users.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Harassment:</strong> Harass,
                  threaten or abuse anyone, including other users and respondents.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Security testing:</strong> Probe,
                  scan or test the service for vulnerabilities, or access data that is not yours.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Abuse:</strong> Overload the
                  service, bypass rate limits or spam protections, or send automated spam through
                  public forms.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Automation:</strong> Create
                  accounts or submit responses automatically in a way that harms the service.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              8. Files
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                <strong className="font-medium text-foreground">Rights:</strong> Upload only files
                you have the right to share.
              </li>
              <li>
                <strong className="font-medium text-foreground">Limits:</strong> Uploads are
                limited by type and size (up to 5 MB per file). We may reject or remove files that
                break these terms.
              </li>
              <li>
                <strong className="font-medium text-foreground">Privacy:</strong> Files are stored
                privately and are visible only to people who are allowed to see the response they
                belong to.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              9. Service availability and limits
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                <strong className="font-medium text-foreground">Availability:</strong> We try to
                keep the service running, but we do not promise it will always be available or
                error-free. The status page shows the current state of the service.
              </li>
              <li>
                <strong className="font-medium text-foreground">Limits:</strong> We apply limits
                (for example rate limits and file limits) to protect the service. They may change.
              </li>
              <li>
                <strong className="font-medium text-foreground">Changes:</strong> We may change,
                pause or discontinue features, or the whole service, at any time. If we shut it
                down, we will try to give notice so you can export your data.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              10. Privacy
            </h2>
            <p className="leading-relaxed">
              Our{" "}
              <Link href="/privacy" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
                Privacy Policy
              </Link>{" "}
              explains how we handle personal data and is part of these terms.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              11. This is a student project
            </h2>
            <div className="space-y-4 leading-relaxed">
              <p>
                Transcendence Forms is provided as part of a learning project. This means:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-medium text-foreground">Not for critical use:</strong>{" "}
                  Do not use it for anything critical. Keep your own copy of any data you cannot
                  afford to lose, using the export features.
                </li>
                <li>
                  <strong className="font-medium text-foreground">Volatility:</strong> The service
                  or its data may be reset, moved or removed.
                </li>
                <li>
                  <strong className="font-medium text-foreground">No guarantees:</strong> We have
                  no paid support and no service guarantees.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              12. Our software and branding
            </h2>
            <p className="leading-relaxed">
              The Transcendence Forms software, name and design belong to team l4afla, except for
              open source components, which follow their own licenses. You may not copy or resell
              the service as a whole. If you send us feedback, we may use it to improve the service
              without owing you anything.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              13. Suspension and termination
            </h2>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed">
              <li>
                <strong className="font-medium text-foreground">Leaving:</strong> You can stop
                using the service and delete your account at any time in Settings &gt; Privacy.
              </li>
              <li>
                <strong className="font-medium text-foreground">Suspension:</strong> We may
                suspend or remove accounts, forms or content that break these terms or put the
                service or other people at risk. When we reasonably can, we will tell you why.
              </li>
              <li>
                <strong className="font-medium text-foreground">Data deletion:</strong> When an
                account is deleted, section 9 of the Privacy Policy explains what happens to your
                data.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              14. Disclaimers
            </h2>
            <p className="leading-relaxed">
              The service is provided "as is" and "as available". To the extent the law allows, we
              do not give any warranties, including about availability, accuracy, security, or
              fitness for a particular purpose.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              15. Limitation of liability
            </h2>
            <p className="leading-relaxed">
              To the extent the law allows, we are not liable for indirect or consequential losses,
              lost data, or lost profits arising from your use of the service. Nothing in these
              terms limits liability that cannot be limited by law.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              16. Changes to these terms
            </h2>
            <p className="leading-relaxed">
              If we change these terms in an important way, we will update the date at the top and
              notify signed-in users in the app. Using the service after a change means you accept
              the new terms.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              17. Governing law
            </h2>
            <p className="leading-relaxed">
              These terms are governed by the laws of Morocco. Disputes will be handled by the
              competent courts of Khouribga, unless the law gives you the right to bring a claim
              elsewhere.
            </p>
          </section>

          <section>
            <h2 className="mb-4 text-base font-medium text-foreground">
              18. Contact
            </h2>
            <p className="leading-relaxed">
              Questions about these terms:{" "}
              <a href="mailto:aerrami588@gmail.com" className="text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground">
                aerrami588@gmail.com
              </a>.
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}
