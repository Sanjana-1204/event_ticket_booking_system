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
