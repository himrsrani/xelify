import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Key, Copy, RefreshCw, Check, Download } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { exportToJSON, exportToCSV } from "@/lib/export";

const PasswordGenerator = () => {
  const { toast } = useToast();
  const [length, setLength] = useState(16);
  const [quantity, setQuantity] = useState(5);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generatePassword = (): string => {
    let chars = "";
    if (options.uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (options.lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (options.numbers) chars += "0123456789";
    if (options.symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
    
    if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
    
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  };

  const handleGenerate = () => {
    const newPasswords = Array.from({ length: quantity }, () => generatePassword());
    setPasswords(newPasswords);
  };

  const handleCopy = async (index: number) => {
    await navigator.clipboard.writeText(passwords[index]);
    setCopied(index);
    toast({ title: "Copied!", description: "Password copied to clipboard" });
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(passwords.join("\n"));
    toast({ title: "Copied!", description: "All passwords copied to clipboard" });
  };

  const getStrength = (): { label: string; color: string; width: string } => {
    let score = 0;
    if (options.uppercase) score++;
    if (options.lowercase) score++;
    if (options.numbers) score++;
    if (options.symbols) score++;
    if (length >= 12) score++;
    if (length >= 16) score++;
    if (length >= 20) score++;

    if (score <= 2) return { label: "Weak", color: "bg-red-500", width: "25%" };
    if (score <= 4) return { label: "Medium", color: "bg-yellow-500", width: "50%" };
    if (score <= 5) return { label: "Strong", color: "bg-green-500", width: "75%" };
    return { label: "Very Strong", color: "bg-primary", width: "100%" };
  };

  const strength = getStrength();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-6">
              <Key className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Password <span className="text-gradient">Generator</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Generate secure, random passwords with customizable options for length and character types.
            </p>
          </div>

          {/* Generator Card */}
          <Card className="card-gradient border-glow mb-8">
            <CardHeader>
              <CardTitle>Password Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Length Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Password Length</Label>
                  <span className="text-primary font-mono font-bold">{length}</span>
                </div>
                <Slider
                  value={[length]}
                  onValueChange={(value) => setLength(value[0])}
                  min={8}
                  max={64}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Character Options */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="uppercase"
                    checked={options.uppercase}
                    onCheckedChange={(checked) => setOptions({ ...options, uppercase: !!checked })}
                  />
                  <Label htmlFor="uppercase" className="text-sm cursor-pointer">Uppercase (A-Z)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="lowercase"
                    checked={options.lowercase}
                    onCheckedChange={(checked) => setOptions({ ...options, lowercase: !!checked })}
                  />
                  <Label htmlFor="lowercase" className="text-sm cursor-pointer">Lowercase (a-z)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="numbers"
                    checked={options.numbers}
                    onCheckedChange={(checked) => setOptions({ ...options, numbers: !!checked })}
                  />
                  <Label htmlFor="numbers" className="text-sm cursor-pointer">Numbers (0-9)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="symbols"
                    checked={options.symbols}
                    onCheckedChange={(checked) => setOptions({ ...options, symbols: !!checked })}
                  />
                  <Label htmlFor="symbols" className="text-sm cursor-pointer">Symbols (!@#$)</Label>
                </div>
              </div>

              {/* Strength Indicator */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Password Strength</span>
                  <span className="font-medium">{strength.label}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div 
                    className={`h-full ${strength.color} transition-all duration-300`}
                    style={{ width: strength.width }}
                  />
                </div>
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  max={50}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(50, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="bg-background/50 w-32"
                />
              </div>

              <Button onClick={handleGenerate} className="w-full" size="lg">
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate Passwords
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {passwords.length > 0 && (
            <Card className="card-gradient border-glow">
              <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
                <CardTitle>Generated Passwords ({passwords.length})</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyAll}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy All
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportToJSON(passwords.map(p => ({ password: p })), "passwords")}>
                    <Download className="w-4 h-4 mr-2" />
                    JSON
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportToCSV(passwords.map(p => ({ password: p })), "passwords")}>
                    <Download className="w-4 h-4 mr-2" />
                    CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {passwords.map((password, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between gap-4 p-3 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
                    >
                      <code className="font-mono text-sm text-foreground break-all flex-1">{password}</code>
                      <Button variant="ghost" size="icon" onClick={() => handleCopy(index)}>
                        {copied === index ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PasswordGenerator;
