import { Link } from "wouter";
import { Logo } from "@/components/stage";
import { useLanguage } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="float-y mx-auto w-fit opacity-80"><Logo size={96} /></div>
      <div className="num gold-text mt-6 font-display text-7xl font-black">404</div>
       <h1 className="mt-2 font-display text-2xl font-black">{t("ضللت الطريق خلف الكواليس")}</h1>
       <p className="mt-2 text-muted-foreground">{t("هذه الصفحة غير موجودة. المسرح الرئيسي ينتظرك.")}</p>
       <Link href="/tahaddi" className="btn-gold mt-8 inline-flex rounded-2xl px-7 py-3.5 font-display font-black" data-testid="link-home-404">{t("العودة إلى الساحة")}</Link>
    </div>
  );
}
