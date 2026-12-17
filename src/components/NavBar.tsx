import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../contexts/LanguageContext";
import { Link } from "react-router-dom";

function NavBar() {
  const { t } = useLanguage();
  return (
    <nav className="navbar text-white fixed top-0 left-0 w-full z-20 backdrop-blur-sm [mask-image:linear-gradient(to_bottom,black_50%,transparent_100%)]">
      <div className="container flex gap-2 text-xs min-[365px]:text-sm xs:text-base px-5 py-12 xs:p-10 max-w-7xl mx-auto justify-between items-center h-16">
        <div className="navbar-brand">
          <Link to="/Home">{t.brand}</Link>
        </div>
        <div className="navbar-links flex items-center gap-3 xs:gap-6">
          <Link to="/favorites" className="nav-link">
            {t.favorites}
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
