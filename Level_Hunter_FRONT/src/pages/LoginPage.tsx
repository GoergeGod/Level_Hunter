import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [exiting, setExiting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      const res = await login(data);
      authLogin(res.token, res.user);
      setExiting(true);
      setTimeout(() => navigate("/dashboard"), 250);
    } catch {
      setServerError("Email o contraseña incorrectos.");
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center bg-neutral-950 px-4 ${exiting ? "anim-fade-out" : "anim-fade-in"}`}>
      <div className="w-full max-w-sm">
        <div className="anim-slide-up" style={{ animationDelay: "0.05s" }}>
          <h1 className="text-3xl font-bold text-orange-500 mb-2 text-center">Level Hunter</h1>
          <p className="text-neutral-400 text-center mb-8 text-sm">Tu progreso en artes marciales</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="anim-slide-up space-y-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-6" style={{ animationDelay: "0.12s" }}>
          <h2 className="text-lg font-semibold text-neutral-100 mb-2">Iniciar sesión</h2>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Email</label>
            <input
              type="email"
              {...register("email")}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500"
              placeholder="tu@email.com"
            />
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Contraseña</label>
            <input
              type="password"
              {...register("password")}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500"
              placeholder="••••••••"
            />
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
          </div>

          {serverError && <p className="text-sm text-red-400 bg-red-950 rounded px-3 py-2">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
          >
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="anim-slide-up text-center text-sm text-neutral-500 mt-4" style={{ animationDelay: "0.2s" }}>
          ¿Sin cuenta?{" "}
          <Link to="/register" className="text-orange-400 hover:text-orange-300">
            Regístrate
          </Link>
        </p>

        <p className="anim-slide-up text-center text-sm text-neutral-500 mt-2" style={{ animationDelay: "0.26s" }}>
          <Link to="/forgot-password" className="text-neutral-400 hover:text-orange-300">
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
      </div>
    </div>
  );
}
