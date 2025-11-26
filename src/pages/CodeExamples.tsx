import { useState } from "react";
import { Copy, Check, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Footer } from "@/components/Footer";
import { SyntaxHighlighter } from "@/components/SyntaxHighlighter";

const CodeExamples = () => {
  const [copiedLanguage, setCopiedLanguage] = useState<string | null>(null);

  const handleCopy = (code: string, language: string) => {
    navigator.clipboard.writeText(code);
    setCopiedLanguage(language);
    setTimeout(() => setCopiedLanguage(null), 2000);
  };

  const codeExamples = {
    javascript: `// JavaScript JWT Verification Code
const jwt = require('jsonwebtoken');

class JwtService {
  constructor(secretKey) {
    this.secretKey = secretKey;
    this.expiresIn = '1h'; // 1 hour validity
  }

  // Generates a signed JWT with redirect token as subject
  generateToken(redirectToken) {
    return jwt.sign({ sub: redirectToken }, this.secretKey, {
      expiresIn: this.expiresIn,
    });
  }

  // Extracts redirect token from "sub" claim
  extractRedirectToken(token) {
    const payload = this.decodeToken(token);
    return payload?.sub || null;
  }

  // Validates token: signature, expiration, and redirect token presence
  isTokenValid(token) {
    try {
      const payload = jwt.verify(token, this.secretKey);
      const redirectToken = payload.sub;
      return !!(redirectToken && redirectToken.toString().trim() !== '');
    } catch {
      return false;
    }
  }

  // Decodes token (no signature verification)
  decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = JwtService;`,

    typescript: `// TypeScript JWT Verification Code
import jwt from 'jsonwebtoken';
import type { Secret } from 'jsonwebtoken';

export class JwtService {
  private readonly secretKey: Secret;
  private readonly expiresIn = '1h'; // Token validity: 1 hour

  constructor(secretKey: string) {
    this.secretKey = secretKey;
  }

  // Generates a signed JWT with the redirect token as subject
  generateToken(redirectToken: string): string {
    return jwt.sign({ sub: redirectToken }, this.secretKey, {
      expiresIn: this.expiresIn,
    });
  }

  // Extracts the redirect token from the "sub" claim
  extractRedirectToken(token: string): string | null {
    const payload = this.decodeToken(token);
    return payload?.sub ?? null;
  }

  // Validates token: checks signature, expiration, and redirect token presence
  isTokenValid(token: string): boolean {
    try {
      const payload = this.verifyToken(token);
      const redirectToken = payload.sub as string | undefined;
      return !!(redirectToken && redirectToken.trim() !== '');
    } catch {
      return false;
    }
  }

  // Verifies token signature and returns decoded payload (throws on invalid)
  private verifyToken(token: string): any {
    return jwt.verify(token, this.secretKey);
  }

  // Decodes token without verification (useful for reading expiration or claims)
  private decodeToken(token: string): any {
    return jwt.decode(token);
  }
}`,

    java: `// Java JWT Verification Code
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("\$\{secret.jwt.key\}")
    private String secretKey;

    private static final long JWT_EXPIRATION_MS = 3_600_000; // 1 hour

    // Extracts the redirect token stored in the "sub" claim
    public String extractRedirectToken(String token) {
        return extractClaim(token, claims -> claims.get("sub", String.class));
    }

    // Generic method to extract any claim using a resolver function
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    // Validates token: checks signature, redirect token presence, and expiration
    public boolean isTokenValid(String token) {
        try {
            String redirectToken = extractRedirectToken(token);
            return redirectToken != null && !redirectToken.isBlank() && !isTokenExpired(token);
        } catch (Exception e) {
            return false;
        }
    }

    // Returns true if token's expiration date is in the past
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    // Extracts expiration date from token
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    // Parses and verifies the JWT, returns all claims
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Generates a signed JWT with the given redirect token as subject (1-hour validity)
    public String generateToken(String redirectToken) {
        return Jwts.builder()
                .subject(redirectToken)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION_MS))
                .signWith(getSigningKey())
                .compact();
    }

    // Creates HMAC signing key from the secret string
    private SecretKey getSigningKey() {
        byte[] keyBytes = secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}`,

    python: `# Python JWT Verification Code
import jwt
from datetime import datetime, timedelta, timezone

class JwtService:
    def __init__(self, secret_key: str):
        self.secret_key = secret_key
        self.expires_in = timedelta(hours=1)  # Token valid for 1 hour

    # Generates signed JWT with redirect token as 'sub'
    def generate_token(self, redirect_token: str) -> str:
        payload = {
            'sub': redirect_token,
            'iat': datetime.now(timezone.utc),
            'exp': datetime.now(timezone.utc) + self.expires_in
        }
        return jwt.encode(payload, self.secret_key, algorithm='HS256')

    # Extracts redirect token from 'sub' claim
    def extract_redirect_token(self, token: str) -> str | None:
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=['HS256'], options={'verify_exp': False})
            return payload.get('sub')
        except:
            return None

    # Validates token: signature, expiration, and ensures 'sub' is present and non-empty
    def is_token_valid(self, token: str) -> bool:
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=['HS256'])
            redirect_token = payload.get('sub')
            return bool(redirect_token and str(redirect_token).strip() != '')
        except:
            return False`,

    csharp: `// C# JWT Verification Code
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;

public class JwtService
{
    private readonly string _secretKey;
    private readonly TimeSpan _expiry = TimeSpan.FromHours(1); // 1 hour validity

    public JwtService(string secretKey)
    {
        _secretKey = secretKey;
    }

    // Generates signed JWT with redirect token as 'sub' claim
    public string GenerateToken(string redirectToken)
    {
        var key = Convert.FromBase64String(GetBase64Secret(_secretKey)); // Ensures valid key length
        var credentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, redirectToken),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: null,
            audience: null,
            claims: claims,
            expires: DateTime.UtcNow.Add(_expiry),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    // Extracts redirect token from 'sub' claim
    public string? ExtractRedirectToken(string token)
    {
        try
        {
            var handler = new JwtSecurityTokenHandler();
            var jwtToken = handler.ReadJwtToken(token);
            return jwtToken.Payload.Sub;
        }
        catch
        {
            return null;
        }
    }

    // Validates token: signature, expiration, and checks 'sub' is present and non-empty
    public bool IsTokenValid(string token)
    {
        var handler = new JwtSecurityTokenHandler();
        var key = Convert.FromBase64String(GetBase64Secret(_secretKey));

        try
        {
            handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuer = false,
                ValidateAudience = false,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ClockSkew = TimeSpan.FromMinutes(1)
            }, out _);

            var sub = ExtractRedirectToken(token);
            return !string.IsNullOrWhiteSpace(sub);
        }
        catch
        {
            return false;
        }
    }

    // Helper: ensures secret key is valid Base64 and long enough for HS256
    private string GetBase64Secret(string secret)
    {
        if (string.IsNullOrEmpty(secret)) throw new ArgumentException("Secret key is required");
        return secret.PadRight((secret.Length + 3) / 4 * 4, '='); // Simple padding fix if needed
    }
}`
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              JWT Code Codes
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Verify JWT in Your Language</h2>
            <p className="text-muted-foreground">
              Select your programming language to see JWT verification Code
            </p>
          </div>

          <Tabs defaultValue="javascript" className="w-full">
            <TabsList className="grid grid-cols-3 lg:grid-cols-5 gap-2 h-auto p-2">
              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
              <TabsTrigger value="typescript">TypeScript</TabsTrigger>
              <TabsTrigger value="java">Java</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="csharp">C#</TabsTrigger>
            </TabsList>

            {Object.entries(codeExamples).map(([language, code]) => (
              <TabsContent key={language} value={language} className="mt-4">
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(code, language)}
                    className="absolute top-2 right-2 z-10"
                  >
                    {copiedLanguage === language ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <div className="p-6 pt-12 rounded-lg bg-muted/30 overflow-x-auto border border-border/50">
                    <SyntaxHighlighter code={code} language={language} />
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default CodeExamples;