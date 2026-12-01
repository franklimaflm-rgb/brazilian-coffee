import { useLanguage } from "@/i18n/LanguageContext";
import { Coffee, Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { formatHours } from "@/lib/storeSettings";

export const Footer = () => {
  const { t, language } = useLanguage();
  const { settings } = useStoreSettings();

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Business Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Coffee className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold text-foreground">Café Academy</span>
            </div>
            <p className="text-muted-foreground text-sm">
              {t('delivery.description')}
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{t('delivery.businessAddress')}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{formatHours(settings.opening_hours, language === 'pt-BR' ? 'pt-BR' : 'en')}</span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">{t('footer.contact')}</h3>
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{t('delivery.businessInfo')}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <a href={`tel:${t('delivery.businessPhone')}`} className="hover:text-primary transition-colors">
                    {t('delivery.businessPhone')}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <a href={`mailto:${t('delivery.businessEmail')}`} className="hover:text-primary transition-colors">
                    {t('delivery.businessEmail')}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">{t('footer.quickAccess')}</h3>
            <div className="space-y-2">
              <Link to="/" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('nav.home')}
              </Link>
              <Link to="/menu" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('nav.menu')}
              </Link>
              <Link to="/delivery" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('nav.delivery')}
              </Link>
              <Link to="/para-cafes" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Criar loja para meu café</Link>
              <Link to="/auth" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('auth.login')} / {t('auth.signup')}
              </Link>
              <Link to="/track-order" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                Track Order
              </Link>
              <Link to="/qrcode" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('nav.qrcode')}
              </Link>
              <Link to="/help" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                {t('nav.help')}
              </Link>
            </div>
          </div>

          {/* Social Media & Additional Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">{t('footer.social')}</h3>
            <div className="flex gap-3">
              <button 
                className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Facebook"
                onClick={(e) => e.preventDefault()}
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button 
                className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Instagram"
                onClick={(e) => e.preventDefault()}
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button 
                className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Twitter"
                onClick={(e) => e.preventDefault()}
              >
                <Twitter className="w-4 h-4" />
              </button>
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="mb-2 font-medium">Delivery Area:</p>
              <p className="break-word leading-relaxed">
                Market Harborough, Lubenham, Great Bowden, Little Bowden and surrounding villages (5km radius)
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-muted-foreground">
            © 2024 Brazilian Coffee Academy. All rights reserved.
          </div>
          <div className="text-sm text-muted-foreground">
            Made with ❤️ for coffee lovers in Leicestershire
          </div>
        </div>
      </div>
    </footer>
  );
};
