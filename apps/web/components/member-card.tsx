/** Presentational membership card for Kizuna Circle (hero preview, no data). */
export function MemberCard({ className }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[0.3rem] border border-hinoki/35 bg-[#141310] text-[#ece7dd] ${className ?? ''}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 6% 0%, rgba(58, 76, 125, 0.26), transparent 58%), radial-gradient(80% 70% at 100% 100%, rgba(200, 56, 54, 0.12), transparent 62%)'
        }}
        aria-hidden="true"
      />
      <div className="relative flex min-h-[300px] flex-col p-6 sm:p-7">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#ece7dd]/10 pb-4">
          <p className="font-serif text-[0.8rem] tracking-[0.26em]">KIZUNA</p>
          <p className="text-[0.48rem] tracking-[0.32em] text-[#c9a27a] uppercase">Circle · 会員証</p>
        </div>

        <div className="mt-6">
          <p className="text-[0.48rem] tracking-[0.34em] text-[#ece7dd]/40 uppercase">Member</p>
          <p className="mt-2 font-serif text-[1.4rem] leading-tight">Nama Anda</p>
          <p className="mt-1.5 text-[0.62rem] tracking-[0.22em] text-[#ece7dd]/45">KZ-000000</p>
        </div>

        <div className="mt-8 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.48rem] tracking-[0.3em] text-[#ece7dd]/40 uppercase">Tier</p>
              <p className="mt-1.5 font-serif text-[0.82rem] text-[#c9a27a]">Tomodachi 友達</p>
            </div>
            <div className="text-right">
              <p className="font-roman text-[1.75rem] leading-none">680</p>
              <p className="mt-1 text-[0.44rem] tracking-[0.28em] text-[#ece7dd]/40 uppercase">Poin</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => (
                <span
                  key={index}
                  className={`size-[12px] rounded-full border ${
                    index < 5 ? 'border-[#c9a27a] bg-[#c9a27a]/70' : 'border-[#ece7dd]/20'
                  }`}
                />
              ))}
            </div>
            <p className="text-[0.44rem] tracking-[0.26em] text-[#ece7dd]/35 uppercase">5 / 9</p>
          </div>
        </div>
      </div>
    </div>
  );
}
