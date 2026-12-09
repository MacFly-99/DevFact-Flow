"use client";

import { Mail } from "lucide-react";

export function SendDocumentButton({
  email,
  subject,
  body,
}: {
  email: string;
  subject: string;
  body: string;
}) {
  // On encode les paramètres pour que l'URL soit valide
  const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <a
      href={mailtoLink}
      className="flex items-center justify-center gap-2 bg-brand-accent text-brand-night hover:bg-brand-accent/90 px-4 py-2 rounded-md font-bold transition-colors text-sm cursor-pointer"
    >
      <Mail className="h-4 w-4" /> Envoyer
    </a>
  );
}
