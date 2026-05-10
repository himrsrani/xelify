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
  DZ: { name: "Algeria", flag: "🇩🇿", cities: ["Algiers", "Oran", "Constantine", "Annaba", "Blida"], states: ["Algiers", "Oran", "Constantine", "Annaba", "Blida"], zipFormat: "#####", phoneFormat: "+213 ### ## ## ##" },
  TN: { name: "Tunisia", flag: "🇹🇳", cities: ["Tunis", "Sfax", "Sousse", "Kairouan", "Bizerte"], states: ["Tunis", "Sfax", "Sousse", "Kairouan", "Bizerte"], zipFormat: "####", phoneFormat: "+216 ## ### ###" },
  LY: { name: "Libya", flag: "🇱🇾", cities: ["Tripoli", "Benghazi", "Misrata", "Tobruk", "Sabha"], states: ["Tripoli", "Benghazi", "Misrata", "Tobruk", "Sabha"], zipFormat: "", phoneFormat: "+218 ## ### ####" },
  SN: { name: "Senegal", flag: "🇸🇳", cities: ["Dakar", "Thiès", "Kaolack", "Saint-Louis", "Touba"], states: ["Dakar", "Thiès", "Kaolack", "Saint-Louis", "Diourbel"], zipFormat: "#####", phoneFormat: "+221 ## ### ## ##" },
  CI: { name: "Côte d'Ivoire", flag: "🇨🇮", cities: ["Abidjan", "Bouaké", "Daloa", "Yamoussoukro", "San-Pédro"], states: ["Lagunes", "Vallée du Bandama", "Sassandra-Marahoué", "Lacs", "Bas-Sassandra"], zipFormat: "", phoneFormat: "+225 ## ## ## ## ##" },
  CM: { name: "Cameroon", flag: "🇨🇲", cities: ["Douala", "Yaoundé", "Garoua", "Bamenda", "Maroua"], states: ["Littoral", "Centre", "North", "Northwest", "Far North"], zipFormat: "", phoneFormat: "+237 ## ## ## ##" },
  UG: { name: "Uganda", flag: "🇺🇬", cities: ["Kampala", "Gulu", "Lira", "Mbarara", "Jinja"], states: ["Central", "Northern", "Northern", "Western", "Eastern"], zipFormat: "", phoneFormat: "+256 ### ######" },
  RW: { name: "Rwanda", flag: "🇷🇼", cities: ["Kigali", "Butare", "Gitarama", "Ruhengeri", "Gisenyi"], states: ["Kigali", "Southern", "Southern", "Northern", "Western"], zipFormat: "", phoneFormat: "+250 ### ### ###" },
  AO: { name: "Angola", flag: "🇦🇴", cities: ["Luanda", "Huambo", "Lobito", "Benguela", "Lubango"], states: ["Luanda", "Huambo", "Benguela", "Benguela", "Huíla"], zipFormat: "", phoneFormat: "+244 ### ### ###" },
  MZ: { name: "Mozambique", flag: "🇲🇿", cities: ["Maputo", "Matola", "Beira", "Nampula", "Chimoio"], states: ["Maputo City", "Maputo", "Sofala", "Nampula", "Manica"], zipFormat: "####", phoneFormat: "+258 ## ### ####" },
  ZW: { name: "Zimbabwe", flag: "🇿🇼", cities: ["Harare", "Bulawayo", "Chitungwiza", "Mutare", "Gweru"], states: ["Harare", "Bulawayo", "Harare", "Manicaland", "Midlands"], zipFormat: "", phoneFormat: "+263 ## ### ####" },
  SD: { name: "Sudan", flag: "🇸🇩", cities: ["Khartoum", "Omdurman", "Port Sudan", "Kassala", "El Obeid"], states: ["Khartoum", "Khartoum", "Red Sea", "Kassala", "North Kordofan"], zipFormat: "#####", phoneFormat: "+249 ### ######" },
  // Middle East additions
  JO: { name: "Jordan", flag: "🇯🇴", cities: ["Amman", "Zarqa", "Irbid", "Aqaba", "Mafraq"], states: ["Amman", "Zarqa", "Irbid", "Aqaba", "Mafraq"], zipFormat: "#####", phoneFormat: "+962 # #### ####" },
  LB: { name: "Lebanon", flag: "🇱🇧", cities: ["Beirut", "Tripoli", "Sidon", "Tyre", "Zahlé"], states: ["Beirut", "North", "South", "South", "Beqaa"], zipFormat: "#####", phoneFormat: "+961 # ### ###" },
  SY: { name: "Syria", flag: "🇸🇾", cities: ["Damascus", "Aleppo", "Homs", "Latakia", "Hama"], states: ["Damascus", "Aleppo", "Homs", "Latakia", "Hama"], zipFormat: "", phoneFormat: "+963 ## ### ####" },
  IQ: { name: "Iraq", flag: "🇮🇶", cities: ["Baghdad", "Basra", "Mosul", "Erbil", "Najaf"], states: ["Baghdad", "Basra", "Nineveh", "Erbil", "Najaf"], zipFormat: "#####", phoneFormat: "+964 ### ### ####" },
  YE: { name: "Yemen", flag: "🇾🇪", cities: ["Sana'a", "Aden", "Taiz", "Hodeidah", "Mukalla"], states: ["Sana'a", "Aden", "Taiz", "Al Hudaydah", "Hadhramaut"], zipFormat: "", phoneFormat: "+967 # ### ###" },
  OM: { name: "Oman", flag: "🇴🇲", cities: ["Muscat", "Salalah", "Sohar", "Nizwa", "Sur"], states: ["Muscat", "Dhofar", "Al Batinah North", "Ad Dakhiliyah", "Ash Sharqiyah South"], zipFormat: "###", phoneFormat: "+968 #### ####" },
  BH: { name: "Bahrain", flag: "🇧🇭", cities: ["Manama", "Riffa", "Muharraq", "Hamad Town", "Isa Town"], states: ["Capital", "Southern", "Muharraq", "Northern", "Capital"], zipFormat: "###", phoneFormat: "+973 #### ####" },
  PS: { name: "Palestine", flag: "🇵🇸", cities: ["Gaza", "Ramallah", "Hebron", "Nablus", "Bethlehem"], states: ["Gaza", "Ramallah", "Hebron", "Nablus", "Bethlehem"], zipFormat: "", phoneFormat: "+970 ## ### ####" },
  // Asia additions
  KZ: { name: "Kazakhstan", flag: "🇰🇿", cities: ["Almaty", "Astana", "Shymkent", "Karaganda", "Aktobe"], states: ["Almaty", "Astana", "Shymkent", "Karaganda", "Aktobe"], zipFormat: "######", phoneFormat: "+7 ### ### ## ##" },
  UZ: { name: "Uzbekistan", flag: "🇺🇿", cities: ["Tashkent", "Samarkand", "Bukhara", "Andijan", "Namangan"], states: ["Tashkent", "Samarqand", "Bukhara", "Andijan", "Namangan"], zipFormat: "######", phoneFormat: "+998 ## ### ## ##" },
  AF: { name: "Afghanistan", flag: "🇦🇫", cities: ["Kabul", "Kandahar", "Herat", "Mazar-i-Sharif", "Jalalabad"], states: ["Kabul", "Kandahar", "Herat", "Balkh", "Nangarhar"], zipFormat: "####", phoneFormat: "+93 ## ### ####" },
  LK: { name: "Sri Lanka", flag: "🇱🇰", cities: ["Colombo", "Kandy", "Galle", "Jaffna", "Negombo"], states: ["Western", "Central", "Southern", "Northern", "Western"], zipFormat: "#####", phoneFormat: "+94 ## ### ####" },
  NP: { name: "Nepal", flag: "🇳🇵", cities: ["Kathmandu", "Pokhara", "Lalitpur", "Biratnagar", "Bharatpur"], states: ["Bagmati", "Gandaki", "Bagmati", "Koshi", "Bagmati"], zipFormat: "#####", phoneFormat: "+977 ##-#######" },
  MM: { name: "Myanmar", flag: "🇲🇲", cities: ["Yangon", "Mandalay", "Naypyidaw", "Mawlamyine", "Bago"], states: ["Yangon", "Mandalay", "Naypyidaw", "Mon", "Bago"], zipFormat: "#####", phoneFormat: "+95 # ### ####" },
  KH: { name: "Cambodia", flag: "🇰🇭", cities: ["Phnom Penh", "Siem Reap", "Battambang", "Sihanoukville", "Poipet"], states: ["Phnom Penh", "Siem Reap", "Battambang", "Preah Sihanouk", "Banteay Meanchey"], zipFormat: "#####", phoneFormat: "+855 ## ### ###" },
  // Europe additions
  CH_LI: { name: "Liechtenstein", flag: "🇱🇮", cities: ["Vaduz", "Schaan", "Triesen", "Balzers", "Eschen"], states: ["Vaduz", "Schaan", "Triesen", "Balzers", "Eschen"], zipFormat: "####", phoneFormat: "+423 ### ## ##" },
  LU: { name: "Luxembourg", flag: "🇱🇺", cities: ["Luxembourg City", "Esch-sur-Alzette", "Differdange", "Dudelange", "Ettelbruck"], states: ["Luxembourg", "Esch-sur-Alzette", "Esch-sur-Alzette", "Esch-sur-Alzette", "Diekirch"], zipFormat: "L-####", phoneFormat: "+352 ### ### ###" },
  IS: { name: "Iceland", flag: "🇮🇸", cities: ["Reykjavík", "Kópavogur", "Hafnarfjörður", "Akureyri", "Reykjanesbær"], states: ["Capital", "Capital", "Capital", "Northeast", "Southern Peninsula"], zipFormat: "###", phoneFormat: "+354 ### ####" },
  MT: { name: "Malta", flag: "🇲🇹", cities: ["Valletta", "Birkirkara", "Mosta", "Sliema", "Qormi"], states: ["Southern Harbour", "Northern Harbour", "Northern", "Northern Harbour", "Southern Harbour"], zipFormat: "AAA ####", phoneFormat: "+356 #### ####" },
  CY: { name: "Cyprus", flag: "🇨🇾", cities: ["Nicosia", "Limassol", "Larnaca", "Famagusta", "Paphos"], states: ["Nicosia", "Limassol", "Larnaca", "Famagusta", "Paphos"], zipFormat: "####", phoneFormat: "+357 ## ######" },
  EE: { name: "Estonia", flag: "🇪🇪", cities: ["Tallinn", "Tartu", "Narva", "Pärnu", "Kohtla-Järve"], states: ["Harju", "Tartu", "Ida-Viru", "Pärnu", "Ida-Viru"], zipFormat: "#####", phoneFormat: "+372 ### ####" },
  LV: { name: "Latvia", flag: "🇱🇻", cities: ["Riga", "Daugavpils", "Liepāja", "Jelgava", "Jūrmala"], states: ["Riga", "Daugavpils", "Liepāja", "Jelgava", "Jūrmala"], zipFormat: "LV-####", phoneFormat: "+371 ## ### ###" },
  LT: { name: "Lithuania", flag: "🇱🇹", cities: ["Vilnius", "Kaunas", "Klaipėda", "Šiauliai", "Panevėžys"], states: ["Vilnius", "Kaunas", "Klaipėda", "Šiauliai", "Panevėžys"], zipFormat: "LT-#####", phoneFormat: "+370 ### #####" },
  SK: { name: "Slovakia", flag: "🇸🇰", cities: ["Bratislava", "Košice", "Prešov", "Žilina", "Nitra"], states: ["Bratislava", "Košice", "Prešov", "Žilina", "Nitra"], zipFormat: "### ##", phoneFormat: "+421 ### ### ###" },
  SI: { name: "Slovenia", flag: "🇸🇮", cities: ["Ljubljana", "Maribor", "Celje", "Kranj", "Velenje"], states: ["Central Slovenia", "Drava", "Savinja", "Upper Carniola", "Savinja"], zipFormat: "####", phoneFormat: "+386 # ### ## ##" },
  HR: { name: "Croatia", flag: "🇭🇷", cities: ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar"], states: ["Zagreb", "Split-Dalmatia", "Primorje-Gorski Kotar", "Osijek-Baranja", "Zadar"], zipFormat: "#####", phoneFormat: "+385 ## ### ####" },
  RS: { name: "Serbia", flag: "🇷🇸", cities: ["Belgrade", "Novi Sad", "Niš", "Kragujevac", "Subotica"], states: ["Belgrade", "South Bačka", "Nišava", "Šumadija", "North Bačka"], zipFormat: "#####", phoneFormat: "+381 ## ### ####" },
  BA: { name: "Bosnia and Herzegovina", flag: "🇧🇦", cities: ["Sarajevo", "Banja Luka", "Tuzla", "Zenica", "Mostar"], states: ["Sarajevo", "Banja Luka", "Tuzla", "Zenica-Doboj", "Herzegovina-Neretva"], zipFormat: "#####", phoneFormat: "+387 ## ### ###" },
  ME: { name: "Montenegro", flag: "🇲🇪", cities: ["Podgorica", "Nikšić", "Pljevlja", "Bijelo Polje", "Cetinje"], states: ["Podgorica", "Nikšić", "Pljevlja", "Bijelo Polje", "Cetinje"], zipFormat: "#####", phoneFormat: "+382 ## ### ###" },
  MK: { name: "North Macedonia", flag: "🇲🇰", cities: ["Skopje", "Bitola", "Kumanovo", "Prilep", "Tetovo"], states: ["Skopje", "Pelagonia", "Northeastern", "Pelagonia", "Polog"], zipFormat: "####", phoneFormat: "+389 # ### ###" },
  AL: { name: "Albania", flag: "🇦🇱", cities: ["Tirana", "Durrës", "Vlorë", "Shkodër", "Elbasan"], states: ["Tirana", "Durrës", "Vlorë", "Shkodër", "Elbasan"], zipFormat: "####", phoneFormat: "+355 ## ### ####" },
  XK: { name: "Kosovo", flag: "🇽🇰", cities: ["Pristina", "Prizren", "Peja", "Mitrovica", "Gjakova"], states: ["Pristina", "Prizren", "Peja", "Mitrovica", "Gjakova"], zipFormat: "#####", phoneFormat: "+383 ## ### ###" },
  BG: { name: "Bulgaria", flag: "🇧🇬", cities: ["Sofia", "Plovdiv", "Varna", "Burgas", "Ruse"], states: ["Sofia City", "Plovdiv", "Varna", "Burgas", "Ruse"], zipFormat: "####", phoneFormat: "+359 # ### ####" },
  BY: { name: "Belarus", flag: "🇧🇾", cities: ["Minsk", "Gomel", "Mogilev", "Vitebsk", "Hrodna"], states: ["Minsk", "Gomel", "Mogilev", "Vitebsk", "Grodno"], zipFormat: "######", phoneFormat: "+375 ## ### ## ##" },
  MD: { name: "Moldova", flag: "🇲🇩", cities: ["Chișinău", "Tiraspol", "Bălți", "Bender", "Cahul"], states: ["Chișinău", "Transnistria", "Bălți", "Bender", "Cahul"], zipFormat: "MD-####", phoneFormat: "+373 ## ### ###" },
  GE: { name: "Georgia", flag: "🇬🇪", cities: ["Tbilisi", "Kutaisi", "Batumi", "Rustavi", "Zugdidi"], states: ["Tbilisi", "Imereti", "Adjara", "Kvemo Kartli", "Samegrelo"], zipFormat: "####", phoneFormat: "+995 ### ### ###" },
  AM: { name: "Armenia", flag: "🇦🇲", cities: ["Yerevan", "Gyumri", "Vanadzor", "Vagharshapat", "Hrazdan"], states: ["Yerevan", "Shirak", "Lori", "Armavir", "Kotayk"], zipFormat: "####", phoneFormat: "+374 ## ######" },
  AZ: { name: "Azerbaijan", flag: "🇦🇿", cities: ["Baku", "Ganja", "Sumqayit", "Mingachevir", "Lankaran"], states: ["Baku", "Ganja", "Sumqayit", "Mingachevir", "Lankaran"], zipFormat: "AZ ####", phoneFormat: "+994 ## ### ## ##" },
  // Latin America additions
  UY: { name: "Uruguay", flag: "🇺🇾", cities: ["Montevideo", "Salto", "Ciudad de la Costa", "Paysandú", "Las Piedras"], states: ["Montevideo", "Salto", "Canelones", "Paysandú", "Canelones"], zipFormat: "#####", phoneFormat: "+598 # ### ## ##" },
  PY: { name: "Paraguay", flag: "🇵🇾", cities: ["Asunción", "Ciudad del Este", "San Lorenzo", "Luque", "Capiatá"], states: ["Asunción", "Alto Paraná", "Central", "Central", "Central"], zipFormat: "####", phoneFormat: "+595 ### ### ###" },
  BO: { name: "Bolivia", flag: "🇧🇴", cities: ["La Paz", "Santa Cruz", "Cochabamba", "Sucre", "El Alto"], states: ["La Paz", "Santa Cruz", "Cochabamba", "Chuquisaca", "La Paz"], zipFormat: "", phoneFormat: "+591 # ### ####" },
  CR: { name: "Costa Rica", flag: "🇨🇷", cities: ["San José", "Alajuela", "Cartago", "Heredia", "Liberia"], states: ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste"], zipFormat: "#####", phoneFormat: "+506 #### ####" },
  PA: { name: "Panama", flag: "🇵🇦", cities: ["Panama City", "San Miguelito", "David", "Colón", "Santiago"], states: ["Panamá", "Panamá", "Chiriquí", "Colón", "Veraguas"], zipFormat: "####", phoneFormat: "+507 ### ####" },
  GT: { name: "Guatemala", flag: "🇬🇹", cities: ["Guatemala City", "Mixco", "Villa Nueva", "Quetzaltenango", "Escuintla"], states: ["Guatemala", "Guatemala", "Guatemala", "Quetzaltenango", "Escuintla"], zipFormat: "#####", phoneFormat: "+502 #### ####" },
  HN: { name: "Honduras", flag: "🇭🇳", cities: ["Tegucigalpa", "San Pedro Sula", "Choloma", "La Ceiba", "El Progreso"], states: ["Francisco Morazán", "Cortés", "Cortés", "Atlántida", "Yoro"], zipFormat: "#####", phoneFormat: "+504 #### ####" },
  SV: { name: "El Salvador", flag: "🇸🇻", cities: ["San Salvador", "Santa Ana", "San Miguel", "Soyapango", "Mejicanos"], states: ["San Salvador", "Santa Ana", "San Miguel", "San Salvador", "San Salvador"], zipFormat: "####", phoneFormat: "+503 #### ####" },
  NI: { name: "Nicaragua", flag: "🇳🇮", cities: ["Managua", "León", "Masaya", "Granada", "Chinandega"], states: ["Managua", "León", "Masaya", "Granada", "Chinandega"], zipFormat: "#####", phoneFormat: "+505 #### ####" },
  CU: { name: "Cuba", flag: "🇨🇺", cities: ["Havana", "Santiago de Cuba", "Camagüey", "Holguín", "Santa Clara"], states: ["Havana", "Santiago de Cuba", "Camagüey", "Holguín", "Villa Clara"], zipFormat: "#####", phoneFormat: "+53 # ### ####" },
  DO: { name: "Dominican Republic", flag: "🇩🇴", cities: ["Santo Domingo", "Santiago", "La Romana", "San Pedro de Macorís", "Puerto Plata"], states: ["Distrito Nacional", "Santiago", "La Romana", "San Pedro de Macorís", "Puerto Plata"], zipFormat: "#####", phoneFormat: "+1 ### ### ####" },
  JM: { name: "Jamaica", flag: "🇯🇲", cities: ["Kingston", "Montego Bay", "Spanish Town", "Portmore", "May Pen"], states: ["Kingston", "Saint James", "Saint Catherine", "Saint Catherine", "Clarendon"], zipFormat: "", phoneFormat: "+1 ### ### ####" },
  TT: { name: "Trinidad and Tobago", flag: "🇹🇹", cities: ["Port of Spain", "San Fernando", "Chaguanas", "Arima", "Scarborough"], states: ["Port of Spain", "San Fernando", "Chaguanas", "Arima", "Tobago"], zipFormat: "######", phoneFormat: "+1 ### ### ####" },
  // Oceania additions
  FJ: { name: "Fiji", flag: "🇫🇯", cities: ["Suva", "Nadi", "Lautoka", "Labasa", "Ba"], states: ["Central", "Western", "Western", "Northern", "Western"], zipFormat: "", phoneFormat: "+679 ### ####" },
  PG: { name: "Papua New Guinea", flag: "🇵🇬", cities: ["Port Moresby", "Lae", "Mount Hagen", "Madang", "Wewak"], states: ["NCD", "Morobe", "Western Highlands", "Madang", "East Sepik"], zipFormat: "###", phoneFormat: "+675 ### ####" },
  // Special administrative regions / dependencies / territories
  PR: { name: "Puerto Rico", flag: "🇵🇷", cities: ["San Juan", "Bayamón", "Carolina", "Ponce", "Caguas"], states: ["San Juan", "Bayamón", "Carolina", "Ponce", "Caguas"], zipFormat: "#####", phoneFormat: "+1 (787) ###-####" },
  GL: { name: "Greenland", flag: "🇬🇱", cities: ["Nuuk", "Sisimiut", "Ilulissat", "Qaqortoq", "Aasiaat"], states: ["Sermersooq", "Qeqqata", "Avannaata", "Kujalleq", "Qeqertalik"], zipFormat: "####", phoneFormat: "+299 ## ## ##" },
  FO: { name: "Faroe Islands", flag: "🇫🇴", cities: ["Tórshavn", "Klaksvík", "Hoyvík", "Argir", "Fuglafjørður"], states: ["Streymoy", "Borðoy", "Streymoy", "Streymoy", "Eysturoy"], zipFormat: "FO-###", phoneFormat: "+298 ### ###" },
  IM: { name: "Isle of Man", flag: "🇮🇲", cities: ["Douglas", "Onchan", "Ramsey", "Peel", "Castletown"], states: ["Douglas", "Onchan", "Ramsey", "Peel", "Castletown"], zipFormat: "AA# #AA", phoneFormat: "+44 #### ######" },
  JE: { name: "Jersey", flag: "🇯🇪", cities: ["Saint Helier", "Saint Saviour", "Saint Brélade", "Saint Clement", "Saint Lawrence"], states: ["Saint Helier", "Saint Saviour", "Saint Brélade", "Saint Clement", "Saint Lawrence"], zipFormat: "JE# #AA", phoneFormat: "+44 #### ######" },
  GG: { name: "Guernsey", flag: "🇬🇬", cities: ["Saint Peter Port", "Saint Sampson", "Vale", "Castel", "Saint Martin"], states: ["Saint Peter Port", "Saint Sampson", "Vale", "Castel", "Saint Martin"], zipFormat: "GY# #AA", phoneFormat: "+44 #### ######" },
  GI: { name: "Gibraltar", flag: "🇬🇮", cities: ["Gibraltar", "Westside", "Catalan Bay", "Europa Point", "Sandpits"], states: ["Gibraltar", "Gibraltar", "Gibraltar", "Gibraltar", "Gibraltar"], zipFormat: "GX## #AA", phoneFormat: "+350 #### ####" },
  RE: { name: "Réunion", flag: "🇷🇪", cities: ["Saint-Denis", "Saint-Paul", "Saint-Pierre", "Le Tampon", "Saint-André"], states: ["Réunion", "Réunion", "Réunion", "Réunion", "Réunion"], zipFormat: "974##", phoneFormat: "+262 ### ### ###" },
  GP: { name: "Guadeloupe", flag: "🇬🇵", cities: ["Pointe-à-Pitre", "Basse-Terre", "Les Abymes", "Baie-Mahault", "Le Gosier"], states: ["Guadeloupe", "Guadeloupe", "Guadeloupe", "Guadeloupe", "Guadeloupe"], zipFormat: "971##", phoneFormat: "+590 ### ### ###" },
  MQ: { name: "Martinique", flag: "🇲🇶", cities: ["Fort-de-France", "Le Lamentin", "Le Robert", "Schœlcher", "Sainte-Marie"], states: ["Martinique", "Martinique", "Martinique", "Martinique", "Martinique"], zipFormat: "972##", phoneFormat: "+596 ### ### ###" },
  GF: { name: "French Guiana", flag: "🇬🇫", cities: ["Cayenne", "Saint-Laurent-du-Maroni", "Kourou", "Matoury", "Remire-Montjoly"], states: ["French Guiana", "French Guiana", "French Guiana", "French Guiana", "French Guiana"], zipFormat: "973##", phoneFormat: "+594 ### ### ###" },
  PF: { name: "French Polynesia", flag: "🇵🇫", cities: ["Papeete", "Faaa", "Punaauia", "Pirae", "Mahina"], states: ["Windward Islands", "Windward Islands", "Windward Islands", "Windward Islands", "Windward Islands"], zipFormat: "987##", phoneFormat: "+689 ## ## ## ##" },
  NC: { name: "New Caledonia", flag: "🇳🇨", cities: ["Nouméa", "Mont-Dore", "Dumbéa", "Païta", "Bourail"], states: ["South", "South", "South", "South", "South"], zipFormat: "988##", phoneFormat: "+687 ## ## ##" },
  BL: { name: "Saint Barthélemy", flag: "🇧🇱", cities: ["Gustavia", "Saint-Jean", "Lorient", "Corossol", "Colombier"], states: ["Saint Barthélemy", "Saint Barthélemy", "Saint Barthélemy", "Saint Barthélemy", "Saint Barthélemy"], zipFormat: "97133", phoneFormat: "+590 ### ### ###" },
  MF: { name: "Saint Martin", flag: "🇲🇫", cities: ["Marigot", "Grand-Case", "Quartier d'Orléans", "Sandy Ground", "Cul-de-Sac"], states: ["Saint Martin", "Saint Martin", "Saint Martin", "Saint Martin", "Saint Martin"], zipFormat: "97150", phoneFormat: "+590 ### ### ###" },
  SX: { name: "Sint Maarten", flag: "🇸🇽", cities: ["Philipsburg", "Lower Prince's Quarter", "Cul de Sac", "Cole Bay", "Simpson Bay"], states: ["Sint Maarten", "Sint Maarten", "Sint Maarten", "Sint Maarten", "Sint Maarten"], zipFormat: "", phoneFormat: "+1 (721) ###-####" },
  CW: { name: "Curaçao", flag: "🇨🇼", cities: ["Willemstad", "Sint Michiel", "Westpunt", "Barber", "Soto"], states: ["Curaçao", "Curaçao", "Curaçao", "Curaçao", "Curaçao"], zipFormat: "", phoneFormat: "+599 ### ####" },
  AW: { name: "Aruba", flag: "🇦🇼", cities: ["Oranjestad", "San Nicolaas", "Noord", "Paradera", "Santa Cruz"], states: ["Aruba", "Aruba", "Aruba", "Aruba", "Aruba"], zipFormat: "", phoneFormat: "+297 ### ####" },
  BM: { name: "Bermuda", flag: "🇧🇲", cities: ["Hamilton", "Saint George", "Somerset Village", "Flatts Village", "Tucker's Town"], states: ["Pembroke", "Saint George's", "Sandys", "Smith's", "Saint George's"], zipFormat: "AA ##", phoneFormat: "+1 (441) ###-####" },
  KY: { name: "Cayman Islands", flag: "🇰🇾", cities: ["George Town", "West Bay", "Bodden Town", "East End", "North Side"], states: ["Grand Cayman", "Grand Cayman", "Grand Cayman", "Grand Cayman", "Grand Cayman"], zipFormat: "KY#-####", phoneFormat: "+1 (345) ###-####" },
  VG: { name: "British Virgin Islands", flag: "🇻🇬", cities: ["Road Town", "Spanish Town", "The Settlement", "Great Harbour", "East End"], states: ["Tortola", "Virgin Gorda", "Anegada", "Jost Van Dyke", "Tortola"], zipFormat: "VG####", phoneFormat: "+1 (284) ###-####" },
  VI: { name: "U.S. Virgin Islands", flag: "🇻🇮", cities: ["Charlotte Amalie", "Christiansted", "Frederiksted", "Cruz Bay", "Coral Bay"], states: ["Saint Thomas", "Saint Croix", "Saint Croix", "Saint John", "Saint John"], zipFormat: "#####", phoneFormat: "+1 (340) ###-####" },
  TC: { name: "Turks and Caicos Islands", flag: "🇹🇨", cities: ["Cockburn Town", "Providenciales", "Grand Turk", "South Caicos", "North Caicos"], states: ["Grand Turk", "Providenciales", "Grand Turk", "South Caicos", "North Caicos"], zipFormat: "TKCA 1ZZ", phoneFormat: "+1 (649) ###-####" },
  AI: { name: "Anguilla", flag: "🇦🇮", cities: ["The Valley", "Blowing Point", "Sandy Ground", "Island Harbour", "West End"], states: ["Anguilla", "Anguilla", "Anguilla", "Anguilla", "Anguilla"], zipFormat: "AI-2640", phoneFormat: "+1 (264) ###-####" },
  MS: { name: "Montserrat", flag: "🇲🇸", cities: ["Brades", "Plymouth", "Salem", "Saint Peter's", "Cudjoe Head"], states: ["Saint Peter", "Saint Anthony", "Saint Peter", "Saint Peter", "Saint Peter"], zipFormat: "MSR####", phoneFormat: "+1 (664) ###-####" },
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
                          {Object.entries(countryData).sort(([, a], [, b]) => a.name.localeCompare(b.name)).map(([code, data]) => (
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
