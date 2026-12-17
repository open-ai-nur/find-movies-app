import { useLanguage, type Language } from "../contexts/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const link = (code: Language) => (
    <a
      lang={code}
      href={window.location.href}
      aria-current={language === code ? "true" : undefined}
      className={language === code ? "text-white" : "text-gray-100"}
      onClick={(event) => {
        event.preventDefault();
        setLanguage(code);
      }}
    >
      {code}
    </a>
  );

  return (
    <span className="whitespace-nowrap text-gray-100" role="group" aria-label={t.language}>
      {link("ru")} / {link("en")}
    </span>
  );
}
