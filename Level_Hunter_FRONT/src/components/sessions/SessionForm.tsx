import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useCreateSession } from "../../hooks/useSessions";
import { useUserMartialArts } from "../../hooks/useMartialArts";
import { getSkills } from "../../api/skills";

const schema = z.object({
  martialArtId: z.string().min(1, "Selecciona un arte marcial"),
  durationMin: z.number().min(1, "Mínimo 1 minuto"),
  date: z.string().min(1, "Selecciona una fecha"),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onCreated?: () => void;
}

export function SessionForm({ onCreated }: Props) {
  const { data: userArts } = useUserMartialArts();
  const createMut = useCreateSession();
  const [selectedSubSkills, setSelectedSubSkills] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { date: new Date().toISOString().slice(0, 10) },
  });

  const selectedArtId = watch("martialArtId");

  const { data: skills } = useQuery({
    queryKey: ["skills-with-subskills", selectedArtId],
    queryFn: () => getSkills(selectedArtId),
    enabled: !!selectedArtId,
  });

  const skillsWithSubSkills = skills?.filter((s) => s.subSkills && s.subSkills.length > 0) ?? [];

  function toggleSubSkill(id: string) {
    setSelectedSubSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function toggleAllInSkill(skillId: string, subSkillIds: string[]) {
    const allSelected = subSkillIds.every((id) => selectedSubSkills.includes(id));
    if (allSelected) {
      setSelectedSubSkills((prev) => prev.filter((id) => !subSkillIds.includes(id)));
    } else {
      setSelectedSubSkills((prev) => [...prev, ...subSkillIds.filter((id) => !prev.includes(id))]);
    }
  }

  function onSubmit(data: FormData) {
    const isoDate = new Date(data.date + "T12:00:00.000Z").toISOString();
    createMut.mutate(
      { ...data, date: isoDate, notes: data.notes || undefined, subSkillIds: selectedSubSkills },
      {
        onSuccess: () => {
          reset({ date: new Date().toISOString().slice(0, 10) });
          setSelectedSubSkills([]);
          onCreated?.();
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm text-neutral-400 mb-1">Arte marcial</label>
        <select
          {...register("martialArtId")}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
        >
          <option value="">Seleccionar...</option>
          {userArts?.map((ua) => (
            <option key={ua.martialArtId} value={ua.martialArtId}>{ua.martialArt.name}</option>
          ))}
        </select>
        {errors.martialArtId && (
          <p className="text-xs text-red-400 mt-1">{errors.martialArtId.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-neutral-400 mb-1">Duración (min)</label>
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
        <div>
          <label className="block text-sm text-neutral-400 mb-1">Fecha</label>
          <input
            type="date"
            {...register("date")}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
          />
          {errors.date && (
            <p className="text-xs text-red-400 mt-1">{errors.date.message}</p>
          )}
        </div>
      </div>

      {selectedArtId && skillsWithSubSkills.length > 0 && (
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Técnicas practicadas
            {selectedSubSkills.length > 0 && (
              <span className="ml-2 text-orange-400 font-medium">
                {selectedSubSkills.length} seleccionadas
              </span>
            )}
          </label>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {skillsWithSubSkills.map((skill) => {
              const ssIds = skill.subSkills!.map((ss) => ss.id);
              const allSelected = ssIds.every((id) => selectedSubSkills.includes(id));
              return (
                <div key={skill.id} className="bg-neutral-800 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-neutral-200">{skill.name}</p>
                    <button
                      type="button"
                      onClick={() => toggleAllInSkill(skill.id, ssIds)}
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

      <div>
        <label className="block text-sm text-neutral-400 mb-1">Notas (opcional)</label>
        <textarea
          {...register("notes")}
          rows={3}
          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm resize-none"
          placeholder="Trabajé en guardias, sparring ligero..."
        />
      </div>

      <button
        type="submit"
        disabled={createMut.isPending}
        className="w-full py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg font-medium transition-colors"
      >
        {createMut.isPending ? "Guardando..." : "Registrar sesión"}
      </button>

      {createMut.isError && (
        <p className="text-sm text-red-400 text-center">
          Error al guardar. Intenta de nuevo.
        </p>
      )}
    </form>
  );
}
