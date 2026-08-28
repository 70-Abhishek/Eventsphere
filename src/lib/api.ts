import { EventItem, Booking, CategoryInfo, DashboardStats } from '../types';

export const api = {
  // Events
  async getEvents(params?: {
    category?: string;
    query?: string;
    dateRange?: string;
    priceRange?: string;
    eventType?: string;
    sortBy?: string;
  }): Promise<EventItem[]> {
    const searchParams = new URLSearchParams();
    if (params?.category && params.category !== 'All') searchParams.append('category', params.category);
    if (params?.query) searchParams.append('query', params.query);
    if (params?.dateRange && params.dateRange !== 'all') searchParams.append('dateRange', params.dateRange);
    if (params?.priceRange && params.priceRange !== 'all') searchParams.append('priceRange', params.priceRange);
    if (params?.eventType && params.eventType !== 'all') searchParams.append('eventType', params.eventType);
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);

    const queryString = searchParams.toString();
    const url = `/api/events${queryString ? `?${queryString}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch events');
    const json = await res.json();
    return json.data;
  },

  async getEventById(id: string): Promise<EventItem> {
    const res = await fetch(`/api/events/${id}`);
    if (!res.ok) throw new Error('Event not found');
    const json = await res.json();
    return json.data;
  },

  async createEvent(eventData: Omit<EventItem, 'id' | 'createdAt'>): Promise<EventItem> {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create event');
    }
    const json = await res.json();
    return json.data;
  },

  async updateEvent(id: string, eventData: Partial<EventItem>): Promise<EventItem> {
    const res = await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update event');
    }
    const json = await res.json();
    return json.data;
  },

  async deleteEvent(id: string): Promise<void> {
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete event');
  },

  // Categories
  async getCategories(): Promise<CategoryInfo[]> {
    const res = await fetch('/api/categories');
    if (!res.ok) throw new Error('Failed to fetch categories');
    const json = await res.json();
    return json.data;
  },

  // Bookings
  async getBookings(email?: string): Promise<Booking[]> {
    const url = email ? `/api/bookings?email=${encodeURIComponent(email)}` : '/api/bookings';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch bookings');
    const json = await res.json();
    return json.data;
  },

  async getBookingById(id: string): Promise<Booking> {
    const res = await fetch(`/api/bookings/${id}`);
    if (!res.ok) throw new Error('Failed to fetch booking details');
    const json = await res.json();
    return json.data;
  },

  async createBooking(data: {
    eventId: string;
    ticketTierId: string;
    quantity: number;
    attendee: { fullName: string; email: string; phone: string; notes?: string };
    promoCode?: string;
    paymentMethod: 'Apple Pay' | 'Google Pay' | 'Credit Card' | 'Free Pass';
  }): Promise<{ booking: Booking; event: EventItem; message: string }> {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Failed to process booking');
    }
    return json;
  },

  async cancelBooking(id: string): Promise<void> {
    const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to cancel booking');
    }
  },

  // Promo
  async validatePromoCode(code: string, amount: number): Promise<{ valid: boolean; discountAmount: number; description: string }> {
    const res = await fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, amount }),
    });
    const json = await res.json();
    if (!res.ok || !json.valid) {
      throw new Error(json.message || 'Invalid promo code');
    }
    return json;
  },

  // Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to fetch stats');
    const json = await res.json();
    return json.data;
  },

  // AI Assistant
  async askAI(query: string): Promise<string> {
    const res = await fetch('/api/ai/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error('AI Assistant temporarily unavailable');
    const json = await res.json();
    return json.reply;
  },

  // MongoDB & Database status
  async getDbStatus(): Promise<{
    connected: boolean;
    database: string;
    cluster: string;
    project: string;
    databaseName: string;
    eventCount: number;
    bookingCount: number;
    status: string;
  }> {
    const res = await fetch('/api/db-status');
    if (!res.ok) throw new Error('Failed to fetch DB status');
    return await res.json();
  }
};
