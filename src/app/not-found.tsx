import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="text-base-content/70">
        The page you are looking for does not exist.
      </p>
      <Link href="/" className="btn btn-primary">
        Go home
      </Link>
    </main>
  );
}
