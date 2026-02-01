import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { MapPin, Copy, RefreshCw, Check, Download } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { exportToJSON, exportToCSV } from "@/lib/export";

interface Address {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"];
const streets = ["Main St", "Oak Ave", "Maple Dr", "Cedar Ln", "Pine Rd", "Elm St", "Washington Blvd", "Park Ave"];
const countryData: Record<string, { cities: string[], states: string[], zipFormat: string, phoneFormat: string }> = {
  US: { cities: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"], states: ["NY", "CA", "IL", "TX", "AZ"], zipFormat: "#####", phoneFormat: "+1 (###) ###-####" },
  UK: { cities: ["London", "Manchester", "Birmingham", "Leeds", "Glasgow"], states: ["England", "England", "England", "England", "Scotland"], zipFormat: "AA## #AA", phoneFormat: "+44 #### ######" },
  CA: { cities: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa"], states: ["ON", "BC", "QC", "AB", "ON"], zipFormat: "A#A #A#", phoneFormat: "+1 (###) ###-####" },
  DE: { cities: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne"], states: ["Berlin", "Bavaria", "Hamburg", "Hesse", "NRW"], zipFormat: "#####", phoneFormat: "+49 ### #######" },
  FR: { cities: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice"], states: ["Île-de-France", "PACA", "Auvergne-RA", "Occitanie", "PACA"], zipFormat: "#####", phoneFormat: "+33 # ## ## ## ##" },
  AU: { cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"], states: ["NSW", "VIC", "QLD", "WA", "SA"], zipFormat: "####", phoneFormat: "+61 # #### ####" },
};

const AddressGenerator = () => {
  const { toast } = useToast();
  const [country, setCountry] = useState("US");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generateZip = (format: string): string => {
    return format.split("").map(char => {
      if (char === "#") return Math.floor(Math.random() * 10).toString();
      if (char === "A") return String.fromCharCode(65 + Math.floor(Math.random() * 26));
      return char;
    }).join("");
  };

  const generatePhone = (format: string): string => {
    return format.split("").map(char => {
      if (char === "#") return Math.floor(Math.random() * 10).toString();
      return char;
    }).join("");
  };

  const generateAddress = (): Address => {
    const data = countryData[country];
    const cityIndex = Math.floor(Math.random() * data.cities.length);
    
    return {
      name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      street: `${Math.floor(Math.random() * 9000) + 100} ${streets[Math.floor(Math.random() * streets.length)]}`,
      city: data.cities[cityIndex],
      state: data.states[cityIndex],
      zip: generateZip(data.zipFormat),
      country: country,
      phone: generatePhone(data.phoneFormat)
    };
  };

  const handleGenerate = () => {
    const newAddresses = Array.from({ length: 5 }, () => generateAddress());
    setAddresses(newAddresses);
  };

  const handleCopy = async (index: number, address: Address) => {
    const text = `${address.name}\n${address.street}\n${address.city}, ${address.state} ${address.zip}\n${address.country}\n${address.phone}`;
    await navigator.clipboard.writeText(text);
    setCopied(index);
    toast({ title: "Copied!", description: "Address copied to clipboard" });
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Address <span className="text-gradient">Generator</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Generate realistic fake addresses with full details for any country. Perfect for testing forms and applications.
            </p>
          </div>

          {/* Generator Card */}
          <Card className="card-gradient border-glow mb-8">
            <CardHeader>
              <CardTitle>Generate Addresses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Country</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger className="bg-background/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">🇺🇸 United States</SelectItem>
                    <SelectItem value="UK">🇬🇧 United Kingdom</SelectItem>
                    <SelectItem value="CA">🇨🇦 Canada</SelectItem>
                    <SelectItem value="DE">🇩🇪 Germany</SelectItem>
                    <SelectItem value="FR">🇫🇷 France</SelectItem>
                    <SelectItem value="AU">🇦🇺 Australia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} className="w-full" size="lg">
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate Addresses
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {addresses.length > 0 && (
            <>
              <div className="flex gap-2 mb-4 justify-end">
                <Button variant="outline" size="sm" onClick={() => exportToJSON(addresses, "addresses")}>
                  <Download className="w-4 h-4 mr-2" />
                  Export JSON
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportToCSV(addresses, "addresses")}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((address, index) => (
                  <Card key={index} className="card-gradient border-glow">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold text-foreground">{address.name}</p>
                          <p className="text-muted-foreground">{address.street}</p>
                          <p className="text-muted-foreground">{address.city}, {address.state} {address.zip}</p>
                          <p className="text-muted-foreground">{address.country}</p>
                          <p className="text-muted-foreground">{address.phone}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleCopy(index, address)}>
                          {copied === index ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AddressGenerator;
