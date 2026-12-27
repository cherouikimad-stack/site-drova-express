import React from 'react';
import { BrandLogo } from '../common/BrandLogo.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { sanitizeHttpUrl } from '../../config/agencies.ts';
import { ArrowUpRight, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const { settings } = useSiteContent();

  const footerDescription =
    language === 'ar'
      ? settings.FOOTER_DESC_AR ||
        'شركة جزائرية متخصصة في خدمات الشحن السريع واللوجستيك الذكي لمتاجر التجارة الإلكترونية والمؤسسات. حلول دفع عند الاستلام موثوقة وشبكة توزيع وطنية.'
      : settings.FOOTER_DESC_FR ||
        (language === 'en'
          ? 'Algerian express delivery and smart logistics company for e-commerce stores and businesses. Reliable cash on delivery and nationwide distribution.'
          : 'Société algérienne de livraison express et logistique intelligente pour les e-commerçants et les entreprises. Solutions COD fiables et réseau national.');

  const socialLinks = [
    { label: 'Facebook', url: sanitizeHttpUrl(settings.SOCIAL_FACEBOOK) },
    { label: 'Instagram', url: sanitizeHttpUrl(settings.SOCIAL_INSTAGRAM) },
    { label: 'LinkedIn', url: sanitizeHttpUrl(settings.SOCIAL_LINKEDIN) },
    { label: 'TikTok', url: sanitizeHttpUrl(settings.SOCIAL_TIKTOK) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const handleNav = (path: string) => {
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-neutral-100 dark:bg-[#080808] border-t border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-400 pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo size="lg" showTagline={true} variant="auto" />
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed pt-2">
              {footerDescription}
            </p>
            <div className="pt-2 text-xs font-mono text-neutral-500 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF0000]" />
              <span>DROVA EXPRESS • ALGERIA</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => handleNav('/')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/services')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.services}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/for-merchants')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.forMerchants}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/coverage')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.coverage}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/tracking')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.tracking}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/about')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/contact')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Business & Legal */}
          <div>
            <h4 className="text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono">
              {t.footer.legal}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => handleNav('/become-a-partner')}
                  className="text-[#FF0000] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{t.nav.becomePartner}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/privacy')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/terms')} className="hover:text-black dark:hover:text-white transition-colors cursor-pointer">
                  {t.footer.terms}
                </button>
              </li>
              <li className="pt-2">
                <button
                  onClick={() => handleNav('/admin')}
                  className="text-xs text-neutral-500 hover:text-black dark:hover:text-neutral-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.nav.adminPortal}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details & Social Media */}
          <div>
            <h4 className="text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono">
              {t.contact.title}
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                <span dir="ltr" className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {settings.HEADQUARTERS || 'Aflou city zahi ben Aissa'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                <span dir="ltr" className="text-xs font-mono text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {settings.SUPPORT_PHONE || '0564 91 34 40 / 0564 91 34 41 / 0564 91 34 42 / 0564 91 34 43 / 0564 91 34 44'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF0000] shrink-0" />
                <span className="text-xs font-mono text-neutral-700 dark:text-neutral-300">
                  {settings.SUPPORT_EMAIL || 'contact@drovaexpress.com'}
                </span>
              </div>

              {/* Social Channels */}
              {socialLinks.length > 0 && (
                <div className="pt-3">
                  <div className="text-xs text-neutral-500 mb-2">{t.footer.social}</div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    {socialLinks.map((social, idx) => (
                      <React.Fragment key={social.label}>
                        {idx > 0 && <span>·</span>}
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#FF0000] transition-colors"
                        >
                          {social.label}
                        </a>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar with Copyright & Privacy note */}
        <div className="border-t border-neutral-200 dark:border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            {t.footer.rights}
          </div>
          <div className="font-mono tracking-widest text-[#FF0000]">
            DROVA EXPRESS • NOTHING IS FAR AWAY
          </div>
        </div>
      </div>
    </footer>
  );
};
