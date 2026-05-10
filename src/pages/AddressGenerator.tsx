import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { MapPin, Copy, RefreshCw, Check, Download, ChevronsUpDown } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { exportToJSON, exportToCSV } from "@/lib/export";
import { cn } from "@/lib/utils";

interface Address {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "Ahmed", "Fatima", "Wei", "Yuki", "Carlos", "Maria", "Hans", "Anna", "Ivan", "Olga"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Kim", "Lee", "Chen", "Wang", "Singh", "Kumar", "Ali", "Khan", "Müller", "Schmidt"];
const streets = ["Main St", "Oak Ave", "Maple Dr", "Cedar Ln", "Pine Rd", "Elm St", "Washington Blvd", "Park Ave", "High St", "King St", "Queen St", "Market St"];

interface CountryInfo {
  name: string;
  flag: string;
  cities: string[];
  states: string[];
  zipFormat: string;
  phoneFormat: string;
}

const countryData: Record<string, CountryInfo> = {
  // North America
  US: { name: "United States", flag: "🇺🇸", cities: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"], states: ["NY", "CA", "IL", "TX", "AZ"], zipFormat: "#####", phoneFormat: "+1 (###) ###-####" },
  CA: { name: "Canada", flag: "🇨🇦", cities: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa"], states: ["ON", "BC", "QC", "AB", "ON"], zipFormat: "A#A #A#", phoneFormat: "+1 (###) ###-####" },
  MX: { name: "Mexico", flag: "🇲🇽", cities: ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana"], states: ["CDMX", "JAL", "NL", "PUE", "BC"], zipFormat: "#####", phoneFormat: "+52 ## #### ####" },
  
  // Europe
  UK: { name: "United Kingdom", flag: "🇬🇧", cities: ["London", "Manchester", "Birmingham", "Leeds", "Glasgow"], states: ["England", "England", "England", "England", "Scotland"], zipFormat: "AA## #AA", phoneFormat: "+44 #### ######" },
  DE: { name: "Germany", flag: "🇩🇪", cities: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne"], states: ["Berlin", "Bavaria", "Hamburg", "Hesse", "NRW"], zipFormat: "#####", phoneFormat: "+49 ### #######" },
  FR: { name: "France", flag: "🇫🇷", cities: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice"], states: ["Île-de-France", "PACA", "Auvergne-RA", "Occitanie", "PACA"], zipFormat: "#####", phoneFormat: "+33 # ## ## ## ##" },
  IT: { name: "Italy", flag: "🇮🇹", cities: ["Rome", "Milan", "Naples", "Turin", "Florence"], states: ["Lazio", "Lombardy", "Campania", "Piedmont", "Tuscany"], zipFormat: "#####", phoneFormat: "+39 ### ### ####" },
  ES: { name: "Spain", flag: "🇪🇸", cities: ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza"], states: ["Madrid", "Catalonia", "Valencia", "Andalusia", "Aragon"], zipFormat: "#####", phoneFormat: "+34 ### ### ###" },
  PT: { name: "Portugal", flag: "🇵🇹", cities: ["Lisbon", "Porto", "Braga", "Coimbra", "Faro"], states: ["Lisboa", "Porto", "Braga", "Coimbra", "Faro"], zipFormat: "####-###", phoneFormat: "+351 ### ### ###" },
  NL: { name: "Netherlands", flag: "🇳🇱", cities: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven"], states: ["North Holland", "South Holland", "South Holland", "Utrecht", "North Brabant"], zipFormat: "#### AA", phoneFormat: "+31 # ########" },
  BE: { name: "Belgium", flag: "🇧🇪", cities: ["Brussels", "Antwerp", "Ghent", "Bruges", "Liège"], states: ["Brussels", "Antwerp", "East Flanders", "West Flanders", "Liège"], zipFormat: "####", phoneFormat: "+32 ### ## ## ##" },
  CH: { name: "Switzerland", flag: "🇨🇭", cities: ["Zurich", "Geneva", "Basel", "Bern", "Lausanne"], states: ["Zurich", "Geneva", "Basel-Stadt", "Bern", "Vaud"], zipFormat: "####", phoneFormat: "+41 ## ### ## ##" },
  AT: { name: "Austria", flag: "🇦🇹", cities: ["Vienna", "Graz", "Linz", "Salzburg", "Innsbruck"], states: ["Vienna", "Styria", "Upper Austria", "Salzburg", "Tyrol"], zipFormat: "####", phoneFormat: "+43 ### #######" },
  SE: { name: "Sweden", flag: "🇸🇪", cities: ["Stockholm", "Gothenburg", "Malmö", "Uppsala", "Västerås"], states: ["Stockholm", "Västra Götaland", "Skåne", "Uppsala", "Västmanland"], zipFormat: "### ##", phoneFormat: "+46 ## ### ## ##" },
  NO: { name: "Norway", flag: "🇳🇴", cities: ["Oslo", "Bergen", "Trondheim", "Stavanger", "Drammen"], states: ["Oslo", "Vestland", "Trøndelag", "Rogaland", "Viken"], zipFormat: "####", phoneFormat: "+47 ### ## ###" },
  DK: { name: "Denmark", flag: "🇩🇰", cities: ["Copenhagen", "Aarhus", "Odense", "Aalborg", "Esbjerg"], states: ["Capital Region", "Central Denmark", "Southern Denmark", "North Denmark", "Southern Denmark"], zipFormat: "####", phoneFormat: "+45 ## ## ## ##" },
  FI: { name: "Finland", flag: "🇫🇮", cities: ["Helsinki", "Espoo", "Tampere", "Vantaa", "Oulu"], states: ["Uusimaa", "Uusimaa", "Pirkanmaa", "Uusimaa", "North Ostrobothnia"], zipFormat: "#####", phoneFormat: "+358 ## ### ####" },
  PL: { name: "Poland", flag: "🇵🇱", cities: ["Warsaw", "Kraków", "Łódź", "Wrocław", "Poznań"], states: ["Masovian", "Lesser Poland", "Łódź", "Lower Silesian", "Greater Poland"], zipFormat: "##-###", phoneFormat: "+48 ### ### ###" },
  CZ: { name: "Czech Republic", flag: "🇨🇿", cities: ["Prague", "Brno", "Ostrava", "Plzeň", "Liberec"], states: ["Prague", "South Moravian", "Moravian-Silesian", "Plzeň", "Liberec"], zipFormat: "### ##", phoneFormat: "+420 ### ### ###" },
  GR: { name: "Greece", flag: "🇬🇷", cities: ["Athens", "Thessaloniki", "Patras", "Heraklion", "Larissa"], states: ["Attica", "Central Macedonia", "Western Greece", "Crete", "Thessaly"], zipFormat: "### ##", phoneFormat: "+30 ### ### ####" },
  IE: { name: "Ireland", flag: "🇮🇪", cities: ["Dublin", "Cork", "Limerick", "Galway", "Waterford"], states: ["Dublin", "Cork", "Limerick", "Galway", "Waterford"], zipFormat: "A## A#A#", phoneFormat: "+353 ## ### ####" },
  RU: { name: "Russia", flag: "🇷🇺", cities: ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg", "Kazan"], states: ["Moscow", "Saint Petersburg", "Novosibirsk Oblast", "Sverdlovsk Oblast", "Tatarstan"], zipFormat: "######", phoneFormat: "+7 ### ###-##-##" },
  UA: { name: "Ukraine", flag: "🇺🇦", cities: ["Kyiv", "Kharkiv", "Odesa", "Dnipro", "Lviv"], states: ["Kyiv", "Kharkiv Oblast", "Odesa Oblast", "Dnipropetrovsk Oblast", "Lviv Oblast"], zipFormat: "#####", phoneFormat: "+380 ## ### ## ##" },
  RO: { name: "Romania", flag: "🇷🇴", cities: ["Bucharest", "Cluj-Napoca", "Timișoara", "Iași", "Constanța"], states: ["Bucharest", "Cluj", "Timiș", "Iași", "Constanța"], zipFormat: "######", phoneFormat: "+40 ### ### ###" },
  HU: { name: "Hungary", flag: "🇭🇺", cities: ["Budapest", "Debrecen", "Szeged", "Miskolc", "Pécs"], states: ["Budapest", "Hajdú-Bihar", "Csongrád-Csanád", "Borsod-Abaúj-Zemplén", "Baranya"], zipFormat: "####", phoneFormat: "+36 ## ### ####" },
  
  // Asia
  JP: { name: "Japan", flag: "🇯🇵", cities: ["Tokyo", "Osaka", "Nagoya", "Sapporo", "Fukuoka"], states: ["Tokyo", "Osaka", "Aichi", "Hokkaido", "Fukuoka"], zipFormat: "###-####", phoneFormat: "+81 ##-####-####" },
  CN: { name: "China", flag: "🇨🇳", cities: ["Beijing", "Shanghai", "Guangzhou", "Shenzhen", "Chengdu"], states: ["Beijing", "Shanghai", "Guangdong", "Guangdong", "Sichuan"], zipFormat: "######", phoneFormat: "+86 ### #### ####" },
  KR: { name: "South Korea", flag: "🇰🇷", cities: ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon"], states: ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon"], zipFormat: "#####", phoneFormat: "+82 ##-####-####" },
  IN: { name: "India", flag: "🇮🇳", cities: ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"], states: ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Tamil Nadu"], zipFormat: "######", phoneFormat: "+91 ##### #####" },
  PK: { name: "Pakistan", flag: "🇵🇰", cities: ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad"], states: ["Sindh", "Punjab", "Islamabad", "Punjab", "Punjab"], zipFormat: "#####", phoneFormat: "+92 ### #######" },
  BD: { name: "Bangladesh", flag: "🇧🇩", cities: ["Dhaka", "Chittagong", "Khulna", "Rajshahi", "Sylhet"], states: ["Dhaka", "Chittagong", "Khulna", "Rajshahi", "Sylhet"], zipFormat: "####", phoneFormat: "+880 #### ######" },
  ID: { name: "Indonesia", flag: "🇮🇩", cities: ["Jakarta", "Surabaya", "Bandung", "Medan", "Semarang"], states: ["Jakarta", "East Java", "West Java", "North Sumatra", "Central Java"], zipFormat: "#####", phoneFormat: "+62 ### ### ####" },
  MY: { name: "Malaysia", flag: "🇲🇾", cities: ["Kuala Lumpur", "George Town", "Johor Bahru", "Ipoh", "Malacca"], states: ["Kuala Lumpur", "Penang", "Johor", "Perak", "Malacca"], zipFormat: "#####", phoneFormat: "+60 ##-### ####" },
  SG: { name: "Singapore", flag: "🇸🇬", cities: ["Singapore", "Jurong", "Woodlands", "Tampines", "Bedok"], states: ["Central", "West", "North", "East", "East"], zipFormat: "######", phoneFormat: "+65 #### ####" },
  TH: { name: "Thailand", flag: "🇹🇭", cities: ["Bangkok", "Chiang Mai", "Phuket", "Pattaya", "Nakhon Ratchasima"], states: ["Bangkok", "Chiang Mai", "Phuket", "Chonburi", "Nakhon Ratchasima"], zipFormat: "#####", phoneFormat: "+66 ## ### ####" },
  VN: { name: "Vietnam", flag: "🇻🇳", cities: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Hai Phong", "Can Tho"], states: ["Ho Chi Minh", "Hanoi", "Da Nang", "Hai Phong", "Can Tho"], zipFormat: "######", phoneFormat: "+84 ### ### ###" },
  PH: { name: "Philippines", flag: "🇵🇭", cities: ["Manila", "Quezon City", "Davao", "Cebu", "Zamboanga"], states: ["Metro Manila", "Metro Manila", "Davao del Sur", "Cebu", "Zamboanga del Sur"], zipFormat: "####", phoneFormat: "+63 ### ### ####" },
  TW: { name: "Taiwan", flag: "🇹🇼", cities: ["Taipei", "Kaohsiung", "Taichung", "Tainan", "Hsinchu"], states: ["Taipei", "Kaohsiung", "Taichung", "Tainan", "Hsinchu"], zipFormat: "###", phoneFormat: "+886 #-####-####" },
  HK: { name: "Hong Kong SAR China", flag: "🇭🇰", cities: ["Central", "Kowloon", "Tsuen Wan", "Sha Tin", "Tuen Mun"], states: ["Hong Kong Island", "Kowloon", "New Territories", "New Territories", "New Territories"], zipFormat: "", phoneFormat: "+852 #### ####" },
  MO: { name: "Macao SAR China", flag: "🇲🇴", cities: ["Macao", "Taipa", "Coloane", "Cotai", "São Lourenço"], states: ["Macao Peninsula", "Taipa", "Coloane", "Cotai", "Macao Peninsula"], zipFormat: "", phoneFormat: "+853 #### ####" },
  
  // Middle East
  AE: { name: "UAE", flag: "🇦🇪", cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah"], states: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah"], zipFormat: "", phoneFormat: "+971 ## ### ####" },
  SA: { name: "Saudi Arabia", flag: "🇸🇦", cities: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam"], states: ["Riyadh", "Makkah", "Makkah", "Medina", "Eastern"], zipFormat: "#####", phoneFormat: "+966 ## ### ####" },
  IL: { name: "Israel", flag: "🇮🇱", cities: ["Tel Aviv", "Jerusalem", "Haifa", "Rishon LeZion", "Petah Tikva"], states: ["Tel Aviv", "Jerusalem", "Haifa", "Central", "Central"], zipFormat: "#######", phoneFormat: "+972 ##-###-####" },
  TR: { name: "Turkey", flag: "🇹🇷", cities: ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya"], states: ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya"], zipFormat: "#####", phoneFormat: "+90 ### ### ## ##" },
  IR: { name: "Iran", flag: "🇮🇷", cities: ["Tehran", "Mashhad", "Isfahan", "Tabriz", "Shiraz"], states: ["Tehran", "Razavi Khorasan", "Isfahan", "East Azerbaijan", "Fars"], zipFormat: "##########", phoneFormat: "+98 ### ### ####" },
  QA: { name: "Qatar", flag: "🇶🇦", cities: ["Doha", "Al Wakrah", "Al Khor", "Umm Salal", "Al Rayyan"], states: ["Doha", "Al Wakrah", "Al Khor", "Umm Salal", "Al Rayyan"], zipFormat: "", phoneFormat: "+974 #### ####" },
  KW: { name: "Kuwait", flag: "🇰🇼", cities: ["Kuwait City", "Hawalli", "Salmiya", "Farwaniya", "Fahaheel"], states: ["Capital", "Hawalli", "Hawalli", "Farwaniya", "Ahmadi"], zipFormat: "#####", phoneFormat: "+965 #### ####" },
  
  // Oceania
  AU: { name: "Australia", flag: "🇦🇺", cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"], states: ["NSW", "VIC", "QLD", "WA", "SA"], zipFormat: "####", phoneFormat: "+61 # #### ####" },
  NZ: { name: "New Zealand", flag: "🇳🇿", cities: ["Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga"], states: ["Auckland", "Wellington", "Canterbury", "Waikato", "Bay of Plenty"], zipFormat: "####", phoneFormat: "+64 ## ### ####" },
  
  // South America
  BR: { name: "Brazil", flag: "🇧🇷", cities: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza"], states: ["São Paulo", "Rio de Janeiro", "Federal District", "Bahia", "Ceará"], zipFormat: "#####-###", phoneFormat: "+55 ## #####-####" },
  AR: { name: "Argentina", flag: "🇦🇷", cities: ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "La Plata"], states: ["Buenos Aires", "Córdoba", "Santa Fe", "Mendoza", "Buenos Aires"], zipFormat: "A####AAA", phoneFormat: "+54 ## ####-####" },
  CL: { name: "Chile", flag: "🇨🇱", cities: ["Santiago", "Valparaíso", "Concepción", "La Serena", "Antofagasta"], states: ["Santiago Metropolitan", "Valparaíso", "Biobío", "Coquimbo", "Antofagasta"], zipFormat: "#######", phoneFormat: "+56 # #### ####" },
  CO: { name: "Colombia", flag: "🇨🇴", cities: ["Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena"], states: ["Cundinamarca", "Antioquia", "Valle del Cauca", "Atlántico", "Bolívar"], zipFormat: "######", phoneFormat: "+57 ### ### ####" },
  PE: { name: "Peru", flag: "🇵🇪", cities: ["Lima", "Arequipa", "Trujillo", "Chiclayo", "Piura"], states: ["Lima", "Arequipa", "La Libertad", "Lambayeque", "Piura"], zipFormat: "#####", phoneFormat: "+51 ### ### ###" },
  VE: { name: "Venezuela", flag: "🇻🇪", cities: ["Caracas", "Maracaibo", "Valencia", "Barquisimeto", "Maracay"], states: ["Capital District", "Zulia", "Carabobo", "Lara", "Aragua"], zipFormat: "####", phoneFormat: "+58 ### ### ####" },
  EC: { name: "Ecuador", flag: "🇪🇨", cities: ["Quito", "Guayaquil", "Cuenca", "Santo Domingo", "Machala"], states: ["Pichincha", "Guayas", "Azuay", "Santo Domingo", "El Oro"], zipFormat: "######", phoneFormat: "+593 ## ### ####" },
  
  // Africa
  ZA: { name: "South Africa", flag: "🇿🇦", cities: ["Johannesburg", "Cape Town", "Durban", "Pretoria", "Port Elizabeth"], states: ["Gauteng", "Western Cape", "KwaZulu-Natal", "Gauteng", "Eastern Cape"], zipFormat: "####", phoneFormat: "+27 ## ### ####" },
  EG: { name: "Egypt", flag: "🇪🇬", cities: ["Cairo", "Alexandria", "Giza", "Shubra El Kheima", "Port Said"], states: ["Cairo", "Alexandria", "Giza", "Qalyubia", "Port Said"], zipFormat: "#####", phoneFormat: "+20 ### ### ####" },
  NG: { name: "Nigeria", flag: "🇳🇬", cities: ["Lagos", "Kano", "Ibadan", "Abuja", "Port Harcourt"], states: ["Lagos", "Kano", "Oyo", "FCT", "Rivers"], zipFormat: "######", phoneFormat: "+234 ### ### ####" },
  KE: { name: "Kenya", flag: "🇰🇪", cities: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"], states: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Uasin Gishu"], zipFormat: "#####", phoneFormat: "+254 ### ######" },
  MA: { name: "Morocco", flag: "🇲🇦", cities: ["Casablanca", "Rabat", "Marrakech", "Fes", "Tangier"], states: ["Casablanca-Settat", "Rabat-Salé-Kénitra", "Marrakech-Safi", "Fès-Meknès", "Tanger-Tétouan-Al Hoceïma"], zipFormat: "#####", phoneFormat: "+212 ### ######" },
  GH: { name: "Ghana", flag: "🇬🇭", cities: ["Accra", "Kumasi", "Tamale", "Takoradi", "Tema"], states: ["Greater Accra", "Ashanti", "Northern", "Western", "Greater Accra"], zipFormat: "", phoneFormat: "+233 ## ### ####" },
  TZ: { name: "Tanzania", flag: "🇹🇿", cities: ["Dar es Salaam", "Mwanza", "Arusha", "Dodoma", "Mbeya"], states: ["Dar es Salaam", "Mwanza", "Arusha", "Dodoma", "Mbeya"], zipFormat: "", phoneFormat: "+255 ### ### ###" },
  ET: { name: "Ethiopia", flag: "🇪🇹", cities: ["Addis Ababa", "Dire Dawa", "Mekelle", "Gondar", "Hawassa"], states: ["Addis Ababa", "Dire Dawa", "Tigray", "Amhara", "Sidama"], zipFormat: "####", phoneFormat: "+251 ## ### ####" },
};

const AddressGenerator = () => {
  const { toast } = useToast();
  const [country, setCountry] = useState("US");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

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
      zip: data.zipFormat ? generateZip(data.zipFormat) : "",
      country: data.name,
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

  const selectedCountry = countryData[country];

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
                <Label>Country ({Object.keys(countryData).length} available)</Label>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between bg-background/50"
                    >
                      {selectedCountry ? (
                        <span>{selectedCountry.flag} {selectedCountry.name}</span>
                      ) : (
                        "Select country..."
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 bg-popover" align="start">
                    <Command>
                      <CommandInput placeholder="Search country..." />
                      <CommandList className="max-h-60">
                        <CommandEmpty>No country found.</CommandEmpty>
                        <CommandGroup>
                          {Object.entries(countryData).map(([code, data]) => (
                            <CommandItem
                              key={code}
                              value={`${data.name} ${code}`}
                              onSelect={() => {
                                setCountry(code);
                                setOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  country === code ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {data.flag} {data.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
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
