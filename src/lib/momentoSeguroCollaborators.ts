export interface ObservedCollaboratorRecord {
  observed_user_id: string | null;
  observed_name: string | null;
}

export interface CollaboratorProfile {
  id: string;
  name: string;
}

export function normalizeCollaboratorName(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function buildCollaboratorProfileIndex(
  profiles: CollaboratorProfile[],
): Map<string, string> {
  const index = new Map<string, string>();
  profiles.forEach((profile) => {
    const name = normalizeCollaboratorName(profile.name);
    if (name && !index.has(name)) index.set(name, profile.id);
  });
  return index;
}

export function getObservedCollaboratorKey(
  observation: ObservedCollaboratorRecord,
  profileIndex: ReadonlyMap<string, string>,
): string | null {
  if (observation.observed_user_id) return `user:${observation.observed_user_id}`;

  const normalizedName = normalizeCollaboratorName(observation.observed_name);
  if (!normalizedName) return null;

  const profileId = profileIndex.get(normalizedName);
  return profileId ? `user:${profileId}` : `name:${normalizedName}`;
}

export function getObservedCollaboratorOptions(
  observations: ObservedCollaboratorRecord[],
  profiles: CollaboratorProfile[],
): { value: string; label: string }[] {
  const profileIndex = buildCollaboratorProfileIndex(profiles);
  const profileNames = new Map(profiles.map((profile) => [`user:${profile.id}`, profile.name]));
  const options = new Map<string, string>();

  observations.forEach((observation) => {
    const key = getObservedCollaboratorKey(observation, profileIndex);
    const name = observation.observed_name?.trim().replace(/\s+/g, " ");
    if (!key || options.has(key)) return;

    const label = profileNames.get(key) || name;
    if (label) options.set(key, label);
  });

  return Array.from(options, ([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "es", { sensitivity: "base" }));
}
