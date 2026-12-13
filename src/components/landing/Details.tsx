interface DetailItem {
  title: string;
  description: string;
}

const details: DetailItem[] = [
  {
    title: "Private by default",
    description:
      "Only members of your workspace can view your forms and submissions.",
  },
  {
    title: "Sign in securely",
    description:
      "Use email and password or Google. Passwords are securely hashed, and connections use HTTPS.",
  },
  {
    title: "Stay in control",
    description:
      "Export your information and manage your account from one place.",
  },
  {
    title: "Keep your team informed",
    description:
      "Receive updates for invitations, form activity, and new submissions.",
  },
  {
    title: "Work your way",
    description:
      "Choose the light or dark theme that feels right for your workspace.",
  },
  {
    title: "Know what’s running",
    description:
      "Check our public status page whenever you need an availability update.",
  },
];

export default function Details() {
  return (
    <section className="relative w-full bg-background py-24 md:py-32 lg:py-40">
      <div className="mx-auto flex max-w-content flex-col items-center px-4 md:px-6">
         <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 className="text-3xl font-medium leading-[1.15] tracking-tight text-foreground sm:text-4xl md:text-[44px]">
            Built for the work behind every form
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Practical controls, clear updates, and reliable access, built into
            every form your team shares.
          </p>
        </div>

        <div className="mt-16 grid w-full grid-cols-1 border-y border-border/50 md:mt-24 md:grid-cols-3">
          {details.map((item, index) => {
            const isSecondRow = index >= 3;
            const colIndex = index % 3;
            return (
              <div
                key={item.title}
                className={[
                  "group relative flex flex-col justify-start border-border/50 py-10 md:py-12",
                  index > 0 ? "border-t" : "",
                  isSecondRow ? "md:border-t" : "md:border-t-0",
                  colIndex === 0
                    ? "md:border-l-0 md:pr-10 lg:pr-14"
                    : colIndex === 1
                      ? "md:border-l md:px-10 lg:px-14"
                      : "md:border-l md:pl-10 lg:pl-14",
                ].join(" ")}
              >
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-[34ch] text-dense leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
