// Tidak dipakai lagi. Folder api/sync-user aman dihapus.
export async function POST() {
  return Response.json({ error: "Endpoint sudah tidak dipakai." }, { status: 410 });
}
