import { serviceTypes } from "@/data/mockData";
import { Check } from "lucide-react";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";
import { SafeImage } from "./SafeImage";

const OurServices = () => {
  return (
    <section className="py-20 bg-accent/30">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Our <span className="text-primary">Service Offerings</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From intimate home gatherings to grand celebrations, we have the perfect catering solution for every occasion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {serviceTypes.map((service) => (
            <div 
              key={service.id} 
              className="bg-background rounded-3xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all flex flex-col"
              data-testid={`card-service-${service.id}`}
            >
              <div className="w-full h-48 overflow-hidden">
                <SafeImage
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8">
              <h3 className="text-2xl font-display font-bold mb-3">{service.name}</h3>
              <p className="text-muted-foreground mb-6 flex-grow">{service.description}</p>
              
              <ul className="space-y-3 mb-8">
                {service.features?.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button asChild className="w-full rounded-xl" data-testid={`button-explore-${service.id}`}>
                <Link to={`/packages?service=${service.id}`}>Explore {service.name}</Link>
              </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurServices;
