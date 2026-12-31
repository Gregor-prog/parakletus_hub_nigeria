"use server";

import { updateTag } from "next/cache";
import { requireSession } from "@/lib/admin/dal";
import { readCatalogue } from "@/lib/programmes/model";
import { PROGRAMMES_TAG, save } from "@/lib/programmes/store";
import type { Saved } from "@/lib/programmes/store";

export async function saveProgrammes(raw: unknown, version: string): Promise<Saved> {
  const session = await requireSession();
  const { catalogue, errors } = readCatalogue(raw);
  if (errors.length) return { ok: false, error: errors.join(" ") };
  const saved = await save(catalogue, String(version).slice(0, 80), session.sub);
  if (saved.ok) updateTag(PROGRAMMES_TAG);
  return saved;
}
