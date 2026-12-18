import { describe, expect, it } from "vitest";
import {
  buildCollaboratorProfileIndex,
  getObservedCollaboratorKey,
  getObservedCollaboratorOptions,
} from "@/lib/momentoSeguroCollaborators";

const profiles = [
  { id: "profile-1", name: "Ana María Pérez" },
  { id: "profile-2", name: "Carlos Ruiz" },
];

describe("Momento Seguro: filtro por colaborador observado", () => {
  it("agrupa registros vinculados y antiguos de la misma persona, sin distinguir tildes ni mayúsculas", () => {
    const options = getObservedCollaboratorOptions([
      { observed_user_id: "profile-1", observed_name: "Ana María Pérez" },
      { observed_user_id: null, observed_name: "ana maria perez" },
    ], profiles);

    expect(options).toEqual([{ value: "user:profile-1", label: "Ana María Pérez" }]);
  });

  it("incluye colaboradores digitados manualmente que no tienen perfil vinculado", () => {
    const options = getObservedCollaboratorOptions([
      { observed_user_id: null, observed_name: "  Luis   Gómez  " },
      { observed_user_id: null, observed_name: "luis gomez" },
    ], profiles);

    expect(options).toEqual([{ value: "name:luis gomez", label: "Luis Gómez" }]);
  });

  it("ordena el listado y excluye observaciones sin colaborador", () => {
    const options = getObservedCollaboratorOptions([
      { observed_user_id: "profile-2", observed_name: "Carlos Ruiz" },
      { observed_user_id: null, observed_name: null },
      { observed_user_id: "profile-1", observed_name: "Ana María Pérez" },
    ], profiles);

    expect(options.map((option) => option.label)).toEqual(["Ana María Pérez", "Carlos Ruiz"]);
  });

  it("usa la misma llave para filtrar un registro antiguo por el perfil seleccionado", () => {
    const index = buildCollaboratorProfileIndex(profiles);
    expect(getObservedCollaboratorKey(
      { observed_user_id: null, observed_name: "ANA MARIA PEREZ" },
      index,
    )).toBe("user:profile-1");
  });
});
