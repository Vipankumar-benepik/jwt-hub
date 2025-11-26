import { useState } from "react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Shield, CheckCircle2, XCircle, AlertTriangle, Eye, EyeOff, Code } from "lucide-react";
import { Algorithm } from "@/types/jwt";
import { Switch } from "./ui/switch";

interface VerificationSectionProps {
  secret: string;
  algorithm: Algorithm;
  onSecretChange: (secret: string) => void;
  onAlgorithmChange: (alg: Algorithm) => void;
  onVerify: () => void;
  verificationResult?: { valid: boolean; error?: string };
  isExpired?: boolean;
  onHover?: (hovered: boolean) => void;
}

const ALGORITHMS: Algorithm[] = [
  "HS256", "HS384", "HS512",
];

export function VerificationSection({
  secret,
  algorithm,
  onSecretChange,
  onAlgorithmChange,
  onVerify,
  verificationResult,
  isExpired,
  onHover,
}: VerificationSectionProps) {
  const [showSecret, setShowSecret] = useState(false);
  const [isBase64, setIsBase64] = useState(false);

  // Base64url encoding/decoding helpers
  const base64urlEncode = (str: string): string => {
    try {
      return btoa(str)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
    } catch {
      return str;
    }
  };

  const base64urlDecode = (str: string): string => {
    try {
      // Add padding if needed
      let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      return atob(base64);
    } catch {
      return str;
    }
  };

  const handleVerify = () => {
    let finalSecret = secret;
    
    // If base64 mode is enabled, decode the secret before verification
    if (isBase64 && secret) {
      try {
        finalSecret = base64urlDecode(secret);
      } catch {
        // If decoding fails, use the original secret
        finalSecret = secret;
      }
    }
    
    // Pass the final secret to parent for verification
    // We need to trigger verification with the processed secret
    if (finalSecret !== secret) {
      // Create a temporary callback with the processed secret
      const verifyWithProcessedSecret = () => {
        onSecretChange(finalSecret);
        onVerify();
      };
      verifyWithProcessedSecret();
    } else {
      onVerify();
    }
  };

  return (
    <Card 
      className="glass-card p-6 transition-all cursor-pointer"
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-bold">Verification</h3>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="secret-input" className="text-sm">
              Secret Key
            </Label>
            <div className="flex items-center gap-2">
              <Label htmlFor="base64-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Base64 Secret
              </Label>
              <Switch
                id="base64-toggle"
                checked={isBase64}
                onCheckedChange={setIsBase64}
              />
            </div>
          </div>
          <div className="relative">
            <Input
              id="secret-input"
              type={showSecret ? "text" : "password"}
              value={secret} // Always show the original user input
              onChange={(e) => onSecretChange(e.target.value)}
              placeholder={isBase64 ? "Enter base64 encoded secret" : "Enter your secret key"}
              className="font-mono pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
              onClick={() => setShowSecret(!showSecret)}
            >
              {showSecret ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          {isBase64 && (
            <p className="text-xs text-muted-foreground mt-1">
              Secret will be automatically decoded from base64 during verification
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="algorithm-select" className="text-sm mb-2 block">
            Algorithm
          </Label>
          <Select value={algorithm} onValueChange={(val) => onAlgorithmChange(val as Algorithm)}>
            <SelectTrigger id="algorithm-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALGORITHMS.map((alg) => (
                <SelectItem key={alg} value={alg}>
                  {alg}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleVerify} className="w-full">
          Verify JWT
        </Button>

        {verificationResult && (
          <div className="space-y-2">
            <Badge
              variant={verificationResult.valid ? "default" : "destructive"}
              className="w-full justify-center py-2 text-sm"
            >
              {verificationResult.valid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Valid Signature
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Invalid Signature
                </>
              )}
            </Badge>

            {isExpired && (
              <Badge variant="outline" className="w-full justify-center py-2 text-sm border-destructive text-destructive">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Token Expired
              </Badge>
            )}

            {verificationResult.error && (
              <p className="text-xs text-destructive">{verificationResult.error}</p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}