import Link from "next/link";

import { TutorialStep } from "@/components/tutorial/tutorial-step";

export function SignUpUserSteps() {
  return (
    <ol className="flex flex-col gap-6">
      <TutorialStep title="Sign up your first user">
        <p>
          Head over to the{" "}
          <Link href="/auth/sign-up" className="font-bold text-[var(--foreground)] hover:underline">
            sign up
          </Link>{" "}
          page and create your first user. When the flow succeeds, the app will send you to
          the protected example page.
        </p>
      </TutorialStep>
    </ol>
  );
}
