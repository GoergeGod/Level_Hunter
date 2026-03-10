import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { register as registerApi } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";

const schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormData = z.infer<typeof schema>;

export function RegisterPage() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      const res = await registerApi(data);
      authLogin(res.token, res.user);
      navigate("/dashboard");
    } catch {
      setServerError("No se pudo crear la cuenta. El email puede estar en uso.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-orange-500 mb-2 text-center">Level Hunter</h1>
        <p className="text-neutral-400 text-center mb-8 text-sm">Tu progreso en artes marciales</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-neutral-100 mb-2">Crear cuenta</h2>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Nombre</label>
            <input
              {...register("name")}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500"
              placeholder="Tu nombre"
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>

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
              placeholder="Mínimo 6 caracteres"
            />
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
          </div>

          {serverError && <p className="text-sm text-red-400 bg-red-950 rounded px-3 py-2">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
          >
            {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-500 mt-4">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-orange-400 hover:text-orange-300">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
