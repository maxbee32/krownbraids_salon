// components/ui/Logo.tsx
import Link from "next/link";
import Image from "next/image";

export function Logo({
  href = "/dashboard", // or "/" depending on context, but keeping user's default
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-block ${className}`} // inline-block helps with layout
    >
      <Image
        src="/assets/img/Krownbraids Crowned Beauty Logo.png"
        alt="KrownBraids Logo"
        width={180}
        height={60}
        className="object-contain w-auto h-10 md:h-12"
        priority
      />
    </Link>
  );
}