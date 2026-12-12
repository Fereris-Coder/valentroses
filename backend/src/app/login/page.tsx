"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ErrorApi, guardarSesion, type Usuario } from "@/lib/cliente";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const r = await api<{ token: string; usuario: Usuario }>("/auth/login", null, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      guardarSesion(r.token, r.usuario);
      router.replace("/panel");
    } catch (err) {
      const s = err instanceof ErrorApi ? err.status : 0;
      setError(s === 401 ? "Correo o clave incorrectos" : s === 429 ? "Demasiados intentos; espera 15 minutos" : "No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <div className="barra"><strong>ValentRoses</strong><span>Monitoreo fitosanitario</span></div>
      <form className="login panel" onSubmit={entrar}>
        <h2>Iniciar sesión</h2>
        <label htmlFor="email">Correo</label>
        <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="password">Clave</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <p><button type="submit" disabled={cargando}>{cargando ? "Entrando…" : "Entrar"}</button></p>
        <p style={{ fontSize: 13, color: "var(--gris)" }}>
          Roles: monitoreador (registra inspecciones), supervisor (ve y registra), gerencia (solo lectura) y administrador (todo, incluidos los usuarios).
        </p>
      </form>
    </>
  );
}
