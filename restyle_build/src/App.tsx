import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { Menu, Share2, ShoppingBag, X } from 'lucide-react';
import {
  DETAIL_COLORS,
  DetailColorId,
  POLO_BASES,
  PageId,
  PaymentMethodId,
  PaymentScheduleId,
  PoloBaseId,
  SERVICES_CATALOG,
  ServiceModId,
  UploadedReference,
  calculateQuote,
} from './data/restyleData';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ServicesPage } from './pages/ServicesPage';
import { TutorialPage } from './pages/TutorialPage';
import { ContactPage } from './pages/ContactPage';
import { BrandLogo } from './components/BrandLogo';
import { QuoteDrawer } from './components/QuoteDrawer';
import { buildShareUrl } from './utils/exportQuote';
import {
  getAccessToken,
  googleSignIn,
  initAuth,
  logoutGoogle,
} from './services/googleDrive';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'productos', label: 'Productos' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'contacto', label: 'Contacto' },
];

const VALID_PAGES: PageId[] = ['inicio', 'productos', 'servicios', 'tutorial', 'contacto'];

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'inicio';
  const params = new URLSearchParams(window.location.search);
  const queryPage = params.get('page') as PageId | null;
  const hashPage = window.location.hash.replace('#', '') as PageId;
  const candidate = queryPage || hashPage;
  if (candidate && VALID_PAGES.includes(candidate)) {
    return candidate;
  }
  return 'inicio';
}

function getInitialBase(): PoloBaseId {
  if (typeof window === 'undefined') return 'crudo';
  const base = new URLSearchParams(window.location.search).get('base') as PoloBaseId | null;
  if (base && base in POLO_BASES) return base;
  return 'crudo';
}

function getInitialDetailColor(): DetailColorId {
  if (typeof window === 'undefined') return 'indigo';
  const color = new URLSearchParams(window.location.search).get('color') as DetailColorId | null;
  if (color && color in DETAIL_COLORS) return color;
  return 'indigo';
}

