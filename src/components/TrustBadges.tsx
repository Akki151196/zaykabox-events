import { Shield, Award, Utensils, Star } from "lucide-react";

const badges = [
  {
    icon: Shield,
    label: "FSSAI Certified",
    description: "Food safety compliant",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    icon: Award,
    label: "Hygiene Assured",
    description: "Premium quality standards",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: Utensils,
    label: "500+ Events",
    description: "Successfully catered",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    icon: Star,
    label: "4.9 Rating",
    description: "Customer satisfaction",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const TrustBadges = () => (
  <section className="py-12 bg-background border-y border-border" data-testid="section-trust-badges">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {badges.map((badge) => (
          <div
            key={badge.label}
            className="flex items-center gap-3 p-4 rounded-xl hover:shadow-md transition-shadow"
            data-testid={`badge-${badge.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <div className={`${badge.bg} ${badge.color} p-3 rounded-xl flex-shrink-0`}>
              <badge.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-sm">{badge.label}</p>
              <p className="text-xs text-muted-foreground">{badge.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustBadges;
