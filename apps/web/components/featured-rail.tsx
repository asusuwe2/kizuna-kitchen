'use client';

import { useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { menus } from '@kizuna/shared';
import { MenuCard } from '@/components/menu-card';
import { Button } from '@/components/ui/button';

export function FeaturedRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const featured = menus.filter((menu) => menu.popular).slice(0, 6);

  const scroll = (direction: number) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.min(rail.clientWidth * 0.85, 420), behavior: 'smooth' });
  };

  return (
    <div>
      <div className="mb-4 flex justify-end gap-2">
        <Button variant="outline" size="icon" onClick={() => scroll(-1)} aria-label="Sebelumnya">
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="icon" onClick={() => scroll(1)} aria-label="Berikutnya">
          <ChevronRightIcon />
        </Button>
      </div>
      <div ref={railRef} className="rail" tabIndex={0} aria-label="Menu unggulan">
        {featured.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
