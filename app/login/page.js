import Link from "next/link";
import { signIn } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Flash, Field, inputCls } from "@/components/bits";

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Log in as a patient, clinic or admin.</p>
        <div className="mt-6"><Flash sp={sp} /></div>
        <form action={signIn} className="space-y-4">
          <input type="hidden" name="next" value={sp?.next || ""} />
          <Field label="Email"><input name="email" type="email" required className={inputCls} /></Field>
          <Field label="Password"><input name="password" type="password" required className={inputCls} /></Field>
          <Button type="submit" className="h-10 w-full">Log in</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here? <Link href="/signup" className="text-primary hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
