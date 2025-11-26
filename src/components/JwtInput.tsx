import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { ClipboardPaste } from "lucide-react";
import { useEffect, useRef } from "react";

interface JwtInputProps {
  value: string;
  onChange: (value: string) => void;
  highlightSection?: "header" | "payload" | "signature" | null;
}

export function JwtInput({ value, onChange, highlightSection }: JwtInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!textareaRef.current || !overlayRef.current) return;

    const syncScroll = () => {
      overlayRef.current!.scrollTop = textareaRef.current!.scrollTop;
      overlayRef.current!.scrollLeft = textareaRef.current!.scrollLeft;
    };

    textareaRef.current.addEventListener('scroll', syncScroll);
    return () => textareaRef.current?.removeEventListener('scroll', syncScroll);
  }, []);

  useEffect(() => {
    if (!textareaRef.current || !overlayRef.current || !value) return;

    overlayRef.current.scrollTop = textareaRef.current.scrollTop;
    overlayRef.current.scrollLeft = textareaRef.current.scrollLeft;

    const textareaStyle = window.getComputedStyle(textareaRef.current);
    overlayRef.current.style.fontFamily = textareaStyle.fontFamily;
    overlayRef.current.style.fontSize = textareaStyle.fontSize;
    overlayRef.current.style.lineHeight = textareaStyle.lineHeight;
    overlayRef.current.style.padding = textareaStyle.padding;
    overlayRef.current.style.border = textareaStyle.border;
  }, [value]);

  const renderColoredToken = () => {
    if (!value) return null;
    
    const parts = value.split(".");
    if (parts.length !== 3) {
      return <span className="text-foreground">{value}</span>;
    }

    const defaultColorClasses = {
      header: "text-blue-500",
      payload: "text-pink-500", 
      signature: "text-green-500"
    };

    const hoverColorClasses = {
      header: highlightSection === "header" ? "text-blue-500" : "text-foreground",
      payload: highlightSection === "payload" ? "text-pink-500" : "text-foreground",
      signature: highlightSection === "signature" ? "text-green-500" : "text-foreground"
    };

    // Use hover colors when a section is highlighted, otherwise use default colors
    const colorClasses = highlightSection ? hoverColorClasses : defaultColorClasses;

    return (
      <>
        <span className={`transition-colors duration-300 ${colorClasses.header}`}>
          {parts[0]}
        </span>
        <span className={highlightSection && highlightSection !== "header" && highlightSection !== "payload" ? "text-foreground" : ""}>.</span>
        <span className={`transition-colors duration-300 ${colorClasses.payload}`}>
          {parts[1]}
        </span>
        <span className={highlightSection && highlightSection !== "payload" && highlightSection !== "signature" ? "text-foreground" : ""}>.</span>
        <span className={`transition-colors duration-300 ${colorClasses.signature}`}>
          {parts[2]}
        </span>
      </>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="jwt-input" className="text-base font-semibold">
          JWT Token
        </Label>
        <ClipboardPaste className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="relative">
        {/* Visible textarea with cursor and selection */}
        <Textarea
          ref={textareaRef}
          id="jwt-input"
          placeholder="Paste your JWT token here (Bearer token supported, e.g., Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[140px] font-mono text-lg md:text-xl leading-relaxed resize-none transition-all duration-300 ease-in-out caret-foreground bg-transparent"
          style={{ color: 'transparent' }}
        />
        
        {/* Colored overlay - only shows text, no background */}
        {value && (
          <div
            ref={overlayRef}
            className="absolute inset-0 pointer-events-none p-3 font-mono text-lg md:text-xl leading-relaxed overflow-auto whitespace-pre-wrap break-all bg-transparent"
            aria-hidden="true"
            style={{ 
              margin: 0,
              border: 'none',
              background: 'transparent',
              borderColor: '#10b5cb',
              borderRadius: '0.75rem'
            }}
            spellCheck={false}
          >
            {renderColoredToken()}
          </div>
        )}
      </div>
    </div>
  );
}