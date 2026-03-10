import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useUpdateSession, useDeleteSession } from "../../hooks/useSessions";
import { getSkills } from "../../api/skills";
import type { Session } from "../../types/api";

const schema = z.object({
  durationMin: z.number().min(1, "Mínimo 1 minuto"),
  date: z.string().min(1),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  session: Session;
}

export function SessionCard({ session }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedSubSkills, setSelectedSubSkills] = useState<string[]>(
    session.practicedSubSkills?.map((p) => p.subSkillId) ?? []
  );

  const updateMut = useUpdateSession();
  const deleteMut = useDeleteSession();

  const martialArtId = session.userMartialArt.martialArtId;

  const { data: skills } = useQuery({
    queryKey: ["skills-with-subskills", martialArtId],
    queryFn: () => getSkills(martialArtId),
    enabled: editing,
  });

  const skillsWithSubSkills = skills?.filter((s) => s.subSkills && s.subSkills.length > 0) ?? [];

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      durationMin: session.durationMin,
      date: session.date.slice(0, 10),
      notes: session.notes ?? "",
    },
  });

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
    const isoDate = new Date(data.date + "T12:00:00.000Z").toISOString();
    updateMut.mutate(
      {
        id: session.id,
        data: {
          durationMin: data.durationMin,
          date: isoDate,
          notes: data.notes || undefined,
          subSkillIds: selectedSubSkills,
        },
      },
      { onSuccess: () => setEditing(false) }
    );
  }

  function handleDelete() {
    deleteMut.mutate(session.id);
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl px-5 py-4">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-neutral-100">
            {session.userMartialArt.martialArt.name}
          </p>
          {session.notes && !editing && (
            <p className="text-sm text-neutral-500 mt-1">{session.notes}</p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="text-right">
            <p className="text-sm text-neutral-300">{session.durationMin} min</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              {new Date(session.date).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
          {!editing && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 text-neutral-500 hover:text-orange-400 transition-colors rounded"
                title="Editar"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path d="M11.5 2.5l2 2-8 8H3.5v-2l8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {confirmDelete ? (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-neutral-400">¿Eliminar?</span>
                  <button
                    onClick={handleDelete}
                    disabled={deleteMut.isPending}
                    className="text-xs px-2 py-1 bg-orange-600 hover:bg-orange-500 rounded text-white transition-colors"
                  >
                    Sí
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs px-2 py-1 bg-neutral-700 hover:bg-neutral-600 rounded text-neutral-300 transition-colors"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors rounded"
                  title="Eliminar"
                >
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                    <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Practiced subSkills tags (view mode) */}
      {!editing && session.practicedSubSkills && session.practicedSubSkills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {session.practicedSubSkills.map((p) => (
            <span
              key={p.subSkillId}
              className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-400"
            >
              {p.subSkill.skill.name} · {p.subSkill.name}
            </span>
          ))}
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Duración (min)</label>
              <input
                type="number"
                {...register("durationMin", { valueAsNumber: true })}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
              />
              {errors.durationMin && (
                <p className="text-xs text-red-400 mt-1">{errors.durationMin.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Fecha</label>
              <input
                type="date"
                {...register("date")}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-400 mb-1">Notas (opcional)</label>
            <textarea
              {...register("notes")}
              rows={2}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-neutral-100 text-sm resize-none"
            />
          </div>

          {skillsWithSubSkills.length > 0 && (
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Técnicas practicadas
                {selectedSubSkills.length > 0 && (
                  <span className="ml-2 text-orange-400">{selectedSubSkills.length} seleccionadas</span>
                )}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {skillsWithSubSkills.map((skill) => {
                  const ssIds = skill.subSkills!.map((ss) => ss.id);
                  const allSelected = ssIds.every((id) => selectedSubSkills.includes(id));
                  return (
                    <div key={skill.id} className="bg-neutral-800 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-neutral-200">{skill.name}</p>
                        <button
                          type="button"
                          onClick={() => toggleAllInSkill(ssIds)}
                          className="text-xs text-neutral-500 hover:text-orange-400 transition-colors"
                        >
                          {allSelected ? "Desmarcar todo" : "Marcar todo"}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {skill.subSkills!.map((ss) => {
                          const isSelected = selectedSubSkills.includes(ss.id);
                          return (
                            <button
                              key={ss.id}
                              type="button"
                              onClick={() => toggleSubSkill(ss.id)}
                              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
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

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={updateMut.isPending}
              className="flex-1 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
            >
              {updateMut.isPending ? "Guardando..." : "Guardar cambios"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setSelectedSubSkills(session.practicedSubSkills?.map((p) => p.subSkillId) ?? []);
              }}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-300 transition-colors"
            >
              Cancelar
            </button>
          </div>

          {updateMut.isError && (
            <p className="text-xs text-red-400 text-center">Error al guardar. Intenta de nuevo.</p>
          )}
        </form>
      )}
    </div>
  );
}
