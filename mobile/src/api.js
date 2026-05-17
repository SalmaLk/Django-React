// Replace <YOUR_LOCAL_IP> with your machine's LAN IP (run `ipconfig` on Windows)
// Example: 'http://192.168.1.42:8000/api/v1'
// Do NOT use localhost — it resolves to the phone itself, not your dev machine.
export const BASE_URL = 'http://<YOUR_LOCAL_IP>:8000/api/v1';

export async function fetchOffers() {
  const response = await fetch(`${BASE_URL}/offres/`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
