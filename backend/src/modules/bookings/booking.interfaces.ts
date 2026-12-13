import { BookingStatus } from '@prisma/client';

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

export interface BookingEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  ticketPrice: unknown;
  eventDate: Date;
  deletedAt: Date | null;
}

export interface BookingWithEvent {
  id: string;
  userId: string;
  eventId: string;
  numberOfTickets: number;
  totalAmount: unknown;
  status: BookingStatus;
  createdAt: Date;
  cancelledAt: Date | null;
  event: BookingEventSummary;
}

export interface CancelableBookingContext {
  id: string;
  userId: string;
  eventId: string;
  numberOfTickets: number;
  status: BookingStatus;
  eventDate: Date;
}
