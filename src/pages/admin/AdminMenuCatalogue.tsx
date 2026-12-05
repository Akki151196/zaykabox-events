import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CrudManager } from "@/components/admin/CrudManager";
import type { MenuCategory } from "../../../shared/schema";

const AdminMenuCatalogue = () => {
  const { data: categories = [] } = useQuery<MenuCategory[]>({ queryKey: ["/api/menu-categories"] });
  const categoryOptions = useMemo(
    () => categories.map((c: MenuCategory) => ({ value: String(c.id), label: c.name })),
    [categories]
  );
  const categoryName = (id: unknown) => categories.find((c: MenuCategory) => String(c.id) === String(id))?.name || "—";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-display font-bold">Food Catalogue</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage menu categories, dishes, diet types and pricing units.</p>
      </div>
      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">Dishes</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>
        <TabsContent value="items" className="mt-6">
          <CrudManager
            title="Dishes"
            description="All prices and availability are controlled here and served by the backend."
            endpoint="/api/menu-items"
            searchKeys={["name", "description", "dietType"]}
            fields={[
              { name: "name", label: "Dish Name", required: true, placeholder: "Paneer Tikka" },
              { name: "categoryId", label: "Category", type: "select", options: categoryOptions, required: true },
              { name: "description", label: "Description", type: "textarea", placeholder: "Ingredients and preparation" },
              { name: "ingredients", label: "Ingredients", type: "textarea" },
              { name: "allergens", label: "Allergens", placeholder: "Dairy, gluten" },
              { name: "dietType", label: "Diet", type: "select", defaultValue: "veg", options: [
                { value: "veg", label: "Vegetarian" },
                { value: "nonveg", label: "Non-Vegetarian" },
                { value: "jain", label: "Jain" },
              ] },
              { name: "price", label: "Price (₹)", type: "number", defaultValue: 0 },
              { name: "pricingUnit", label: "Pricing Unit", type: "select", defaultValue: "per-person", options: [
                { value: "per-person", label: "Per Person" },
                { value: "per-plate", label: "Per Plate" },
                { value: "per-kg", label: "Per Kg" },
                { value: "per-serving", label: "Per Serving" },
                { value: "per-counter", label: "Per Counter" },
                { value: "fixed", label: "Fixed Price" },
              ] },
              { name: "minQuantity", label: "Minimum Quantity", type: "number", defaultValue: 1 },
              { name: "recommendedPerGuest", label: "Recommended Per Guest", type: "number", defaultValue: 1 },
              { name: "imageUrl", label: "Dish Image", type: "image" },
              { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
              { name: "available", label: "Available", type: "switch", defaultValue: true },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            columns={[
              { key: "name", label: "Dish" },
              { key: "categoryId", label: "Category", render: row => categoryName(row.categoryId) },
              { key: "dietType", label: "Diet", render: row => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.dietType === "veg" ? "bg-green-100 text-green-700" : row.dietType === "jain" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                  {row.dietType === "veg" ? "Veg" : row.dietType === "jain" ? "Jain" : "Non-Veg"}
                </span>
              ) },
              { key: "price", label: "Price", render: row => `₹${row.price} / ${row.pricingUnit}` },
              { key: "available", label: "Available" },
            ]}
          />
        </TabsContent>
        <TabsContent value="categories" className="mt-6">
          <CrudManager
            title="Categories"
            endpoint="/api/menu-categories"
            fields={[
              { name: "name", label: "Category Name", required: true },
              { name: "slug", label: "Slug", placeholder: "auto-generated if blank" },
              { name: "description", label: "Description", type: "textarea" },
              { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
              { name: "active", label: "Active", type: "switch", defaultValue: true },
            ]}
            columns={[
              { key: "name", label: "Category" },
              { key: "slug", label: "Slug" },
              { key: "sortOrder", label: "Order" },
              { key: "active", label: "Active" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminMenuCatalogue;
