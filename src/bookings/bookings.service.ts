import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventsService } from '../events/events.service.js';
import type { Booking } from './booking.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  private bookings: Booking[] = [];
  private nextId = 1;

  // Nest creates EventsService once and passes it in: dependency injection
  constructor(private readonly events: EventsService) {}

  findAll(): Booking[] {
    return [...this.bookings].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  create(eventId: number, dto: CreateBookingDto): Booking {
    const event = this.events.findOne(eventId);
    const left = event.capacity - event.booked;
    if (dto.seats > left) {
      throw new ConflictException(`Only ${left} seat(s) left`);
    }

    event.booked += dto.seats;
    const booking: Booking = {
      id: this.nextId++,
      eventId,
      name: dto.name,
      email: dto.email,
      seats: dto.seats,
      createdAt: new Date().toISOString(),
    };
    this.bookings.push(booking);
    return booking;
  }

  remove(id: number): void {
    const index = this.bookings.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundException(`Booking ${id} not found`);
    }

    const booking = this.bookings[index];
    try {
      const event = this.events.findOne(booking.eventId);
      event.booked = Math.max(0, event.booked - booking.seats);
    } catch (error) {
      // Allow deleting an orphaned booking even if its parent event was deleted.
      if (!(error instanceof NotFoundException)) throw error;
    }
    this.bookings.splice(index, 1);
  }
}
