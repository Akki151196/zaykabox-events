import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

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
            const image = (
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full h-auto rounded-xl shadow-sm hover:shadow-md transition-shadow object-cover"
                style={{ maxHeight: 320 }}
              />
            );

            if (banner.linkUrl) {
              if (banner.linkUrl.startsWith("http")) {
                return (
                  <a key={banner.id} href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="block">
                    {image}
                  </a>
                );
              }
              return (
                <Link key={banner.id} to={banner.linkUrl} className="block">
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
