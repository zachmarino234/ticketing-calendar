export interface EventbriteList {
  events: EventbriteEvent[];
  pagination: {
    object_count: number;
    page_number: number;
    page_size: number;
    page_count: number;
    continuation: string | null;
    has_more_items: boolean;
  };
}

export interface EventbriteDateTime {
  timezone: string;
  utc: string;
  local: string;
}

export interface EventbriteTicketClass {
  id: string;
  name: string;
  on_sale_status: "AVAILABLE" | "SOLD_OUT";
  capacity: number;
  quantity_sold: number;
  quantity_total: number;
  quantity_pending: number;
  waitlist_held: number;
  hidden: boolean;
}

export interface EventbriteEvent {
  id: string;
  series_id: string | null;
  name: { text: string; html: string };
  description: { text: string; html: string };
  url: string;
  start: EventbriteDateTime;
  end: EventbriteDateTime;
  ticket_classes: EventbriteTicketClass[];
  capacity: number; // number of tickets available for sale (does not reflect remaining tickets)
  status: "live" | "draft" | "started" | "ended" | "canceled";
  is_series: boolean;
  is_series_parent: boolean;
}
