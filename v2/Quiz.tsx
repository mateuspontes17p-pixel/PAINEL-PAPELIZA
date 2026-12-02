import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Store,
  Palette,
  Gift,
  Package,
  Check,
  Upload,
  Image as ImageIcon,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ExternalLink,
  Copy,
  CheckCircle2,
  Lock,
  BarChart3,
  Users,
  MousePointerClick,
  Settings,
  LogOut,
  Search,
  MapPin,
  Phone,
  Smartphone,
  Maximize2,
  Minimize2,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
  Eye,
  X,
  Sliders,
  Layers,
  Tag,
  PenTool,
  BookOpen,
  Calendar,
  Briefcase,
  Sparkle,
  ChevronRight
} from 'lucide-react';
import {createRoot} from 'react-dom/client';

const BRAND_PALETTES_16 = [
  { id: 'azul', name: 'Azul', primary: '#2563EB', secondary: '#1D4ED8', accent: '#60A5FA' },
  { id: 'rosa', name: 'Rosa', primary: '#EC4899', secondary: '#DB2777', accent: '#F472B6' },
  { id: 'roxo', name: 'Roxo', primary: '#7C3AED', secondary: '#5B21B6', accent: '#A78BFA' },
  { id: 'verde', name: 'Verde', primary: '#16A34A', secondary: '#15803D', accent: '#4ADE80' },
  { id: 'vermelho', name: 'Vermelho', primary: '#DC2626', secondary: '#B91C1C', accent: '#F87171' },
  { id: 'laranja', name: 'Laranja', primary: '#EA580C', secondary: '#C2410C', accent: '#FB923C' },
  { id: 'turquesa', name: 'Turquesa', primary: '#0D9488', secondary: '#0F766E', accent: '#2DD4BF' },
  { id: 'amarelo', name: 'Amarelo', primary: '#D97706', secondary: '#B45309', accent: '#FBBF24' },
  { id: 'rosa-lilas', name: 'Rosa e lilás', primary: '#EC4899', secondary: '#8B5CF6', accent: '#F472B6' },
  { id: 'azul-rosa', name: 'Azul e rosa', primary: '#2563EB', secondary: '#EC4899', accent: '#38BDF8' },
  { id: 'azul-amarelo', name: 'Azul e amarelo', primary: '#1D4ED8', secondary: '#F59E0B', accent: '#3B82F6' },
  { id: 'preto-dourado', name: 'Preto e dourado', primary: '#18181B', secondary: '#CA8A04', accent: '#EAB308' },
  { id: 'verde-bege', name: 'Verde e bege', primary: '#15803D', secondary: '#B49A78', accent: '#86EFAC' },
  { id: 'tons-pastel', name: 'Tons pastel', primary: '#F472B6', secondary: '#A78BFA', accent: '#38BDF8' },
  { id: 'multicolorida', name: 'Multicolorida', primary: '#2563EB', secondary: '#EC4899', accent: '#F59E0B' },
  { id: 'neutra', name: 'Neutra', primary: '#334155', secondary: '#64748B', accent: '#94A3B8' }
];

const DIAGNOSTIC_OPTIONS = [
  {
    id: 'catalog',
    label: 'Organizar meu catálogo de produtos',
    hint: 'Apresentar os itens por categoria de forma clara e profissional'
  },
  {
    id: 'whatsapp',
    label: 'Receber pedidos pelo WhatsApp',
    hint: 'Cliente escolhe os itens na vitrine e já envia o pedido pronto'
  },
  {
    id: 'photos',
    label: 'Parar de enviar fotos e preços individualmente',
    hint: 'Economizar tempo no atendimento diário sem repetir informações'
  },
  {
    id: 'presence',
    label: 'Ter uma presença online mais profissional',
    hint: 'Passar mais credibilidade com a logo e as cores da minha loja'
  }
];



function getContrastText(hex) {
  const clean = (hex || '#2563EB').replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 37;
  const g = parseInt(clean.substring(2, 4), 16) || 99;
  const b = parseInt(clean.substring(4, 6), 16) || 235;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0F172A' : '#FFFFFF';
}

