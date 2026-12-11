import { useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import AccionesFlotantes from "./components/AccionesFlotantes";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Detalle from "./pages/Detalle";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import Sucursales from "./pages/Sucursales";
import NoEncontrada from "./pages/NoEncontrada";

/** Al cambiar de ruta vuelve arriba; si hay #ancla, baja hasta esa sección. */
function ControlScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function Layout() {
  return (
    <>
      <a href="#contenido" className="saltar-contenido">
        Saltar al contenido
      </a>
      <ControlScroll />
      <Navbar />
      {/* tabIndex -1: recibe el foco desde "Saltar al contenido" y "Volver arriba". */}
      <main id="contenido" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <AccionesFlotantes />
    </>
  );
}

export default function App() {
  return (
    <>
      {/* Va aparte del router: la página carga por detrás sin esperarlo. */}
      <Loader />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="vehiculo/:id" element={<Detalle />} />
            <Route path="nosotros" element={<Nosotros />} />
            <Route path="sucursales" element={<Sucursales />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}
