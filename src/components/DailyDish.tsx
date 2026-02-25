import { useQuery } from "@tanstack/react-query";
import { Leaf, Drumstick, Gift, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/SafeImage";

const DailyDish = () => {
  const { data: dish, isLoading } = useQuery<any>({
    queryKey: ["/api/public/daily-dish"],
    refetchInterval: 60000,
  });

  if (isLoading || !dish) return null;

  return (
    <section className="py-12 bg-gradient-to-r from-amber-50 via-orange-50 to-red-50">
      <div className="container max-w-4xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Gift className="h-5 w-5 text-primary" />
          <h2 className="text-2xl md:text-3xl font-display font-bold text-center">
            Today's <span className="text-primary">Complimentary Dish</span>
          </h2>
          <Sparkles className="h-5 w-5 text-amber-500" />
        </div>
        <p className="text-center text-muted-foreground mb-8 text-sm">
          Order any catering package today and get this dish free with your order!
        </p>

        <div className="bg-card rounded-2xl border shadow-sm overflow-hidden" data-testid="card-daily-dish">
          <div className="flex flex-col md:flex-row">
            {dish.image ? (
              <div className="md:w-2/5 h-48 md:h-auto">
                <SafeImage
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  data-testid="img-daily-dish"
                />
              </div>
            ) : (
              <div className="md:w-2/5 h-48 md:h-auto bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                <Gift className="h-16 w-16 text-primary/30" />
              </div>
            )}
            <div className="flex-1 p-6 md:p-8 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-3">
                <Badge className={dish.isVeg ? "bg-green-600 text-white" : "bg-red-600 text-white"}>
                  {dish.isVeg ? <Leaf className="h-3 w-3 mr-1" /> : <Drumstick className="h-3 w-3 mr-1" />}
                  {dish.isVeg ? "Veg" : "Non-Veg"}
                </Badge>
                <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
                  FREE
                </Badge>
              </div>
              <h3 className="text-xl md:text-2xl font-display font-bold mb-2" data-testid="text-daily-dish-name">
                {dish.name}
              </h3>
              <p className="text-muted-foreground text-sm" data-testid="text-daily-dish-desc">
                {dish.description}
              </p>
              <p className="text-xs text-muted-foreground mt-4">
                Updated: {new Date(dish.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DailyDish;
