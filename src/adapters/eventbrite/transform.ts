import type { EventbriteList, EventbriteEvent } from "./raw-types";
import type { Performance, AvailabilityStatus } from "../../core/types";

// Given an EventbriteEvent, return its availability status for display in the UI.
export function getStatus(event: EventbriteEvent): AvailabilityStatus {
  const remaining = event.ticket_classes.reduce((sum, type) => sum + (type.quantity_total - type.quantity_sold), 0);
  const capacity = event.ticket_classes.reduce((sum, type) => sum + type.quantity_total, 0);
  const allSoldOut = event.ticket_classes.length > 0 && event.ticket_classes.every((t) => t.on_sale_status === "SOLD_OUT");

  if (event.status === "canceled") {
    return "cancelled";
  }
  if (event.ticket_classes.some((t) => t.hidden === true) || !(event.status === "live")) {
    return "off_sale";
  }
  if (allSoldOut || remaining <= 0) {
    return "sold_out";
  }
  if (capacity > 0 && remaining / capacity <= 0.25) {
    return "limited";
  }
  return "available";
}

// Convert a EventbriteEvent to a Performance for use in the app.
function toPerformance(event: EventbriteEvent): Performance {
  return {
    id: event.id,
    seriesId: event.series_id,
    startsAt: event.start.utc,
    endsAt: event.end.utc,
    timezone: event.start.timezone,
    status: getStatus(event),
    bookingUrl: event.url,
  };
}

// Convert a EventbriteList of EventbriteEvents to an array of Performances for use in the app. Maps each event to a Performance and sorts them by start time.
export function toPerformances(raw: EventbriteList): Performance[] {
  return raw.events.map(toPerformance).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}
