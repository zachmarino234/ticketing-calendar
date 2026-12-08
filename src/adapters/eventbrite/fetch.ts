export async function fetchEvents() {
  const res = await fetch('/api/eb/series/2005981691238/events/?expand=ticket_classes')
  if (!res.ok) throw new Error(`Eventbrite ${res.status}`)
  return res.json()
}