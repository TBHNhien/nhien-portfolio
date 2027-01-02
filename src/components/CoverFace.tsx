import { Lang, PROFILE } from '../data/portfolioData';

/** Gilt lettering stamped on the outside of a cover board. */
export function CoverFace({ side, lang }: { side: 'front' | 'back'; lang: Lang }) {
  const isFront = side === 'front';
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 rounded-[3px] border border-[#D9B46A]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-7 rounded-[2px] border border-[#D9B46A]/25"
      />
      {isFront ? (
        <>
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#D9B46A]/85">
            Portfolio
          </p>
          <div>
            <h2 className="font-serif text-[40px] font-semibold leading-[1.08] tracking-tight xl:text-[48px]">
              {PROFILE.fullName[lang]}
            </h2>
            <div aria-hidden="true" className="mx-auto my-5 h-px w-16 bg-[#D9B46A]/70" />
            <p className="mx-auto max-w-[26ch] text-[13px] italic leading-relaxed text-[#E9CF94]/85">
              {PROFILE.role[lang]}
            </p>
          </div>
          <p className="text-[11px] tracking-[0.2em] text-[#D9B46A]/75">Engineering Monograph · 2026</p>
        </>
      ) : (
        <>
          <span />
          <p className="font-serif text-[30px] font-semibold tracking-[0.08em] text-[#D9B46A]/80">HN</p>
          <p className="text-[11px] tracking-[0.2em] text-[#D9B46A]/65">{PROFILE.fullName[lang]}</p>
        </>
      )}
    </>
  );
}
