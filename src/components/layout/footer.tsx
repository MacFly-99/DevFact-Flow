import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-black/20 backdrop-blur-md py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Logo + Copyright */}
        <div className="flex items-center gap-3">
          <Image
            src="/logo.svg"
            alt="DevFact Flow"
            width={28}
            height={28}
            className="h-7 w-7"
          />
          <p className="text-sm text-text-muted">
            © {new Date().getFullYear()} DevFact Flow. Tous droits réservés.
          </p>
        </div>

        {/* Liens Légaux (Regroupés) */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-text-muted">
          <Link
            href="/legal"
            className="hover:text-brand-accent transition-colors"
          >
            Mentions légales
          </Link>
          <Link
            href="/terms"
            className="hover:text-brand-accent transition-colors"
          >
            CGU / CGV
          </Link>
          <Link
            href="/privacy"
            className="hover:text-brand-accent transition-colors"
          >
            Confidentialité
          </Link>
          <Link
            href="/license"
            className="hover:text-brand-accent transition-colors"
          >
            Licence
          </Link>
          <Link
            href="/third-party-licenses"
            className="hover:text-brand-accent transition-colors"
          >
            Licences Tierces
          </Link>
          <a
            href="mailto:contact.matteo.devweb@gmail.com.com"
            className="hover:text-brand-accent transition-colors"
          >
            Support
          </a>
        </div>
      </div>
    </footer>
  );
}
