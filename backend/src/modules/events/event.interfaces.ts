export interface CreateEventRepoData {
  eventCode?: string;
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
