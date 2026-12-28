import Link from "next/link";
import { siteName } from "@/lib/config";
import styles from "./BrandLogo.module.scss";

export const BrandLogo = ({ compact = false }: { compact?: boolean }) => (
  <Link
    href="/"
    className={[styles.brand, compact ? styles["brand--compact"] : ""]
      .filter(Boolean)
      .join(" ")}
    aria-label={`${siteName} — início`}
  >
    <img
      src="/brand/eros-receitaria.svg"
      alt={siteName}
      width={276}
      height={64}
    />
  </Link>
);
