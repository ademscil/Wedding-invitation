import { Hero } from '@/components/marketing/hero';
import { TemplateShowcase } from '@/components/marketing/template-showcase';
import { Features } from '@/components/marketing/features';
import { PricingSection } from '@/components/marketing/pricing-section';
import { Testimonials } from '@/components/marketing/testimonials';
import { FAQ } from '@/components/marketing/faq';
import {
  getPublishedTestimonials,
  getPublishedFaqs,
} from '@/lib/marketing-content';

export const revalidate = 60;

export default async function HomePage() {
  const [testimonials, faqs] = await Promise.all([
    getPublishedTestimonials(),
    getPublishedFaqs(),
  ]);

  return (
    <>
      <Hero />
      <TemplateShowcase />
      <Features />
      <Testimonials items={testimonials} />
      <PricingSection />
      <FAQ items={faqs} />
    </>
  );
}
