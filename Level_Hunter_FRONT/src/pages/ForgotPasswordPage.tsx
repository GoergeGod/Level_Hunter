import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/auth";
import { useState } from "react";

const schema = z.object({
  email: z.string().email("Email inválido"),
});

type FormData = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await forgotPassword(data.email);
      setSent(true);
    } catch {
      setServerError("Ocurrió un error. Intentá de nuevo.");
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
          <h2 className="text-lg font-semibold text-neutral-100 mb-2">Recuperar contraseña</h2>

          {sent ? (
            <p className="text-sm text-green-400 bg-green-950 rounded px-3 py-2">
              Revisá tu email, te enviamos un enlace para restablecer tu contraseña.
            </p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <p className="text-sm text-neutral-400">
                Ingresá tu email y te enviaremos un enlace para crear una nueva contraseña.
              </p>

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

              {serverError && <p className="text-sm text-red-400 bg-red-950 rounded px-3 py-2">{serverError}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
              >
                {isSubmitting ? "Enviando..." : "Enviar enlace"}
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
