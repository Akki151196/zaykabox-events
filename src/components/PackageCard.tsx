import { Link } from "react-router-dom";
import { Users, Leaf, Drumstick, Crown, Award, Medal, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";

const tierConfig: Record<string, { label: string; icon: any; bg: string; text: string }> = {
  silver: { label: "Silver", icon: Medal, bg: "bg-gray-100", text: "text-gray-700" },
  gold: { label: "Gold", icon: Award, bg: "bg-amber-100", text: "text-amber-700" },
  platinum: { label: "Platinum", icon: Crown, bg: "bg-purple-100", text: "text-purple-700" },
};

const PackageCard = ({ pkg }: { pkg: any }) => {
  const menuItems = Array.isArray(pkg.menuItems) ? pkg.menuItems : [];
  const tier = tierConfig[pkg.tier] || tierConfig.silver;
  const TierIcon = tier.icon;

  const hasSlabs = pkg.priceSlab1 && pkg.priceSlab2;
  const displayPrice = hasSlabs ? Math.min(pkg.priceSlab1, pkg.priceSlab2) : pkg.pricePerPerson;

  return (
    <Link
      to={`/packages/${pkg.id}`}
      data-testid={`card-package-${pkg.id}`}
      className="group bg-card rounded-2xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
    >
      <div className="relative h-52 overflow-hidden">
        {pkg.image ? (
          <SafeImage
            src={pkg.image}
            alt={pkg.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
            <span className="text-5xl">🍽️</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={pkg.isVeg ? "bg-green-600 text-primary-foreground" : "bg-primary text-primary-foreground"}>
            {pkg.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
            {pkg.isVeg ? "Veg" : "Non-Veg"}
          </Badge>
          <Badge className={`${tier.bg} ${tier.text}`}>
            <TierIcon className="h-3 w-3 mr-1" />
            {tier.label}
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-1.5">
          {hasSlabs ? (
            <span className="text-xs text-muted-foreground">from </span>
          ) : null}
          <span className="text-lg font-bold text-primary">₹{displayPrice}</span>
          <span className="text-xs text-muted-foreground">/person</span>
        </div>
      </div>

      <div className="p-5 space-y-3 flex-1 flex flex-col">
        <h3 className="text-lg font-display font-bold group-hover:text-primary transition-colors">{pkg.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{pkg.minGuests}–{pkg.maxGuests}</span>
          </div>
          {menuItems.length > 0 && (
            <div className="flex items-center gap-1">
              <span>{menuItems.length} items</span>
            </div>
          )}
          {pkg.includesDecoration && (
            <Badge variant="outline" className="text-xs">Decor included</Badge>
          )}
        </div>
        <div className="mt-auto pt-3">
          <Button
            variant="outline"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            data-testid={`button-view-package-${pkg.id}`}
          >
            View Details <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default PackageCard;
