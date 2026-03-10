import { Link } from "react-router-dom";
import { useMartialArts, useStartMartialArt, useUserMartialArts } from "../hooks/useMartialArts";
import { useAuth } from "../hooks/useAuth";

export function MartialArtsPage() {
  const { isAuthenticated } = useAuth();
  const { data: arts, isLoading } = useMartialArts();
  const { data: userArts } = useUserMartialArts();
  const startMut = useStartMartialArt();

  const practicingIds = new Set(userArts?.map((ua) => ua.martialArtId) ?? []);

  if (isLoading) {
    return <p className="text-neutral-500">Cargando artes marciales...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-100">Artes Marciales</h1>
        <p className="text-neutral-500 text-sm mt-1">Explora y empieza a practicar</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {arts?.map((ma) => {
          const isPracticing = practicingIds.has(ma.id);
          return (
            <div
              key={ma.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="font-semibold text-neutral-100">{ma.name}</h2>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                      ma.isPreset
                        ? "bg-neutral-800 text-neutral-400"
                        : "bg-orange-950 text-orange-400"
                    }`}
                  >
                    {ma.isPreset ? "Preset" : "Custom"}
                  </span>
                </div>
                {ma.description && (
                  <p className="text-sm text-neutral-500">{ma.description}</p>
                )}
              </div>

              <div>
                {isPracticing ? (
                  <Link
                    to={`/progress/${ma.id}`}
                    className="block text-center py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm font-medium transition-colors text-neutral-200"
                  >
                    Ver progreso
                  </Link>
                ) : isAuthenticated ? (
                  <button
                    onClick={() => startMut.mutate(ma.id)}
                    disabled={startMut.isPending}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
                  >
                    {startMut.isPending ? "..." : "Empezar a practicar"}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="block text-center py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-medium transition-colors"
                  >
                    Inicia sesión para practicar
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
