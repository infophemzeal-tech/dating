import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const NIGERIAN_CITIES = [
  "Lekki, Lagos", "Victoria Island, Lagos", "Ikeja, Lagos", "Ikoyi, Lagos", "Surulere, Lagos",
  "Wuse, Abuja", "Maitama, Abuja", "Garki, Abuja", "Asokoro, Abuja",
  "GRA, Port Harcourt", "Trans Amadi, Port Harcourt",
  "Bodija, Ibadan", "Ring Road, Ibadan",
  "Independence Layout, Enugu", "New Haven, Enugu",
  "Sapele Road, Benin City",
  "Alalubosa, Ibadan",
  "GRA, Ilorin",
];

const AFRICAN_CITIES = [
  "Accra, Ghana", "Kumasi, Ghana",
  "Nairobi, Kenya", "Mombasa, Kenya",
  "Johannesburg, South Africa", "Cape Town, South Africa",
  "Dar es Salaam, Tanzania",
  "Kigali, Rwanda",
  "Kampala, Uganda",
  "Addis Ababa, Ethiopia",
];

const ALL_CITIES = [...NIGERIAN_CITIES, ...AFRICAN_CITIES];

interface CityEditDialogProps {
  currentCity: string;
  onCityChange: (city: string) => void;
  children: React.ReactNode;
}

const CityEditDialog = ({ currentCity, onCityChange, children }: CityEditDialogProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = ALL_CITIES.filter((c) =>
    c.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (city: string) => {
    onCityChange(city);
    setOpen(false);
    setSearch("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif">Update Location</DialogTitle>
        </DialogHeader>
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search cities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="max-h-64 overflow-y-auto space-y-1">
          {filtered.map((city) => (
            <button
              key={city}
              onClick={() => handleSelect(city)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-200 flex items-center gap-2 ${
                city === currentCity
                  ? "bg-primary/10 text-primary font-medium"
                  : "hover:bg-muted text-foreground"
              }`}
            >
              <MapPin className="w-4 h-4 flex-shrink-0" />
              {city}
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No cities found</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CityEditDialog;
