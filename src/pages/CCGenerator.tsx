import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Copy, RefreshCw, Check, Download } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { exportToJSON, exportToCSV } from "@/lib/export";

const CCGenerator = () => {
  const { toast } = useToast();
  const [bin, setBin] = useState("");
  const [quantity, setQuantity] = useState(10);
  const [cards, setCards] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generateLuhn = (partialNumber: string): string => {
    const digits = partialNumber.split("").map(Number);
    let sum = 0;
    let isEven = true;
    
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = digits[i];
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit.toString();
  };

  const generateCard = (): string => {
    const baseBin = bin || "4";
    let cardNumber = baseBin;
    
    while (cardNumber.length < 15) {
      cardNumber += Math.floor(Math.random() * 10).toString();
    }
    
    cardNumber += generateLuhn(cardNumber);
    
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
    const year = String(new Date().getFullYear() + Math.floor(Math.random() * 5) + 1).slice(-2);
    const cvv = String(Math.floor(Math.random() * 900) + 100);
    
    return `${cardNumber}|${month}|${year}|${cvv}`;
  };

  const handleGenerate = () => {
    const newCards = Array.from({ length: quantity }, () => generateCard());
    setCards(newCards);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cards.join("\n"));
    setCopied(true);
    toast({ title: "Copied!", description: "Cards copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mx-auto mb-6">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              CC <span className="text-gradient">Generator</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Generate valid test credit card numbers with custom BIN, expiry date, and CVV for testing purposes only.
            </p>
          </div>

          {/* Generator Card */}
          <Card className="card-gradient border-glow mb-8">
            <CardHeader>
              <CardTitle>Generate Test Cards</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="bin">BIN (Optional)</Label>
                  <Input
                    id="bin"
                    placeholder="e.g., 424242"
                    value={bin}
                    onChange={(e) => setBin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="bg-background/50"
                  />
                  <p className="text-xs text-muted-foreground">Leave empty for random BIN</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    max={100}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="bg-background/50"
                  />
                </div>
              </div>
              <Button onClick={handleGenerate} className="w-full" size="lg">
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate Cards
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {cards.length > 0 && (
            <Card className="card-gradient border-glow">
              <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
                <CardTitle>Generated Cards ({cards.length})</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? "Copied!" : "Copy All"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    const data = cards.map(card => {
                      const [number, month, year, cvv] = card.split("|");
                      return { number, expiry: `${month}/${year}`, cvv };
                    });
                    exportToJSON(data, "cards");
                  }}>
                    <Download className="w-4 h-4 mr-2" />
                    JSON
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    const data = cards.map(card => {
                      const [number, month, year, cvv] = card.split("|");
                      return { number, expiry: `${month}/${year}`, cvv };
                    });
                    exportToCSV(data, "cards");
                  }}>
                    <Download className="w-4 h-4 mr-2" />
                    CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-background/50 rounded-lg p-4 max-h-80 overflow-y-auto">
                  <pre className="text-sm text-muted-foreground font-mono whitespace-pre-wrap break-all">
                    {cards.join("\n")}
                  </pre>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Disclaimer */}
          <p className="text-center text-xs text-muted-foreground mt-8">
            ⚠️ These cards are for testing purposes only. Using fake cards for fraud is illegal.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CCGenerator;
