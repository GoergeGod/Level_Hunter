import { Link } from "react-router-dom";
import { useSessions } from "../hooks/useSessions";
import { useUserMartialArts } from "../hooks/useMartialArts";
import { TrainingCalendar } from "../components/dashboard/TrainingCalendar";
import { useAuth } from "../hooks/useAuth";

export function DashboardPage() {
  const { user } = useAuth();
  const { data: sessions, isLoading: loadingSessions } = useSessions();
  const { data: userArts, isLoading: loadingArts } = useUserMartialArts();

  const totalMinutes = sessions?.reduce((sum, s) => sum + s.durationMin, 0) ?? 0;
  const totalSessions = sessions?.length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-100">
          Bienvenido, <span className="text-orange-400">{user?.name}</span>
        </h1>
        <p className="text-neutral-500 text-sm mt-1">Tu progreso en artes marciales</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Sesiones totales</p>
          <p className="text-3xl font-bold text-orange-400 mt-1">{totalSessions}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Minutos entrenados</p>
          <p className="text-3xl font-bold text-orange-400 mt-1">{totalMinutes}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Artes practicadas</p>
          <p className="text-3xl font-bold text-orange-400 mt-1">{userArts?.length ?? 0}</p>
        </div>
      </div>

      {/* Calendar */}
      {loadingSessions ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-neutral-500 text-sm">
          Cargando calendario...
        </div>
      ) : (
        <TrainingCalendar sessions={sessions ?? []} />
      )}

      {/* Martial arts practiced */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-100">Artes que practicas</h2>
          <Link to="/martial-arts" className="text-sm text-orange-400 hover:text-orange-300">
            Ver todas →
          </Link>
        </div>

        {loadingArts ? (
          <p className="text-neutral-500 text-sm">Cargando...</p>
        ) : userArts?.length === 0 ? (
          <div className="bg-neutral-900 border border-dashed border-neutral-700 rounded-xl p-8 text-center">
            <p className="text-neutral-400 mb-3">Aún no practicas ningún arte marcial.</p>
            <Link
              to="/martial-arts"
              className="inline-block px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-medium transition-colors"
            >
              Explorar artes marciales
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {userArts?.map((ua) => {
              const artSessions = sessions?.filter((s) => s.userMartialArt.martialArtId === ua.martialArtId) ?? [];
              const artMinutes = artSessions.reduce((sum, s) => sum + s.durationMin, 0);
              return (
                <Link
                  key={ua.id}
                  to={`/progress/${ua.martialArtId}`}
                  className="bg-neutral-900 border border-neutral-800 hover:border-orange-600 rounded-xl p-5 transition-colors group"
                >
                  <h3 className="font-semibold text-neutral-100 group-hover:text-orange-400 transition-colors">
                    {ua.martialArt.name}
                  </h3>
                  <div className="mt-2 flex gap-4 text-xs text-neutral-500">
                    <span>{artSessions.length} sesiones</span>
                    <span>{artMinutes} min totales</span>
                  </div>
                  <p className="text-xs text-neutral-600 mt-1">
                    Desde{" "}
                    {new Date(ua.createdAt).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-orange-500 mt-3 font-medium">Ver progreso →</p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
