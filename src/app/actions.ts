"use server";

import { revalidatePath } from "next/cache";
import { hasDatabaseUrl, prisma } from "@/lib/prisma";

export type PrioritasTugas = "RENDAH" | "SEDANG" | "TINGGI";

export type ActionState = {
  ok: boolean;
  message: string;
};

export type TugasItem = {
  id: string;
  judul: string;
  prioritas: PrioritasTugas;
  selesai: boolean;
};

const globalForStore = globalThis as unknown as {
  __kanbanTugasFallback?: TugasItem[];
};

function getFallbackStore(): TugasItem[] {
  if (!globalForStore.__kanbanTugasFallback) {
    globalForStore.__kanbanTugasFallback = [
      {
        id: "seed-1",
        judul: "Contoh Tugas Awal dari PRD",
        prioritas: "TINGGI",
        selesai: false,
      },
    ];
  }
  return globalForStore.__kanbanTugasFallback;
}

function parsePrioritas(value: unknown): PrioritasTugas {
  if (value === "RENDAH" || value === "SEDANG" || value === "TINGGI") {
    return value;
  }
  return "SEDANG";
}

export async function listTugasAction(): Promise<TugasItem[]> {
  if (!hasDatabaseUrl()) {
    return [...getFallbackStore()];
  }

  try {
    const rows = await prisma.tugas.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      judul: r.judul,
      prioritas: parsePrioritas(r.prioritas),
      selesai: r.selesai,
    }));
  } catch {
    return [...getFallbackStore()];
  }
}

export async function createTugasAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const judul = String(formData.get("judul") ?? "").trim().slice(0, 60);
  const prioritas = parsePrioritas(formData.get("prioritas"));

  if (!judul) {
    return { ok: false, message: "Judul tugas wajib diisi." };
  }

  if (!hasDatabaseUrl()) {
    const store = getFallbackStore();
    store.unshift({
      id: `local-${Date.now()}`,
      judul,
      prioritas,
      selesai: false,
    });
    revalidatePath("/");
    return { ok: true, message: "Tugas ditambahkan (mode lokal)." };
  }

  try {
    await prisma.tugas.create({
      data: { judul, prioritas, selesai: false },
    });
    revalidatePath("/");
    return { ok: true, message: "Tugas berhasil disimpan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan tugas." };
  }
}

export async function toggleTugasAction(id: string): Promise<ActionState> {
  if (!hasDatabaseUrl()) {
    const store = getFallbackStore();
    const target = store.find((item) => item.id === id);
    if (!target) return { ok: false, message: "Tugas tidak ditemukan." };
    target.selesai = !target.selesai;
    revalidatePath("/");
    return { ok: true, message: "Status tugas diperbarui." };
  }

  try {
    const existing = await prisma.tugas.findUnique({ where: { id } });
    if (!existing) return { ok: false, message: "Tugas tidak ditemukan." };
    await prisma.tugas.update({
      where: { id },
      data: { selesai: !existing.selesai },
    });
    revalidatePath("/");
    return { ok: true, message: "Status tugas diperbarui." };
  } catch {
    return { ok: false, message: "Gagal memperbarui status." };
  }
}

export async function deleteTugasAction(id: string): Promise<ActionState> {
  if (!hasDatabaseUrl()) {
    const store = getFallbackStore();
    globalForStore.__kanbanTugasFallback = store.filter((item) => item.id !== id);
    revalidatePath("/");
    return { ok: true, message: "Tugas dihapus (mode lokal)." };
  }

  try {
    await prisma.tugas.delete({ where: { id } });
    revalidatePath("/");
    return { ok: true, message: "Tugas berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus tugas." };
  }
}
