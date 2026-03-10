import { useState, useMemo } from "react";
import { useSessions } from "../hooks/useSessions";
import { useUserMartialArts } from "../hooks/useMartialArts";
import { SessionForm } from "../components/sessions/SessionForm";
import { BulkSessionForm } from "../components/sessions/BulkSessionForm";
import { SessionCard } from "../components/sessions/SessionCard";

interface Filters {
  artId: string;
  dateFrom: string;
  dateTo: string;
  minDuration: string;
  maxDuration: string;
  subSkillId: string;
}

const EMPTY_FILTERS: Filters = {
  artId: "",
  dateFrom: "",
  dateTo: "",
  minDuration: "",
  maxDuration: "",
  subSkillId: "",
};

export function SessionsPage() {
  const { data: sessions, isLoading } = useSessions();
  const { data: userArts } = useUserMartialArts();
  const [showForm, setShowForm] = useState<"single" | "bulk" | null>(null);
  const [bulkSuccess, setBulkSuccess] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  function set(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
  }

  const activeCount = Object.values(filters).filter(Boolean).length;

  // All unique subSkills across all sessions (for technique filter)
  const allSubSkills = useMemo(() => {
    const map = new Map<string, { id: string; name: string; skillName: string }>();
    for (const s of sessions ?? []) {
      for (const p of s.practicedSubSkills ?? []) {
        if (!map.has(p.subSkillId)) {
          map.set(p.subSkillId, {
            id: p.subSkillId,
            name: p.subSkill.name,
            skillName: p.subSkill.skill.name,
          });
        }
      }
    }
    return [...map.values()].sort((a, b) => a.skillName.localeCompare(b.skillName));
  }, [sessions]);

  const filtered = useMemo(() => {
    let result = sessions ?? [];

    if (filters.artId) {
      result = result.filter((s) => s.userMartialArt.martialArtId === filters.artId);
    }
    if (filters.dateFrom) {
      result = result.filter((s) => s.date.slice(0, 10) >= filters.dateFrom);
    }
    if (filters.dateTo) {
      result = result.filter((s) => s.date.slice(0, 10) <= filters.dateTo);
    }
    if (filters.minDuration) {
      result = result.filter((s) => s.durationMin >= Number(filters.minDuration));
    }
    if (filters.maxDuration) {
      result = result.filter((s) => s.durationMin <= Number(filters.maxDuration));
    }
    if (filters.subSkillId) {
      result = result.filter((s) =>
        s.practicedSubSkills?.some((p) => p.subSkillId === filters.subSkillId)
      );
    }

    return [...result].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [sessions, filters]);

  const inputClass =
    "w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm focus:outline-none focus:border-orange-500";
  const labelClass = "block text-xs text-neutral-400 mb-1";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Sesiones</h1>
          <p className="text-neutral-500 text-sm mt-1">Historial de entrenamiento</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={() => setShowForm(showForm === "bulk" ? null : "bulk")}
            className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
              showForm === "bulk"
                ? "border-orange-500 text-orange-400 bg-orange-500/10"
                : "border-neutral-700 text-neutral-400 hover:border-neutral-500"
            }`}
          >
            Carga masiva
          </button>
          <button
            onClick={() => setShowForm(showForm === "single" ? null : "single")}
            className="px-3 py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-medium transition-colors"
          >
            {showForm === "single" ? "Cancelar" : "+ Nueva sesión"}
          </button>
        </div>
      </div>

      {/* Bulk success banner */}
      {bulkSuccess !== null && (
        <div className="bg-green-900/30 border border-green-700/50 rounded-xl px-4 py-3 flex items-center justify-between">
          <p className="text-sm text-green-400">
            ✓ Se registraron <span className="font-bold">{bulkSuccess}</span> sesiones correctamente.
          </p>
          <button onClick={() => setBulkSuccess(null)} className="text-green-600 hover:text-green-400 text-xs">
            Cerrar
          </button>
        </div>
      )}

      {/* Forms */}
      {showForm === "single" && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
          <h2 className="text-base font-semibold text-neutral-100 mb-4">Registrar sesión</h2>
          <SessionForm onCreated={() => setShowForm(null)} />
        </div>
      )}

      {showForm === "bulk" && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-neutral-100">Carga masiva</h2>
            <p className="text-xs text-neutral-500 mt-1">
              Registrá múltiples sesiones pasadas de una vez eligiendo el período y los días de entrenamiento.
            </p>
          </div>
          <BulkSessionForm
            onCreated={(count) => {
              setShowForm(null);
              setBulkSuccess(count);
            }}
          />
        </div>
      )}

      {/* Filter toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
            showFilters || activeCount > 0
              ? "border-orange-500 text-orange-400 bg-orange-500/10"
              : "border-neutral-700 text-neutral-400 hover:border-neutral-500"
          }`}
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Filtros
          {activeCount > 0 && (
            <span className="bg-orange-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium">
              {activeCount}
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            Limpiar filtros
          </button>
        )}

        <span className="ml-auto text-xs text-neutral-500">
          {filtered.length} {filtered.length === 1 ? "sesión" : "sesiones"}
        </span>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Arte marcial */}
            <div>
              <label className={labelClass}>Arte marcial</label>
              <select
                value={filters.artId}
                onChange={(e) => set("artId", e.target.value)}
                className={inputClass}
              >
                <option value="">Todas</option>
                {userArts?.map((ua) => (
                  <option key={ua.martialArtId} value={ua.martialArtId}>
                    {ua.martialArt.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Técnica */}
            <div>
              <label className={labelClass}>Técnica practicada</label>
              <select
                value={filters.subSkillId}
                onChange={(e) => set("subSkillId", e.target.value)}
                className={inputClass}
              >
                <option value="">Todas</option>
                {allSubSkills.map((ss) => (
                  <option key={ss.id} value={ss.id}>
                    {ss.skillName} · {ss.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Duración */}
            <div>
              <label className={labelClass}>Duración (min)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  placeholder="Mín"
                  value={filters.minDuration}
                  onChange={(e) => set("minDuration", e.target.value)}
                  className={inputClass}
                />
                <span className="text-neutral-600 flex-shrink-0">—</span>
                <input
                  type="number"
                  min={1}
                  placeholder="Máx"
                  value={filters.maxDuration}
                  onChange={(e) => set("maxDuration", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Fecha desde */}
            <div>
              <label className={labelClass}>Fecha desde</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => set("dateFrom", e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Fecha hasta */}
            <div>
              <label className={labelClass}>Fecha hasta</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => set("dateTo", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sessions list */}
      {isLoading ? (
        <p className="text-neutral-500 text-sm">Cargando sesiones...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-neutral-900 border border-dashed border-neutral-700 rounded-xl p-8 text-center">
          <p className="text-neutral-400 text-sm">
            {activeCount > 0 ? "No hay sesiones con esos filtros." : "No hay sesiones registradas."}
          </p>
          {activeCount > 0 && (
            <button
              onClick={clearFilters}
              className="mt-3 text-sm text-orange-400 hover:text-orange-300 transition-colors"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      )}
    </div>
  );
}
