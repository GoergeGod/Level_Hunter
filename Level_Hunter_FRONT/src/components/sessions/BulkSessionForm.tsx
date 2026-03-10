import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useBulkCreateSessions } from "../../hooks/useSessions";
import { useUserMartialArts } from "../../hooks/useMartialArts";
import { getSkills } from "../../api/skills";

const DAYS = [
  { label: "L", name: "Lunes", value: 1 },
  { label: "M", name: "Martes", value: 2 },
  { label: "X", name: "Miércoles", value: 3 },
  { label: "J", name: "Jueves", value: 4 },
  { label: "V", name: "Viernes", value: 5 },
  { label: "S", name: "Sábado", value: 6 },
  { label: "D", name: "Domingo", value: 0 },
];

const schema = z.object({
  martialArtId: z.string().min(1, "Selecciona un arte marcial"),
  dateFrom: z.string().min(1, "Requerido"),
  dateTo: z.string().min(1, "Requerido"),
  durationMin: z.number().min(1, "Mínimo 1 minuto"),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onCreated?: (count: number) => void;
}

function countSessionsInRange(dateFrom: string, dateTo: string, daysOfWeek: number[]): number {
  if (!dateFrom || !dateTo || daysOfWeek.length === 0) return 0;
  if (dateFrom > dateTo) return 0;
  let count = 0;
  const cur = new Date(dateFrom + "T12:00:00Z");
  const end = new Date(dateTo + "T12:00:00Z");
  while (cur <= end) {
    if (daysOfWeek.includes(cur.getUTCDay())) count++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return count;
}

export function BulkSessionForm({ onCreated }: Props) {
  const { data: userArts } = useUserMartialArts();
  const bulkMut = useBulkCreateSessions();
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]); // Mon/Wed/Fri default
  const [selectedSubSkills, setSelectedSubSkills] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { durationMin: 60 },
  });

  const selectedArtId = watch("martialArtId");
  const dateFrom = watch("dateFrom");
  const dateTo = watch("dateTo");
  const durationMin = watch("durationMin");

  const { data: skills } = useQuery({
    queryKey: ["skills-with-subskills", selectedArtId],
    queryFn: () => getSkills(selectedArtId),
    enabled: !!selectedArtId,
  });

  const skillsWithSubSkills = skills?.filter((s) => s.subSkills && s.subSkills.length > 0) ?? [];

  const previewCount = useMemo(
    () => countSessionsInRange(dateFrom, dateTo, selectedDays),
    [dateFrom, dateTo, selectedDays]
  );

  const totalMinutes = previewCount * (durationMin || 0);

  function toggleDay(value: number) {
    setSelectedDays((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]
    );
  }

  function toggleSubSkill(id: string) {
    setSelectedSubSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function toggleAllInSkill(subSkillIds: string[]) {
    const allSelected = subSkillIds.every((id) => selectedSubSkills.includes(id));
    if (allSelected) {
      setSelectedSubSkills((prev) => prev.filter((id) => !subSkillIds.includes(id)));
    } else {
      setSelectedSubSkills((prev) => [...prev, ...subSkillIds.filter((id) => !prev.includes(id))]);
    }
  }

  function onSubmit(data: FormData) {
    if (selectedDays.length === 0) return;
    bulkMut.mutate(
      {
        martialArtId: data.martialArtId,
        dateFrom: data.dateFrom,
        dateTo: data.dateTo,
        daysOfWeek: selectedDays,
        durationMin: data.durationMin,
        notes: data.notes || undefined,
        subSkillIds: selectedSubSkills,
      },
      {
        onSuccess: (res) => {
          reset();
          setSelectedDays([1, 3, 5]);
          setSelectedSubSkills([]);
          onCreated?.(res.count);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Arte marcial */}
      <div>
        <label className="block text-sm text-neutral-400 mb-1">Arte marcial</label>
        <select
          {...register("martialArtId")}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
        >
          <option value="">Seleccionar...</option>
          {userArts?.map((ua) => (
            <option key={ua.martialArtId} value={ua.martialArtId}>
              {ua.martialArt.name}
            </option>
          ))}
        </select>
        {errors.martialArtId && (
          <p className="text-xs text-red-400 mt-1">{errors.martialArtId.message}</p>
        )}
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-neutral-400 mb-1">Desde</label>
          <input
            type="date"
            {...register("dateFrom")}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
          />
          {errors.dateFrom && (
            <p className="text-xs text-red-400 mt-1">{errors.dateFrom.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm text-neutral-400 mb-1">Hasta</label>
          <input
            type="date"
            {...register("dateTo")}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
          />
          {errors.dateTo && (
            <p className="text-xs text-red-400 mt-1">{errors.dateTo.message}</p>
          )}
        </div>
      </div>

      {/* Days of week */}
      <div>
        <label className="block text-sm text-neutral-400 mb-2">
          Días de entrenamiento
          {selectedDays.length === 0 && (
            <span className="ml-2 text-red-400 text-xs">Selecciona al menos un día</span>
          )}
        </label>
        <div className="flex gap-2">
          {DAYS.map((d) => {
            const active = selectedDays.includes(d.value);
            return (
              <button
                key={d.value}
                type="button"
                title={d.name}
                onClick={() => toggleDay(d.value)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-orange-600 text-white"
                    : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm text-neutral-400 mb-1">Duración por sesión (min)</label>
        <input
          type="number"
          {...register("durationMin", { valueAsNumber: true })}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
          placeholder="60"
        />
        {errors.durationMin && (
          <p className="text-xs text-red-400 mt-1">{errors.durationMin.message}</p>
        )}
      </div>

      {/* Techniques */}
      {selectedArtId && skillsWithSubSkills.length > 0 && (
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Técnicas practicadas
            {selectedSubSkills.length > 0 && (
              <span className="ml-2 text-orange-400">{selectedSubSkills.length} seleccionadas</span>
            )}
          </label>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {skillsWithSubSkills.map((skill) => {
              const ssIds = skill.subSkills!.map((ss) => ss.id);
              const allSelected = ssIds.every((id) => selectedSubSkills.includes(id));
              return (
                <div key={skill.id} className="bg-neutral-800 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-neutral-200">{skill.name}</p>
                    <button
                      type="button"
                      onClick={() => toggleAllInSkill(ssIds)}
                      className="text-xs text-neutral-500 hover:text-orange-400 transition-colors"
                    >
                      {allSelected ? "Desmarcar todo" : "Marcar todo"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skill.subSkills!.map((ss) => {
                      const isSelected = selectedSubSkills.includes(ss.id);
                      return (
                        <button
                          key={ss.id}
                          type="button"
                          onClick={() => toggleSubSkill(ss.id)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                            isSelected
                              ? "bg-orange-600 border-orange-600 text-white"
                              : "border-neutral-600 text-neutral-400 hover:border-neutral-500"
                          }`}
                        >
                          {ss.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm text-neutral-400 mb-1">Notas (opcional)</label>
        <textarea
          {...register("notes")}
          rows={2}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm resize-none"
          placeholder="Período de entrenamiento intensivo, clases regulares..."
        />
      </div>

      {/* Preview */}
      {previewCount > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-orange-300 font-medium">
            Se crearán{" "}
            <span className="text-orange-400 font-bold">{previewCount}</span>{" "}
            {previewCount === 1 ? "sesión" : "sesiones"}
          </p>
          <p className="text-xs text-neutral-400 mt-0.5">
            {totalMinutes.toLocaleString()} minutos totales ·{" "}
            {selectedDays.length} {selectedDays.length === 1 ? "día" : "días"} por semana
          </p>
        </div>
      )}

      {dateFrom && dateTo && dateFrom > dateTo && (
        <p className="text-xs text-red-400">"Desde" debe ser anterior a "Hasta".</p>
      )}

      <button
        type="submit"
        disabled={
          bulkMut.isPending ||
          selectedDays.length === 0 ||
          previewCount === 0
        }
        className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
      >
        {bulkMut.isPending
          ? `Creando ${previewCount} sesiones...`
          : `Registrar ${previewCount > 0 ? previewCount : ""} sesiones`}
      </button>

      {bulkMut.isError && (
        <p className="text-sm text-red-400 text-center">Error al guardar. Intenta de nuevo.</p>
      )}
    </form>
  );
}
