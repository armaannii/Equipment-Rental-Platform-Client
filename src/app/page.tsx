"use client";
import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import HeroSection from "@/components/home/hero-section";
import CategoriesSection from "@/components/home/categories-section";
import FeaturedEquipmentSection from "@/components/home/featured-equipment-section";
import AudiencesSection from "@/components/home/audiences-section";
import WhyChooseUsSection from "@/components/home/why-choose-us-section";
import RecentEquipmentSection from "@/components/home/recent-equipment-section";
import HowItWorksSection from "@/components/home/how-it-works-section";
import ReviewsSection from "@/components/home/reviews-section";
import CtaSection from "@/components/home/cta-section";

export default function Home() {
  const [featured, setFeatured] = useState<Equipment[]>([]);
  const [recent, setRecent] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [f, r] = await Promise.all([
          fetch(`${API_URL}/equipment/featured`).then((x) =>
            x.ok ? x.json() : [],
          ),
          fetch(`${API_URL}/equipment/recent?skip=6&limit=3`).then((x) =>
            x.ok ? x.json() : [],
          ),
        ]);
        setFeatured(Array.isArray(f) ? f.slice(0, 6) : []);
        setRecent(Array.isArray(r) ? r : []);
      } catch {
        /* empty states below */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedEquipmentSection featured={featured} loading={loading} />
      <AudiencesSection />
      <WhyChooseUsSection />
      <RecentEquipmentSection recent={recent} loading={loading} />
      <HowItWorksSection />
      <ReviewsSection />
      <CtaSection />
    </>
  );
}
