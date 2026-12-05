import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Pencil } from "lucide-react";
import type { City } from "../../../shared/schema";

const AdminLocations = () => {
  const queryClient = useQueryClient();
  const { data: rawCities, isLoading } = useQuery<City[]>({ queryKey: ["/api/cities"] });
  const cities = rawCities ?? [];

  const [open, setOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/cities", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/cities"] }); resetForm(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; [k: string]: unknown }) => apiRequest("PATCH", `/api/cities/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/cities"] }); resetForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/cities/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/cities"] }),
  });

  const resetForm = () => { setOpen(false); setEditingCity(null); setName(""); setSlug(""); };

  const handleEdit = (city: City) => {
    setEditingCity(city);
    setName(city.name);
    setSlug(city.slug);
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCity) {
      updateMutation.mutate({ id: editingCity.id, name, slug });
    } else {
      createMutation.mutate({ name, slug, active: true });
    }
  };

  if (isLoading) return <div className="text-muted-foreground">Loading locations...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold" data-testid="text-locations-title">Manage Locations</h1>
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-location"><Plus className="h-4 w-4 mr-2" /> Add Location</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCity ? "Edit Location" : "Add New Location"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="city-name">City Name</Label>
                <Input id="city-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Mumbai" required data-testid="input-city-name" />
              </div>
              <div>
                <Label htmlFor="city-slug">Slug</Label>
                <Input id="city-slug" value={slug} onChange={e => setSlug(e.target.value)} placeholder="e.g. mumbai" required data-testid="input-city-slug" />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-location">
                {editingCity ? "Update" : "Add"} Location
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cities.map((city: City) => (
          <div key={city.id} className="bg-background rounded-2xl border border-border p-6 flex items-center justify-between" data-testid={`card-city-${city.id}`}>
            <div>
              <p className="font-semibold text-lg">{city.name}</p>
              <p className="text-sm text-muted-foreground">{city.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={city.active}
                onCheckedChange={(active) => updateMutation.mutate({ id: city.id, active })}
                data-testid={`switch-city-${city.id}`}
              />
              <Button variant="ghost" size="icon" onClick={() => handleEdit(city)} data-testid={`button-edit-city-${city.id}`}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(city.id)} data-testid={`button-delete-city-${city.id}`}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminLocations;
