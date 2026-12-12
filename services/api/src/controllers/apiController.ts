import type { Request, Response } from 'express';
import { sql } from '../db';

export const getHome = (_req: Request, res: Response) => {
  res.status(200).json({ message: 'Backend connected' });
};

// Legacy endpoint, kept working for old callers. New forms use POST /api/leads.
export const submitContact = async (req: Request, res: Response) => {
  const { name, email, message } = req.body ?? {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields: name, email, message' });
  }

  try {
    await sql.query('INSERT INTO contacts (name, email, message) VALUES ($1, $2, $3)', [name, email, message]);
    console.log(`[Database Saved] Contact submission from: ${email}`);
    res.status(200).json({ message: 'Message received successfully. Thank you!' });
  } catch (error) {
    console.error('Database save failed:', error);
    res.status(500).json({ error: 'Failed to save contact message. Please try again later.' });
  }
};
