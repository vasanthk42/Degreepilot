import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <Image
        src="/logo.svg"
        alt="DegreePilot logo"
        width={44}
        height={44}
      />
      <span className="text-2xl font-bold tracking-tight">
        degreepilot.
      </span>
    </Link>
  );
}
