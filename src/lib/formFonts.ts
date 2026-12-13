import { Geist_Mono, Inter, Lora, Manrope } from "next/font/google";
import { cn } from "cn";
import { isDarkBackground, styleVars, type FormStyle } from "./formStyle";

// The fonts a form can use on its public page.
const manrope = Manrope({ subsets: ["latin"], display: "swap" });
const inter = Inter({ subsets: ["latin"], display: "swap" });
const lora = Lora({ subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], display: "swap" });

/** Class that sets the form's font on its wrapper. */
export const fontClass = (font: FormStyle["font"]) =>
  ({
    manrope: manrope.className,
    inter: inter.className,
    serif: lora.className,
    mono: mono.className,
  })[font];

/**
 * Class and inline style for the element around a styled form: font,
 * colours, corners, and the app's dark theme on dark backgrounds.
 */
export const formLook = (style: FormStyle) => ({
  className: cn(
    fontClass(style.font),
    isDarkBackground(style.background) && "dark text-foreground",
  ),
  style: styleVars(style),
});
