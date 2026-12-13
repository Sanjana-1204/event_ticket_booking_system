import { Event } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateEventRepoData } from './event.interfaces';

export class EventRepository {
  async create(data: CreateEventRepoData): Promise<Event> {
    if (data.eventCode) {
      return prisma.event.create({
        data: {
          eventCode: data.eventCode,
          name: data.name,
          venue: data.venue,
          category: data.category,
          ticketPrice: data.ticketPrice,
          totalSeats: data.totalSeats,
          seatsAvailable: data.seatsAvailable,
          eventDate: data.eventDate,
        },
      });
    }

    return prisma.$transaction(async (tx) => {
      const [{ nextval }] = await tx.$queryRaw<Array<{ nextval: bigint }>>`
        SELECT nextval('"event_code_seq"')
      `;
      const generatedEventCode = `EVE_${String(nextval).padStart(3, '0')}`;

      return tx.event.create({
        data: {
          eventCode: generatedEventCode,
          name: data.name,
          venue: data.venue,
          category: data.category,
          ticketPrice: data.ticketPrice,
          totalSeats: data.totalSeats,
          seatsAvailable: data.seatsAvailable,
          eventDate: data.eventDate,
        },
      });
    });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({
      where: {
        deletedAt: null,
        eventDate: {
          gte: now,
        },
      },
      orderBy: {
        eventDate: 'asc',
      },
    });
  }
}

export const eventRepository = new EventRepository();
