export interface CreateEventRepoData {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  ticketPrice: number;
  totalSeats: number;
  seatsAvailable: number;
  eventDate: Date;
}

export interface SearchEventsRepoFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface UpdateEventRepoData {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  ticketPrice?: number;
  totalSeats?: number;
  seatsAvailable?: number;
  eventDate?: Date;
  deletedAt?: Date;
}

export interface LockedEvent {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  ticketPrice: unknown;
  totalSeats: number;
  seatsAvailable: number;
  eventDate: Date;
}

export interface LockedEventContext extends LockedEvent {
  confirmedTickets: number;
}
