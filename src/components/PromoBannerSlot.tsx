import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/SafeImage";
import { sanitizeLinkUrl } from "@/lib/imageUtils";

interface PromoBanner {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  position: string;
  sortOrder: number;
}

const PromoBannerSlot = ({ position }: { position: string }) => {
  const { data: allBanners = [] } = useQuery<PromoBanner[]>({
    queryKey: ["/api/public/promo-banners"],
  });

  const banners = allBanners.filter(b => b.position === position);

  if (banners.length === 0) return null;

  return (
    <section className="py-4">
      <div className="container">
        <div className={`grid gap-4 ${banners.length === 1 ? "grid-cols-1" : banners.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
          {banners.map((banner) => {
            const safeLink = sanitizeLinkUrl(banner.linkUrl);
            const image = (
              <SafeImage
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full h-auto rounded-xl shadow-sm hover:shadow-md transition-shadow object-cover"
                style={{ maxHeight: 320 }}
              />
            );

            if (safeLink) {
              if (safeLink.startsWith("http")) {
                return (
                  <a key={banner.id} href={safeLink} target="_blank" rel="noopener noreferrer" className="block">
                    {image}
                  </a>
                );
              }
              return (
                <Link key={banner.id} to={safeLink} className="block">
                  {image}
                </Link>
              );
            }

            return <div key={banner.id}>{image}</div>;
          })}
        </div>
      </div>
    </section>
  );
};

export default PromoBannerSlot;
