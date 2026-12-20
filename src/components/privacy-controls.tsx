"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  openPrivacy,
  savePrivacy,
  usePrivacy,
} from "@/lib/privacy-preferences";
import { useAnimatedDialog } from "./use-animated-dialog";
import { ConsentAnalytics } from "./consent-analytics";
export function PrivacyButton() {
  return (
    <button type="button" onClick={openPrivacy}>
      Preferencias de privacidad
    </button>
  );
}
export function PrivacyControls() {
  const prefs = usePrivacy();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const notice = useRef<HTMLElement>(null);
  const { dialog, close, onAnimationEnd } = useAnimatedDialog(open, () =>
    setOpen(false),
  );
  const enabled = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID || "");
  const publicPage = !path.startsWith("/admin");
  const showNotice = publicPage && prefs.ready && !prefs.chosen;
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("jaguar:privacy-open", show);
    return () => window.removeEventListener("jaguar:privacy-open", show);
  }, []);
  useEffect(() => {
    const element = notice.current;
    const update = () =>
      document.documentElement.style.setProperty(
        "--privacy-notice-height",
        element ? `${element.getBoundingClientRect().height + 24}px` : "0px",
      );
    update();
    const observer = new ResizeObserver(update);
    if (element) observer.observe(element);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--privacy-notice-height");
    };
  }, [showNotice]);
  function choose(maps: boolean, analytics: boolean) {
    savePrivacy({ maps, analytics: enabled && analytics });
    close();
  }
  return (
    <>
      <ConsentAnalytics allowed={publicPage && prefs.analytics} />
      {showNotice && (
        <aside
          className="privacy-notice"
          aria-label="Privacidad y servicios externos"
          ref={notice}
        >
          <p>
            Usamos un mapa de Google que se carga automáticamente en Contacto.
            Google recibe datos técnicos al cargarlo.
            {enabled
              ? " La analítica solo se activa si la autorizas."
              : " No tenemos analítica activa."}{" "}
            <a href="/cookies">Más información</a>
          </p>
          <div>
            <button onClick={() => choose(false, false)}>
              Solo esenciales
            </button>
            <button onClick={() => setOpen(true)}>Configurar</button>
            <button onClick={() => choose(true, false)}>Mantener mapa</button>
          </div>
        </aside>
      )}
      <dialog
        ref={dialog}
        className="privacy-dialog animated-dialog"
        aria-labelledby="privacy-title"
        onAnimationEnd={onAnimationEnd}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <button
          className="privacy-close"
          onClick={close}
          aria-label="Cerrar preferencias"
        >
          ×
        </button>
        <h2 id="privacy-title">Tu privacidad</h2>
        <p>
          Las funciones esenciales no se pueden desactivar: seguridad, sesión
          del equipo y el recuerdo de esta elección durante 180 días.
        </p>
        <label>
          <input
            type="checkbox"
            checked={prefs.maps}
            onChange={(e) =>
              savePrivacy({
                maps: e.target.checked,
                analytics: prefs.analytics,
              })
            }
          />
          Mapa de Google
        </label>
        <p>
          Se carga automáticamente por defecto. Puedes desactivarlo para futuras
          visitas. Esto no elimina datos que Google ya haya recibido.
        </p>
        {enabled && (
          <>
            <label>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) =>
                  savePrivacy({ maps: prefs.maps, analytics: e.target.checked })
                }
              />
              Medición de visitas con Google Analytics
            </label>
            <p>
              Opcional. No enviamos datos de formularios ni medimos el panel
              administrativo. Al desactivarla se detienen nuevos envíos.
            </p>
          </>
        )}
        <a href="/cookies">Consultar cookies y servicios externos</a>
        <div className="privacy-dialog-actions">
          <button onClick={() => choose(false, false)}>Solo esenciales</button>
          <button onClick={() => choose(prefs.maps, prefs.analytics)}>
            Guardar preferencias
          </button>
        </div>
      </dialog>
    </>
  );
}