function getInitialMods(): ServiceModId[] {
  if (typeof window === 'undefined') return ['corte', 'bolsillo', 'estampado'];
  const modsParam = new URLSearchParams(window.location.search).get('mods');
  if (!modsParam) return ['corte', 'bolsillo', 'estampado'];
  const validIds = new Set(SERVICES_CATALOG.map((s) => s.id));
  const parsed = modsParam
    .split(',')
    .filter((id): id is ServiceModId => validIds.has(id as ServiceModId));
  return parsed.length > 0 ? parsed : ['corte', 'bolsillo', 'estampado'];
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [activeBase, setActiveBase] = useState<PoloBaseId>(getInitialBase);
  const [detailColor, setDetailColor] = useState<DetailColorId>(getInitialDetailColor);
  const [selectedMods, setSelectedMods] = useState<ServiceModId[]>(getInitialMods);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('yape');
  const [paymentSchedule, setPaymentSchedule] = useState<PaymentScheduleId>('mitad');
  const [comparePos, setComparePos] = useState<number>(50);
  const [syncAll, setSyncAll] = useState<boolean>(true);
  const [referencePhoto, setReferencePhoto] = useState<UploadedReference | null>(null);
  const [currentPoloPhoto, setCurrentPoloPhoto] = useState<UploadedReference | null>(null);
  const [quoteDrawerOpen, setQuoteDrawerOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [footerCopied, setFooterCopied] = useState<boolean>(false);

  // Firebase Auth & Google Drive OAuth state (in-memory token only)
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState<boolean>(false);
  const [isSigningInGoogle, setIsSigningInGoogle] = useState<boolean>(false);

  const quote = useMemo(() => calculateQuote(selectedMods), [selectedMods]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setHasDriveToken(Boolean(token));
      },
      () => {
        setGoogleUser(null);
        setHasDriveToken(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async (): Promise<string | null> => {
    setIsSigningInGoogle(true);
    try {
      const existing = await getAccessToken();
      if (existing) {
        setHasDriveToken(true);
        return existing;
      }
      const res = await googleSignIn();
      setGoogleUser(res.user);
      setHasDriveToken(true);
      return res.accessToken;
    } catch {
      return null;
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleGoogleSignOut = async (): Promise<void> => {
    await logoutGoogle();
    setGoogleUser(null);
    setHasDriveToken(false);
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    try {
      const url = new URL(window.location.href);
      url.hash = page;
      url.searchParams.set('page', page);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore if restricted
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleMod = (id: ServiceModId) => {
    setSelectedMods((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyPreset = (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    presetColor?: DetailColorId
  ) => {
    setActiveBase(baseId);
    setSelectedMods(modIds);
    if (presetColor) {
      setDetailColor(presetColor);
    }
    navigateTo('servicios');
  };

  const handleStartOrderWithPreset = (
    baseId: PoloBaseId,
    modIds: ServiceModId[],
    presetColor?: DetailColorId
  ) => {
    setActiveBase(baseId);
    setSelectedMods(modIds);
    if (presetColor) {
      setDetailColor(presetColor);
    }
    setQuoteDrawerOpen(true);
  };

  const handleFooterShare = async () => {
    const shareUrl = buildShareUrl(activePage, activeBase, selectedMods, detailColor);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFooterCopied(true);
      setTimeout(() => setFooterCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B] overflow-x-clip">
      {/* TOP BAR CONTRACT: 3 zones */}
      <header className="sticky top-0 z-40 border-b border-[#E5E0D8] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('inicio');
            }}
            className="whitespace-nowrap shrink-0"
          >
            <BrandLogo size="sm" />
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]"
            aria-label="Navegación principal"
          >
            {NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1E40AF] text-[#18181B] font-semibold'
                      : 'border-transparent hover:text-[#18181B] hover:border-[#D4CFC5]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQuoteDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {quote.count > 0 ? `Iniciar pedido · S/${quote.finalTotal}` : 'Iniciar pedido'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-[#18181B] hover:bg-[#EFECE5] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#E5E0D8] bg-white px-6 py-3 flex flex-col gap-1"
            aria-label="Navegación móvil"
          >
            {NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  className={`py-2.5 text-sm font-medium rounded-lg px-3 ${
                    active
                      ? 'bg-[#F2EFE9] text-[#18181B] font-semibold'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#tutorial"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('tutorial');
              }}
              className={`py-2.5 text-sm font-medium rounded-lg px-3 ${
                activePage === 'tutorial'
                  ? 'bg-[#F2EFE9] text-[#18181B] font-semibold'
                  : 'text-[#1E40AF] hover:bg-[#F2EFE9]'
              }`}
            >
              Tutorial de uso
            </a>
          </nav>
        )}
      </header>

      {/* ACTIVE PAGE CONTENT */}
      <main className="flex-1 pb-20 md:pb-0">
        {activePage === 'inicio' && (
          <HomePage
            onNavigate={navigateTo}
            onStartOrder={() => setQuoteDrawerOpen(true)}
            comparePos={comparePos}
            onComparePosChange={setComparePos}
            syncAll={syncAll}
            onToggleSync={() => setSyncAll((s) => !s)}
            onApplyPreset={handleApplyPreset}
          />
        )}

        {activePage === 'productos' && (
          <ProductsPage
            comparePos={comparePos}
            onComparePosChange={setComparePos}
            syncAll={syncAll}
            onToggleSync={() => setSyncAll((s) => !s)}
            onApplyPreset={handleApplyPreset}
            onStartOrderWithPreset={handleStartOrderWithPreset}
          />
        )}

        {activePage === 'servicios' && (
          <ServicesPage
            activeBase={activeBase}
            onSelectBase={setActiveBase}
            detailColor={detailColor}
            onSelectDetailColor={setDetailColor}
            selectedMods={selectedMods}
            onToggleMod={handleToggleMod}
            quote={quote}
            paymentMethod={paymentMethod}
            onSelectPaymentMethod={setPaymentMethod}
            paymentSchedule={paymentSchedule}
            onSelectPaymentSchedule={setPaymentSchedule}
            comparePos={comparePos}
            onComparePosChange={setComparePos}
            referencePhoto={referencePhoto}
            onReferenceChange={setReferencePhoto}
            currentPoloPhoto={currentPoloPhoto}
            onCurrentPoloChange={setCurrentPoloPhoto}
            onNavigate={navigateTo}
            onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
            googleUser={googleUser}
            hasDriveToken={hasDriveToken}
            isSigningInGoogle={isSigningInGoogle}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
          />
        )}

        {activePage === 'tutorial' && (
          <TutorialPage
            onNavigate={navigateTo}
            onStartOrder={() => setQuoteDrawerOpen(true)}
          />
        )}

        {activePage === 'contacto' && (
          <ContactPage
            activeBase={activeBase}
            detailColor={detailColor}
            selectedMods={selectedMods}
            quote={quote}
            paymentMethod={paymentMethod}
            onSelectPaymentMethod={setPaymentMethod}
            paymentSchedule={paymentSchedule}
            onSelectPaymentSchedule={setPaymentSchedule}
            referencePhoto={referencePhoto}
            onReferenceChange={setReferencePhoto}
            currentPoloPhoto={currentPoloPhoto}
            onCurrentPoloChange={setCurrentPoloPhoto}
            onNavigate={navigateTo}
            googleUser={googleUser}
            hasDriveToken={hasDriveToken}
            isSigningInGoogle={isSigningInGoogle}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
          />
        )}
      </main>

      {/* CLEAN FOOTER */}
      <footer className="border-t border-[#E5E0D8] bg-white pb-20 md:pb-0">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <BrandLogo showSlogan />
            <p className="mt-2.5 text-xs text-[#52525B]">
              Entrega en 5 días hábiles · Ajuste gratuito · Yape, Plin, Transferencia y Tarjeta
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6 text-xs font-medium text-[#52525B]">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className="hover:text-[#18181B] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('tutorial')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Tutorial de uso
            </button>
            <button
              type="button"
              onClick={handleFooterShare}
              className="inline-flex items-center gap-1.5 text-[#18181B] hover:text-[#1E40AF] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {footerCopied ? 'Enlace copiado' : 'Compartir tienda'}
            </button>
            <button
              type="button"
              onClick={() => setQuoteDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Iniciar pedido
            </button>
          </div>
        </div>
      </footer>

      {/* STICKY MOBILE ORDER BAR */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E5E0D8] bg-white/95 backdrop-blur-sm px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-[#52525B] truncate">
            {quote.count} {quote.count === 1 ? 'cambio' : 'cambios'}
            {quote.savings > 0 ? ` · Desc. -S/${quote.savings}` : ` · ${POLO_BASES[activeBase].shortName}`}
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-base font-bold text-[#18181B] tabular-nums">
              S/{quote.finalTotal}
            </span>
            {quote.savings > 0 && (
              <span className="font-mono text-[11px] text-[#71717A] line-through tabular-nums">
                S/{quote.rawTotal}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setQuoteDrawerOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Iniciar pedido
        </button>
      </div>

      {/* SLIDE-OVER QUOTE DRAWER */}
      <QuoteDrawer
        isOpen={quoteDrawerOpen}
        onClose={() => setQuoteDrawerOpen(false)}
        baseId={activeBase}
        onSelectBase={setActiveBase}
        detailColor={detailColor}
        onSelectDetailColor={setDetailColor}
        selectedMods={selectedMods}
        onToggleMod={handleToggleMod}
        onClearMods={() => setSelectedMods([])}
        quote={quote}
        paymentMethod={paymentMethod}
        onSelectPaymentMethod={setPaymentMethod}
        paymentSchedule={paymentSchedule}
        onSelectPaymentSchedule={setPaymentSchedule}
        referencePhoto={referencePhoto}
        currentPoloPhoto={currentPoloPhoto}
        onNavigate={navigateTo}
        googleUser={googleUser}
        hasDriveToken={hasDriveToken}
        isSigningInGoogle={isSigningInGoogle}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
      />
    </div>
  );
}
