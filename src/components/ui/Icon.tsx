import { ArrowDownIcon } from "@phosphor-icons/react/dist/ssr/ArrowDown";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/ssr/ArrowUp";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { BookOpenIcon } from "@phosphor-icons/react/dist/ssr/BookOpen";
import { ChartBarIcon } from "@phosphor-icons/react/dist/ssr/ChartBar";
import { ClockIcon } from "@phosphor-icons/react/dist/ssr/Clock";
import { KeyReturnIcon } from "@phosphor-icons/react/dist/ssr/KeyReturn";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { SquaresFourIcon } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { XIcon } from "@phosphor-icons/react/dist/ssr/X";
import { ForkKnifeIcon } from "@phosphor-icons/react/dist/ssr/ForkKnife";
import { WineIcon } from "@phosphor-icons/react/dist/ssr/Wine";
import { CakeIcon } from "@phosphor-icons/react/dist/ssr/Cake";
import { HamburgerIcon } from "@phosphor-icons/react/dist/ssr/Hamburger";
import { CookingPotIcon } from "@phosphor-icons/react/dist/ssr/CookingPot";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CopyIcon } from "@phosphor-icons/react/dist/ssr/Copy";
import { EraserIcon } from "@phosphor-icons/react/dist/ssr/Eraser";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr/Check";
import type { IconWeight } from "@phosphor-icons/react";
import styles from "./Icon.module.scss";

const icons = {
  search: MagnifyingGlassIcon,
  arrowUpRight: ArrowUpRightIcon,
  arrowRight: ArrowRightIcon,
  arrowLeft: ArrowLeftIcon,
  arrowDown: ArrowDownIcon,
  arrowUp: ArrowUpIcon,
  close: XIcon,
  book: BookOpenIcon,
  clock: ClockIcon,
  grid: SquaresFourIcon,
  difficulty: ChartBarIcon,
  enter: KeyReturnIcon,
  meal: ForkKnifeIcon,
  drinks: WineIcon,
  cake: CakeIcon,
  sandwich: HamburgerIcon,
  preparation: CookingPotIcon,
  caretDown: CaretDownIcon,
  copy: CopyIcon,
  eraser: EraserIcon,
  check: CheckIcon,
} as const;

export type IconName = keyof typeof icons;

export const Icon = ({
  name,
  size = 20,
  weight = "regular",
}: {
  name: IconName;
  size?: number;
  weight?: IconWeight;
}) => {
  const PhosphorIcon = icons[name];
  return (
    <PhosphorIcon
      size={size}
      weight={weight}
      className={styles.icon}
      aria-hidden="true"
      focusable="false"
    />
  );
};
