import { useLanguage } from "./contexts/LanguageContext";
import Favorites from "./pages/Favorites";
import Home from "./pages/Home";
import { Activity, useLayoutEffect, useRef } from "react";
import { Routes, Route, Navigate, useMatch } from "react-router-dom";
import NavBar from "./components/NavBar";
import BackToTop from "./components/BackToTop";
import { MovieProvider } from "./contexts/MovieContext";


function PageScroll({ page }: { page: "home" | "favorites" }) {
  const positions = useRef({ home: 0, favorites: 0 });

  useLayoutEffect(() => {
    window.scrollTo(0, positions.current[page]);
    return () => { positions.current[page] = window.scrollY; };
  }, [page]);

  return null;
}

const App = () => {
  const { t } = useLanguage();
  const home = !!useMatch("/Home");

  return (
    <MovieProvider> 
      <NavBar />
      <PageScroll page={home ? "home" : "favorites"} />
      <main className="main-content">
        <Activity mode={home ? "visible" : "hidden"}>
          <Home />
        </Activity>
        {!home && (
          <Routes>
            <Route path="/" element={<Navigate to="/Home" />} />
            <Route path="/favorites" element={<Favorites />} />
          </Routes>
        )}
      </main>
      <footer aria-label={t.credits} className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-6 text-xs text-gray-300">
        <a href="https://www.themoviedb.org/">
          <img src={`${import.meta.env.BASE_URL}tmdb-logo.svg`} alt="The Movie Database" className="w-12" />
        </a>
        <p>{t.notice}</p>
        <p>
          <a className="underline" href="https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg">{t.logo}</a>
          {" · "}
          <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
        </p>
      </footer>
      <BackToTop />
    </MovieProvider>
  );
};

export default App;
