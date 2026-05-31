"use client";

import React, { useState } from "react";
import { PlusCircle, Check } from "lucide-react";

interface Props {
  opportunity: {
    title: string;
    tagline: string;
    features: string[];
  };
}

export default function QuickAddButton({ opportunity }: Props) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    const textToAdd = `
--- OPPORTUNITY IDEA ---
Title: ${opportunity.title}
Tagline: ${opportunity.tagline}

MVP Features:
${opportunity.features.map((f, i) => `${i + 1}. ${f}`).join("\n")}
------------------------
    `.trim() + "\n\n";

    const currentText = localStorage.getItem("gapfinder_notebook") || "";
    const newText = currentText ? currentText + "\n" + textToAdd : textToAdd;
    
    localStorage.setItem("gapfinder_notebook", newText);
    
    // Dispatch a custom event so the Notebook component can listen and update instantly
    window.dispatchEvent(new Event("notebook_updated"));
    
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      onClick={handleAdd}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-all text-xs font-bold"
    >
      {added ? <Check className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
      {added ? "Added to Notebook" : "Quick Add to Notebook"}
    </button>
  );
}
