import { createClient } from "@/lib/supabase/server";
import {
  getBrands,
  getCategories,
  getFeaturedProducts,
  getOfferProducts,
  getApprovedReviews,
} from "@/lib/data/catalog";
import { Hero } from "@/components/home/hero";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { FeaturedProducts } from "@/components/home/featured-products";
import { OffersSection } from "@/components/home/offers-section";
import { BrandsStrip } from "@/components/home/brands-strip";
import { AboutSection } from "@/components/home/about-section";
import { LocationSection } from "@/components/home/location-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { ContactSection } from "@/components/home/contact-section";

export default async function HomePage() {
  const supabase = await createClient();

  const [categories, brands, featured, offers, reviews] = await Promise.all([
    getCategories(supabase),
    getBrands(supabase),
    getFeaturedProducts(supabase, 8),
    getOfferProducts(supabase, 4),
    getApprovedReviews(supabase, 4),
  ]);

  return (
    <>
      <Hero />
      <CategoriesGrid categories={categories} />
      <FeaturedProducts products={featured} />
      <OffersSection products={offers} />
      <BrandsStrip brands={brands} />
      <AboutSection />
      <LocationSection />
      <ReviewsSection reviews={reviews} />
      <ContactSection />
    </>
  );
}
