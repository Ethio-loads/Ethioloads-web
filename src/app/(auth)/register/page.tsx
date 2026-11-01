import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-base-200 p-4">
      <div className="card w-full max-w-lg bg-base-100 p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Join Ethio Load</h1>
        <p className="mt-3 text-sm text-base-content/70">
          To keep the marketplace safe, shipper, carrier, and broker accounts are
          created by an Ethio Load admin after a short verification call. You
          will receive your login number and a temporary password by SMS.
        </p>
        <p className="mt-3 text-sm text-base-content/70">
          Already have your temporary password? Log in and set a new one.
        </p>
        <div className="mt-6 flex gap-2">
          <Link href="/" className="btn btn-primary">Log in</Link>
          <a href="tel:+251900000000" className="btn btn-ghost">Call our team</a>
        </div>
      </div>
    </main>
  );
}