function InovaVitrineBrand({ customLogoUrl = '', size = 'md', subtitle = false }) {
  const iconDim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {customLogoUrl ? (
        <img
          src={customLogoUrl}
          alt="InovaVitrine"
          className="h-9 w-auto object-contain"
        />
      ) : (
        <>
          <div
            className={`${iconDim} rounded-xl bg-gradient-to-br from-[#2563EB] to-[#5B50EC] flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0`}
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="w-5 h-5"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Toldo estilizado de vitrine digital */}
              <path
                d="M6 11.5C6 9.567 7.567 8 9.5 8H22.5C24.433 8 26 9.567 26 11.5V13.5C26 15.157 24.657 16.5 23 16.5C21.343 16.5 20 15.157 20 13.5C20 15.157 18.657 16.5 17 16.5C15.343 16.5 14 15.157 14 13.5C14 15.157 12.657 16.5 11 16.5C9.343 16.5 8 15.157 8 13.5V11.5Z"
                fill="white"
              />
              {/* Estrutura da loja */}
              <path
                d="M8.5 16.5V22.5C8.5 23.605 9.395 24.5 10.5 24.5H21.5C22.605 24.5 23.5 23.605 23.5 22.5V16.5"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Ponto de destaque digital */}
              <circle cx="16" cy="20.5" r="1.8" fill="white" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span
              className={`${textClass} font-extrabold tracking-tight text-slate-900`}
            >
              Inova<span className="text-[#2563EB]">Vitrine</span>
            </span>
            {subtitle && (
              <span className="text-[11px] font-medium text-slate-500 mt-0.5">
                Vitrines Digitais para Papelarias
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================

function demoLink(templateId,storeName,colors){
 const params=new URLSearchParams({modelo:templateId==='criativo'?'02':'01',nome:storeName.trim(),cor:colors.primary,apoio:colors.secondary,destaque:colors.accent});
 return '/v2/demo?'+params;
}
function StorefrontTemplatePreview({templateId,storeName,colors}){
 return <div inert className="relative overflow-hidden rounded-3xl border-4 border-slate-800 bg-white h-[330px]"><iframe title={'Prévia de '+storeName} tabIndex={-1} style={{width:'200%',height:'200%',transform:'scale(.5)',transformOrigin:'top left',pointerEvents:'none'}} src={demoLink(templateId,storeName,colors)}/></div>;
}
function App(){
 const [step,setStep]=useState('hero'),[storeName,setStoreName]=useState(''),[diagnostics,setDiagnostics]=useState([]),[formError,setFormError]=useState('');
 const [colors,setColors]=useState(BRAND_PALETTES_16[0]),[selectedPaletteId,setSelectedPaletteId]=useState('azul'),[showManualColors,setShowManualColors]=useState(false),[template,setTemplate]=useState('moderno');
 const adminConfig={heroBadge:'SUA LOJA DIGITAL COMEÇA AQUI',heroHeadline:'Veja como ficaria a loja online da sua papelaria.',heroSubheadline:'Suas cores e uma vitrine personalizada para apresentar seus produtos e receber pedidos pelo WhatsApp.',platformLogoUrl:''};
 const availableTemplates=[{id:'moderno',badge:'Modelo 01',name:'Moderno e organizado',description:'O layout Aurora com categorias em destaque e catálogo organizado.'},{id:'criativo',badge:'Modelo 02',name:'Criativo e personalizado',description:'Mais cor, composição criativa e cartões arredondados.'}];
 const funnelStepsOrder=['name','diagnostic','interstitial','logo','template'];
 const currentFunnelIndex=funnelStepsOrder.indexOf(step),progressPercent=(currentFunnelIndex+1)*100/funnelStepsOrder.length;
 function handleBack(){setStep(funnelStepsOrder[currentFunnelIndex-1]||'hero')}
 useEffect(()=>{window.scrollTo(0,0);setFormError('')},[step]);
  return (
    <div
      className="min-h-screen bg-[#FDF8F4] text-slate-900 flex flex-col justify-between selection:bg-[#2563EB]/15 selection:text-[#2563EB]"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
    >
      {/* Fonte Plus Jakarta Sans */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .step-animate { animation: fadeSlideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>

      {/* Cabeçalho consistente com a marca oficial InovaVitrine */}
      <header className="w-full border-b border-slate-200/60 bg-[#FDF8F4]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {currentFunnelIndex >= 0 && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Voltar etapa"
                className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:border-slate-300 transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                window.history.replaceState({}, '', window.location.pathname);
                setStep('hero');
              }}
              className="text-left focus:outline-none"
            >
              <InovaVitrineBrand customLogoUrl={adminConfig.platformLogoUrl} />
            </button>
          </div>

          {currentFunnelIndex >= 0 ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                Etapa {currentFunnelIndex + 1} de {funnelStepsOrder.length}
              </span>
              <div className="w-24 sm:w-36 h-2 rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#5B50EC] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          ) : step === 'result' ? (
            <button
              type="button"
              onClick={() => {
                window.history.replaceState({}, '', window.location.pathname);
                setStep('name');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
              Criar outra vitrine
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {

                setStep('name');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-800 hover:border-[#2563EB]/40 transition"
            >
              Testar grátis
              <ArrowRight className="w-3.5 h-3.5 text-[#2563EB]" />
            </button>
          )}
        </div>
      </header>

      {/* ==================================================================== */}
      {/* TELA 01 — APRESENTAÇÃO (PRIMEIRA DOBRA CLEAN TECH PREMIUM)           */}
      {/* ==================================================================== */}
      {step === 'hero' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center step-animate">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="text-[11px] font-extrabold tracking-wider text-[#2563EB] uppercase">
                  {adminConfig.heroBadge}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                {adminConfig.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {adminConfig.heroSubheadline}
              </p>

              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => {

                    setStep('name');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#5B50EC] hover:opacity-95 text-white font-extrabold text-base shadow-lg shadow-blue-600/20 transition active:scale-[0.99]"
                >
                  <span>Criar minha vitrine grátis</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <p className="text-xs font-medium text-slate-500 flex items-center justify-center lg:justify-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Sem cartão de crédito. Sem compromisso.</span>
                </p>
              </div>

              {/* Pilares objetivos do produto */}
              <div className="pt-3 grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0 text-left">
                {[
                  { title: 'Sua marca', desc: 'Suas cores e nome' },
                  { title: 'Catálogo limpo', desc: 'Por categorias' },
                  { title: 'WhatsApp direto', desc: 'Pedido organizado' }
                ].map((item) => (
                  <div
                    key={item.title}
                    className="bg-white/80 rounded-2xl p-3 border border-slate-200/70"
                  >
                    <p className="text-xs font-extrabold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Composição visual mostrando uma vitrine real de papelaria em smartphone */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[300px]">
                <StorefrontTemplatePreview
                  templateId="moderno"
                  storeName="Papelaria Encanto"
                  colors={{ primary: '#2563EB', secondary: '#5B50EC', accent: '#0EA5E9' }}
                  segment="Papelaria"
                />
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TELA 06 — IDENTIDADE VISUAL (GRADE DE 16 PALETAS PROFISSIONAIS)      */}
      {/* ==================================================================== */}
      {step === 'logo' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6 step-animate">
            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Passo 4 • Identidade Visual
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                <span aria-hidden="true">🎨 </span>Qual é a cor da sua logo ou empresa?
              </h1>
              <p className="text-sm sm:text-base text-slate-500">
                Escolha a combinação que mais se aproxima da identidade da sua papelaria.
              </p>
            </div>

            {/* Prévia dinâmica compacta da identidade visual com o nome da papelaria */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 shadow-xs transition-colors"
                  style={{
                    backgroundColor: colors.primary,
                    color: getContrastText(colors.primary)
                  }}
                >
                  {(storeName.trim() || 'PJ')
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Prévia da identidade
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                    {storeName.trim() || 'Sua Papelaria'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                  style={{
                    backgroundColor: colors.primary,
                    color: getContrastText(colors.primary)
                  }}
                >
                  Botão
                </span>
                <span
                  className="hidden sm:inline-block px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors"
                  style={{
                    backgroundColor: colors.secondary,
                    color: getContrastText(colors.secondary)
                  }}
                >
                  Destaque
                </span>
                <span
                  className="w-4 h-4 rounded-full border border-black/10 transition-colors"
                  style={{ backgroundColor: colors.accent }}
                />
              </div>
            </div>

            {/* Grade de 16 paletas profissionais (3 colunas no mobile, 4 no desktop) */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {BRAND_PALETTES_16.map((palette) => {
                const isSelected = selectedPaletteId === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => {
                      setSelectedPaletteId(palette.id);
                      setColors({
                        primary: palette.primary,
                        secondary: palette.secondary,
                        accent: palette.accent
                      });
                    }}
                    className={`group relative rounded-2xl bg-white p-3 text-left border transition-all flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-md shadow-blue-900/5'
                        : 'border-slate-200/80 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      {/* Três amostras de cores harmonizadas */}
                      <div className="flex items-center -space-x-1">
                        <span
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full ring-2 ring-white shadow-2xs"
                          style={{ backgroundColor: palette.primary }}
                        />
                        <span
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full ring-2 ring-white shadow-2xs"
                          style={{ backgroundColor: palette.secondary }}
                        />
                        <span
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded-full ring-2 ring-white shadow-2xs"
                          style={{ backgroundColor: palette.accent }}
                        />
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-xs font-bold leading-tight line-clamp-1 ${
                        isSelected ? 'text-[#2563EB]' : 'text-slate-800'
                      }`}
                    >
                      {palette.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Opção discreta de personalização manual das cores */}
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowManualColors((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50/70 transition"
              >
                <span className="inline-flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-[#2563EB]" />
                  Personalizar cores manualmente
                </span>
                <span className="text-[11px] text-slate-400">
                  {showManualColors ? 'Ocultar' : 'Ajustar tons'}
                </span>
              </button>

              {showManualColors && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-3 gap-3">
                  {[
                    { key: 'primary', label: 'Principal' },
                    { key: 'secondary', label: 'Secundária' },
                    { key: 'accent', label: 'Destaque' }
                  ].map((c) => (
                    <label
                      key={c.key}
                      className="p-2.5 rounded-xl bg-[#FDF8F4] border border-slate-200/80 flex items-center gap-2.5 cursor-pointer hover:border-slate-300 transition"
                    >
                      <input
                        type="color"
                        value={colors[c.key]}
                        onChange={(e) => {
                          setSelectedPaletteId('custom');
                          setColors((prev) => ({
                            ...prev,
                            [c.key]: e.target.value.toUpperCase()
                          }));
                        }}
                        className="sr-only"
                      />
                      <span
                        className="w-7 h-7 rounded-lg shadow-2xs border border-black/10 shrink-0"
                        style={{ backgroundColor: colors[c.key] }}
                      />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold text-slate-800 truncate">
                          {c.label}
                        </span>
                        <span className="block text-[10px] font-mono text-slate-500">
                          {colors[c.key]}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-center">
              <button
                type="button"
                onClick={() => setStep('template')}
                className="w-full py-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-base shadow-md shadow-blue-600/15 transition flex items-center justify-center gap-2"
              >
                <span>Continuar</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <p className="text-xs font-medium text-slate-500">
                As cores escolhidas aparecem nas duas prévias.
              </p>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TELA 02 — SEGMENTO                                                   */}
      {/* ==================================================================== */}
      {step === 'name' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6 step-animate">
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Passo 1 • Identificação
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                <span aria-hidden="true">✏️ </span>Qual é o nome da sua papelaria?
              </h1>
              <p className="text-sm sm:text-base text-slate-500">
                Esse será o nome que aparecerá no topo da sua vitrine digital.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Nome da loja
                </label>
                <input
                  type="text"
                  autoFocus
                  maxLength={70} value={storeName}
                  onChange={(e) => {
                    setStoreName(e.target.value);
                    setFormError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && storeName.trim()) {

                      setStep('diagnostic');
                    }
                  }}
                  placeholder="Ex.: Papelaria da Ju"
                  className="w-full px-4 py-4 rounded-2xl border border-slate-200 text-base font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                />
              </div>

              {storeName.trim() && (
                <div className="p-3.5 rounded-2xl bg-[#FDF8F4] border border-slate-200/70 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Prévia no cabeçalho:</span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {storeName.trim()}
                  </span>
                </div>
              )}
            </div>

            {formError && (
              <p className="text-xs font-bold text-rose-600">{formError}</p>
            )}

            <button
              type="button"
              onClick={() => {
                if (!storeName.trim()) {
                  setFormError('Digite o nome da sua papelaria para continuar.');
                  return;
                }

                setStep('diagnostic');
              }}
              className="w-full py-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-base shadow-md shadow-blue-600/15 transition flex items-center justify-center gap-2"
            >
              <span>Continuar</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TELA 04 — DIAGNÓSTICO COMERCIAL                                      */}
      {/* ==================================================================== */}
      {step === 'diagnostic' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6 step-animate">
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Passo 2 • Objetivos
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                O que você gostaria de melhorar na {storeName.trim() || 'sua loja'}?
              </h1>
              <p className="text-sm text-slate-500">
                Você pode selecionar uma ou mais opções.
              </p>
            </div>

            <div className="space-y-3">
              {DIAGNOSTIC_OPTIONS.map((opt) => {
                const checked = diagnostics.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDiagnostics((prev) =>
                        checked ? prev.filter((id) => id !== opt.id) : [...prev, opt.id]
                      );
                      setFormError('');
                    }}
                    className={`w-full p-4 rounded-2xl bg-white border text-left transition flex items-start gap-3.5 ${
                      checked
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-xs'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center border shrink-0 transition ${
                        checked
                          ? 'bg-[#2563EB] border-[#2563EB] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{opt.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.hint}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {formError && (
              <p className="text-xs font-bold text-rose-600">{formError}</p>
            )}

            <button
              type="button"
              onClick={() => {
                if (diagnostics.length === 0) {
                  setFormError('Selecione pelo menos uma melhoria desejada.');
                  return;
                }
                setStep('interstitial');
              }}
              className="w-full py-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-base shadow-md shadow-blue-600/15 transition flex items-center justify-center gap-2"
            >
              <span>Continuar</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TELA INTERMEDIÁRIA — PERSONALIZAÇÃO                                  */}
      {/* ==================================================================== */}
      {step === 'interstitial' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 w-full step-animate">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-7 sm:p-9 text-center space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
                <Sparkles className="w-7 h-7" />
              </div>

              <div className="space-y-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Estamos quase lá! 🎉
                </h1>
                <p className="text-base text-slate-600 leading-relaxed">
                  Já entendemos o que a{' '}
                  <strong className="text-slate-900">{storeName.trim()}</strong> precisa.
                  Agora vamos preparar uma vitrine com a identidade da sua marca.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FDF8F4] border border-slate-200/70 text-left space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Resumo configurado
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80">
                    Papelaria
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80">
                    {diagnostics.length}{' '}
                    {diagnostics.length === 1 ? 'objetivo' : 'objetivos'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('logo')}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#5B50EC] text-white font-extrabold text-base shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2"
              >
                <span>Personalizar minha vitrine</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* TELA 05 — ESCOLHA DO MODELO (MINIATURAS REAIS EM SMARTPHONES)        */}
      {/* ==================================================================== */}
      {step === 'template' && (
        <main className="flex-1 flex items-center">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6 step-animate">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Passo 5 • Visual da vitrine
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                <span aria-hidden="true">📚 </span>Qual modelo combina mais com sua loja?
              </h1>
              <p className="text-sm text-slate-500">
                Escolha o estilo que mais combina com sua papelaria. Nós cuidamos do restante.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {availableTemplates.map((tpl) => {
                const selected = template === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => setTemplate(tpl.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setTemplate(tpl.id);
                    }}
                    className={`rounded-3xl bg-white p-5 border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      selected
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-lg shadow-blue-900/5'
                        : 'border-slate-200/80 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                            selected
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tpl.badge}
                        </span>
                        <div
                          className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                            selected
                              ? 'bg-[#2563EB] border-[#2563EB] text-white'
                              : 'border-slate-300'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      {/* Miniatura real do template em smartphone */}
                      <div className="py-1">
                        <StorefrontTemplatePreview
                          templateId={tpl.id}
                          storeName={storeName.trim() || 'Papelaria da Ju'}
                          colors={colors}
                          
                        />
                      </div>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-slate-100">
                      <h2 className="text-base font-extrabold text-slate-900">
                        {tpl.name}
                      </h2>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="max-w-md mx-auto pt-2">
              <button
                type="button"
                onClick={() => {

                  location.assign(demoLink(template,storeName,colors));
                }}
                className="w-full py-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-base shadow-md shadow-blue-600/15 transition flex items-center justify-center gap-2"
              >
                <span>Gerar minha vitrine</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </main>
      )}
</div>);
}
createRoot(document.getElementById("quiz-root")).render(<App/>);
