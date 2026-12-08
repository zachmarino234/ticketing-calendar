import { describe, it, expect } from "vitest";
import raw from "../../../fixtures/eb-events.json";
import { getStatus, toPerformances } from "./transform";
import type { EventbriteList, EventbriteEvent, EventbriteTicketClass } from "./raw-types";

const fixture = raw as EventbriteList;

const baseEvent = fixture.events[0];
const baseTicket = baseEvent.ticket_classes[0];

// Create an EventbriteEvent with the given overrides.
function makeEvent(overrides: Partial<EventbriteEvent> = {}): EventbriteEvent {
  return { ...baseEvent, ...overrides };
}

// Create an EventbriteTicketClasses with the given overrides.
function makeTicket(overrides: Partial<EventbriteTicketClass> = {}): EventbriteTicketClass {
  return { ...baseTicket, on_sale_status: "AVAILABLE", ...overrides };
}

// Create an EventbriteEvent with a single ticket class with the given sold and total quantities.
function withTickets(sold: number, total: number): EventbriteEvent {
  return makeEvent({
    ticket_classes: [makeTicket({ quantity_sold: sold, quantity_total: total })],
  });
}

describe("getStatus", () => {
  it("is available with plenty left", () => {
    expect(getStatus(withTickets(2, 10))).toBe("available");
  });

  it("is limited at 25% or less", () => {
    expect(getStatus(withTickets(4, 5))).toBe("limited");
  });

  it("is limited at exactly 25%", () => {
    expect(getStatus(withTickets(3, 4))).toBe("limited");
  });

  it("is sold_out at zero remaining", () => {
    expect(getStatus(withTickets(10, 10))).toBe("sold_out");
  });

  it("returns sold_out for events with no capacity", () => {
    expect(getStatus(withTickets(0, 0))).toBe("sold_out");
  });

  it("is off_sale when hidden, even with tickets left", () => {
    expect(getStatus(makeEvent({ ticket_classes: [makeTicket({ hidden: true })] }))).toBe("off_sale");
  });

  it("calculates remaining available tickets across multiple ticket classes", () => {
    const event = makeEvent({
      ticket_classes: [
        makeTicket({ quantity_sold: 2, quantity_total: 10 }),
        makeTicket({ quantity_sold: 3, quantity_total: 5 }),
      ],
    });
    expect(getStatus(event)).toBe("available"); // 10 + 5 = 15 total, 5 sold, 10 remaining (66.7% remaining)
  });

  it("calculates remaining limited tickets across multiple ticket classes", () => {
    const event = makeEvent({
      ticket_classes: [
        makeTicket({ quantity_sold: 4, quantity_total: 4 }),
        makeTicket({ quantity_sold: 4, quantity_total: 6 }),
      ],
    });
    expect(getStatus(event)).toBe("limited"); // 4 + 6 = 10 total, 8 sold, 2 remaining (20% remaining)
  });
});

describe("toPerformances", () => {
  it("returns one performance per event", () => {
    const result = toPerformances(fixture);
    expect(result).toHaveLength(50);
  });

  it("sorts performances by start time", () => {
    const result = toPerformances(fixture);
    expect(result[0].startsAt).toBe("2027-01-01T19:00:00Z");
  });

  it("marks the sold-out date as sold_out", () => {
    const result = toPerformances(fixture);
    const jan02 = result.find((p) => p.startsAt.startsWith("2027-01-02"));
    expect(jan02?.status).toBe("sold_out");
  });
});
