export async function checkConnection() {
  try {
    const response = await fetch(`/ping.txt?t=${Date.now()}`, { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}
