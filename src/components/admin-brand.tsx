import Image from "next/image";

export function AdminBrand({ light = false }: { light?: boolean }) {
  return (
    <span className={`admin-wordmark ${light ? "admin-wordmark-light" : ""}`}>
      <Image
        src="/brand/jaguar-logo-transparente.png"
        width={1254}
        height={1254}
        alt="Jaguar Society Studio"
        unoptimized
      />
    </span>
  );
}
