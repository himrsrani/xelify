import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mail, Copy, RefreshCw, Check, Inbox, Download } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { exportToJSON, exportToCSV } from "@/lib/export";

const domains = ["tempmail.dev", "fakeinbox.com", "testmail.org", "dummymail.net"];

const TempMail = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [emails, setEmails] = useState<{ from: string; subject: string; time: string; body: string }[]>([]);

  const generateEmail = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    const username = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    const domain = domains[Math.floor(Math.random() * domains.length)];
    setEmail(`${username}@${domain}`);
    setEmails([]);
  };

  useEffect(() => {
    generateEmail();
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    toast({ title: "Copied!", description: "Email address copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const simulateIncomingEmail = () => {
    const senders = ["noreply@service.com", "support@example.com", "newsletter@shop.com"];
    const subjects = ["Welcome to our service!", "Verify your email", "Your order confirmation", "Password reset request"];
    
    const newEmail = {
      from: senders[Math.floor(Math.random() * senders.length)],
      subject: subjects[Math.floor(Math.random() * subjects.length)],
      time: new Date().toLocaleTimeString(),
      body: "This is a simulated email for demonstration purposes. In a real implementation, this would connect to a temporary email API."
    };
    
    setEmails(prev => [newEmail, ...prev]);
    toast({ title: "New Email!", description: `From: ${newEmail.from}` });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Temp <span className="text-gradient">Mail</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Create temporary email addresses to receive emails instantly. No registration required.
            </p>
          </div>

          {/* Email Generator Card */}
          <Card className="card-gradient border-glow mb-8">
            <CardHeader>
              <CardTitle>Your Temporary Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Input
                  value={email}
                  readOnly
                  className="bg-background/50 font-mono"
                />
                <Button variant="outline" onClick={handleCopy}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
                <Button variant="outline" onClick={generateEmail}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                This email will be active for 10 minutes. Click refresh to generate a new one.
              </p>
              <Button onClick={simulateIncomingEmail} variant="secondary" className="w-full">
                Simulate Incoming Email (Demo)
              </Button>
            </CardContent>
          </Card>

          {/* Inbox */}
          <Card className="card-gradient border-glow">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <Inbox className="w-5 h-5 text-primary" />
                <CardTitle>Inbox ({emails.length})</CardTitle>
              </div>
              {emails.length > 0 && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => exportToJSON(emails, "emails")}>
                    <Download className="w-4 h-4 mr-2" />
                    JSON
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportToCSV(emails, "emails")}>
                    <Download className="w-4 h-4 mr-2" />
                    CSV
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {emails.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No emails yet. Waiting for incoming mail...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {emails.map((mail, index) => (
                    <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-foreground">{mail.subject}</p>
                        <span className="text-xs text-muted-foreground">{mail.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">From: {mail.from}</p>
                      <p className="text-sm text-muted-foreground/70">{mail.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TempMail;
