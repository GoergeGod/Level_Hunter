import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/auth";
import { useState } from "react";

const schema = z
  .object({
    password: z.string().min(8, "Mínimo 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirmá tu contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await resetPassword(token, data.password);
      setSuccess(true);
    } catch {
      setServerError("El enlace expiró o ya fue usado.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 px-4 anim-fade-in">
      <div className="w-full max-w-sm">
        <div className="anim-slide-up" style={{ animationDelay: "0.05s" }}>
          <h1 className="text-3xl font-bold text-orange-500 mb-2 text-center">Level Hunter</h1>
          <p className="text-neutral-400 text-center mb-8 text-sm">Tu progreso en artes marciales</p>
        </div>

        <div className="anim-slide-up bg-neutral-900 border border-neutral-800 rounded-2xl p-6" style={{ animationDelay: "0.12s" }}>
          <h2 className="text-lg font-semibold text-neutral-100 mb-4">Nueva contraseña</h2>

          {success ? (
            <div className="space-y-4">
              <p className="text-sm text-green-400 bg-green-950 rounded px-3 py-2">
                Contraseña actualizada correctamente.
              </p>
              <Link
                to="/login"
                className="block text-center w-full py-2.5 bg-orange-600 hover:bg-orange-500 rounded-lg font-medium transition-colors"
              >
                Ir al inicio de sesión
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {!token && (
                <p className="text-sm text-red-400 bg-red-950 rounded px-3 py-2">
                  El enlace expiró o ya fue usado.
                </p>
              )}

              <div>
                <label className="block text-sm text-neutral-400 mb-1">Nueva contraseña</label>
                <input
                  type="password"
                  {...register("password")}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500"
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-1">Confirmar contraseña</label>
                <input
                  type="password"
                  {...register("confirmPassword")}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500"
                  placeholder="••••••••"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-400 mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>

              {serverError && <p className="text-sm text-red-400 bg-red-950 rounded px-3 py-2">{serverError}</p>}

              <button
                type="submit"
                disabled={isSubmitting || !token}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
              >
                {isSubmitting ? "Guardando..." : "Guardar contraseña"}
              </button>
            </form>
          )}
        </div>

        <p className="anim-slide-up text-center text-sm text-neutral-500 mt-4" style={{ animationDelay: "0.2s" }}>
          <Link to="/login" className="text-neutral-400 hover:text-orange-300">
            Volver al inicio de sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
