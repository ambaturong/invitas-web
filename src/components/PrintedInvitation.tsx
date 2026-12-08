// Contoh undangan sebagai benda cetak: satu desain dalam rasio 9:16 dan 1:1 di atas amplop.
export default function PrintedInvitation() {
  return (
    <div aria-hidden="true" className="relative h-full w-full">
      <div className="absolute left-1/2 bottom-2 h-3/5 w-11/12 max-w-md -translate-x-1/2 rotate-3 rounded-md bg-[#CDB994] shadow-md">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0 0 L50 56 L100 0" fill="none" stroke="#3D1546" strokeOpacity="0.18" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="absolute left-1/2 top-2 h-[88%] aspect-[9/16] -translate-x-[88%] -rotate-3 rounded-sm bg-[#3D1546] p-2 text-[#DFD1B8] shadow-xl">
        <div className="flex h-full flex-col items-center justify-center gap-3 border border-[#DFD1B8]/40 rounded-t-full px-2 text-center">
          <p className="text-[11px]">Pernikahan</p>
          <p className="font-serif text-xl sm:text-3xl leading-tight">Raka<br />&amp;<br />Nadira</p>
          <span className="h-px w-8 bg-[#D26230]" />
          <p className="text-[11px]">19.12.2026</p>
        </div>
      </div>
      <div className="absolute left-1/2 bottom-6 h-1/2 aspect-square translate-x-[2%] rotate-6 rounded-sm bg-[#FDFBF7] p-2 text-[#3D1546] shadow-xl">
        <div className="flex h-full flex-col items-center justify-center gap-2 border border-[#3D1546]/25 text-center">
          <p className="text-[11px]">Kepada Yth.</p>
          <p className="font-serif text-base sm:text-xl">Bapak Andi</p>
          <img src="/images/invitas-symbol-small.svg" alt="" className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
