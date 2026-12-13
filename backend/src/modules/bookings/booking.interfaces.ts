export interface LockedBookableEvent {
  id: string;
  ticketPrice: unknown;
  seatsAvailable: number;
  eventDate: Date;
  deletedAt: Date | null;
}

export interface CreateBookingRepoData {
  userId: string;
  eventId: string;
  numberOfTickets: number;
  totalAmount: number;
}
