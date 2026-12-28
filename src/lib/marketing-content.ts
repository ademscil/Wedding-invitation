import { prisma } from '@/lib/db';

export interface PublicTestimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  initials: string;
}

export interface PublicFaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Load active testimonials from PostgreSQL. Returns empty list gracefully when
 * DATABASE_URL is unavailable (e.g. offline static build).
 */
export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        role: true,
        quote: true,
        rating: true,
        initials: true,
      },
    });
  } catch {
    return [];
  }
}

/**
 * Load active FAQ items from PostgreSQL. Returns empty list gracefully when
 * DATABASE_URL is unavailable (e.g. offline static build).
 */
export async function getPublishedFaqs(): Promise<PublicFaqItem[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        question: true,
        answer: true,
      },
    });
  } catch {
    return [];
  }
}
