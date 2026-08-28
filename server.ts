import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { dbStore } from './server/mongodb';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize MongoDB Mongoose connection to Atlas Cluster0 (Keynote Events)
  await dbStore.initConnection();

  // ==========================================
  // Health & Database Status Endpoints
  // ==========================================

  app.get('/api/health', (req, res) => {
    const status = dbStore.getStatus();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: status.database,
      cluster: status.cluster,
      project: status.project,
      connected: status.connected
    });
  });

  app.get('/api/db-status', (req, res) => {
    try {
      const status = dbStore.getStatus();
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==========================================
  // Events API (MongoDB Backed)
  // ==========================================

  app.get('/api/events', async (req, res) => {
    try {
      const { category, query, dateRange, priceRange, eventType, sortBy } = req.query;
      const events = await dbStore.getEvents({
        category: category as string,
        query: query as string,
        dateRange: dateRange as string,
        priceRange: priceRange as string,
        eventType: eventType as string,
        sortBy: sortBy as string
      });
      res.json({ success: true, data: events, count: events.length });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/events/:id', async (req, res) => {
    try {
      const event = await dbStore.getEventById(req.params.id);
      if (!event) {
        return res.status(404).json({ success: false, error: 'Event not found' });
      }
      res.json({ success: true, data: event });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post('/api/events', async (req, res) => {
    try {
      const newEvent = await dbStore.createEvent(req.body);
      res.status(201).json({ success: true, data: newEvent });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.put('/api/events/:id', async (req, res) => {
    try {
      const updated = await dbStore.updateEvent(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Event not found' });
      }
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.delete('/api/events/:id', async (req, res) => {
    try {
      const deleted = await dbStore.deleteEvent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Event not found' });
      }
      res.json({ success: true, message: 'Event successfully deleted from database' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // Categories API
  // ==========================================

  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await dbStore.getCategories();
      res.json({ success: true, data: categories });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // Bookings API (MongoDB Backed)
  // ==========================================

  app.get('/api/bookings', async (req, res) => {
    try {
      const { email } = req.query;
      const bookings = await dbStore.getBookings(email as string);
      res.json({ success: true, data: bookings, count: bookings.length });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/bookings/:id', async (req, res) => {
    try {
      const booking = await dbStore.getBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ success: false, error: 'Booking not found' });
      }
      res.json({ success: true, data: booking });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post('/api/bookings', async (req, res) => {
    try {
      const { eventId, ticketTierId, quantity, attendee, promoCode, paymentMethod } = req.body;
      if (!eventId || !ticketTierId || !quantity || !attendee?.fullName || !attendee?.email) {
        return res.status(400).json({ success: false, error: 'Please provide all required booking details.' });
      }

      const result = await dbStore.createBooking({
        eventId,
        ticketTierId,
        quantity: Number(quantity),
        attendee,
        promoCode,
        paymentMethod: paymentMethod || 'Credit Card'
      });

      res.status(201).json({
        success: true,
        data: result.booking,
        event: result.event,
        message: 'Ticket reservation confirmed successfully!'
      });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.delete('/api/bookings/:id', async (req, res) => {
    try {
      const success = await dbStore.cancelBooking(req.params.id);
      if (!success) {
        return res.status(404).json({ success: false, error: 'Booking not found' });
      }
      res.json({ success: true, message: 'Booking cancelled and ticket inventory restored.' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // Promo Code Validation API (INR localized)
  // ==========================================

  app.post('/api/promo/validate', (req, res) => {
    const { code, amount } = req.body;
    if (!code) {
      return res.status(400).json({ valid: false, message: 'Promo code required' });
    }

    const cleanCode = code.toUpperCase().trim();
    if (cleanCode === 'EARLYBIRD') {
      const discount = (amount || 1000) * 0.2;
      return res.json({ valid: true, discountRate: 0.2, discountAmount: discount, description: 'Early Bird Special (20% OFF)' });
    }
    if (cleanCode === 'STUDENT20') {
      const discount = (amount || 1000) * 0.2;
      return res.json({ valid: true, discountRate: 0.2, discountAmount: discount, description: 'Student & Academic Pass (20% OFF)' });
    }
    if (cleanCode === 'GOOGLEDEV' || cleanCode === 'APPLEVIP') {
      return res.json({ valid: true, discountAmount: 500, description: 'Developer Grant (₹500 OFF)' });
    }

    return res.status(400).json({ valid: false, message: 'Invalid or expired promotional voucher code.' });
  });

  // ==========================================
  // Dashboard Analytics & Stats API
  // ==========================================

  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await dbStore.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==========================================
  // AI Assistant Smart Concierge API (INR localized)
  // ==========================================

  app.post('/api/ai/ask', async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'Query is required' });
      }

      if (process.env.GEMINI_API_KEY) {
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const allEvents = await dbStore.getEvents();
          const eventsSummary = allEvents.map(e => ({
            id: e.id,
            title: e.title,
            category: e.category,
            date: e.date,
            time: e.time,
            price: e.price,
            location: `${e.location.venueName}, ${e.location.city}`,
            description: e.shortDescription,
            tiers: e.ticketTiers.map(t => `${t.name}: ₹${t.price} (${t.availableQuantity} left)`)
          }));

          const prompt = `You are the friendly, intelligent event concierge for EventSphere (an Apple & Google styled modern Event Booking Platform).
User Query: "${query}"

Here is the current real-time database of events on the platform:
${JSON.stringify(eventsSummary, null, 2)}

Provide a concise, helpful, and charming recommendation or answer. Mention specific event names, dates, prices in Indian Rupees (₹), and venue locations. Keep the tone refined, modern, and helpful. Output in clean text or markdown formatting.`;

          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
          });

          return res.json({
            reply: response.text || "Here are great events matching your inquiry. Browse our featured list below!"
          });
        } catch (geminiError) {
          console.error("Gemini API call failed, falling back to rule-based responder:", geminiError);
        }
      }

      // Rule-based concierge fallback
      const q = query.toLowerCase();
      const allEvents = await dbStore.getEvents();
      let matches = allEvents.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      );

      if (matches.length === 0) {
        matches = allEvents.slice(0, 3);
      }

      const suggestions = matches.slice(0, 3).map(m => `• **${m.title}** (${m.category}) on ${m.date} at ${m.location.venueName} - from ${m.price === 0 ? 'FREE' : '₹' + m.price}`).join('\n');

      return res.json({
        reply: `Here are the top event recommendations based on your request:\n\n${suggestions}\n\nFeel free to click any event card to view the full schedule, organizer details, or book instant digital passes with Apple Pay / Google Pay!`
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development vs static production serve
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 EventSphere Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
