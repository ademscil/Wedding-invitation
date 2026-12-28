import { z } from 'zod';
import { router, publicProcedure, adminProcedure } from '../trpc';

const testimonialInput = z.object({
  name: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  quote: z.string().trim().min(1).max(600),
  rating: z.number().int().min(1).max(5).default(5),
  initials: z.string().trim().min(1).max(4),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

const faqInput = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(1500),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const contentRouter = router({
  listTestimonials: publicProcedure.query(({ ctx }) =>
    ctx.prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    })
  ),

  listFaqs: publicProcedure.query(({ ctx }) =>
    ctx.prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    })
  ),

  adminListTestimonials: adminProcedure.query(({ ctx }) =>
    ctx.prisma.testimonial.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
  ),

  createTestimonial: adminProcedure
    .input(testimonialInput)
    .mutation(({ ctx, input }) =>
      ctx.prisma.testimonial.create({
        data: { ...input, initials: input.initials.toUpperCase() },
      })
    ),

  updateTestimonial: adminProcedure
    .input(testimonialInput.partial().extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, initials, ...rest } = input;
      return ctx.prisma.testimonial.update({
        where: { id },
        data: {
          ...rest,
          ...(initials !== undefined && { initials: initials.toUpperCase() }),
        },
      });
    }),

  deleteTestimonial: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.prisma.testimonial.delete({ where: { id: input.id } })
    ),

  adminListFaqs: adminProcedure.query(({ ctx }) =>
    ctx.prisma.faqItem.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
  ),

  createFaq: adminProcedure
    .input(faqInput)
    .mutation(({ ctx, input }) => ctx.prisma.faqItem.create({ data: input })),

  updateFaq: adminProcedure
    .input(faqInput.partial().extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.faqItem.update({ where: { id }, data });
    }),

  deleteFaq: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.prisma.faqItem.delete({ where: { id: input.id } })
    ),
});
