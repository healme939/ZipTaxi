export default function Brand() {
  return (
    <a className="flex items-center gap-3 no-underline text-inherit group" href="#" aria-label="ZipTaxi — на главную">
      <span className="group-hover:scale-105 transition-transform duration-300">
        <strong className="block font-black text-xl bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink bg-clip-text text-transparent">
          Zip<span className="text-neon-pink">Taxi</span>
        </strong>
        <em className="block text-sm not-italic text-muted font-light">Zip — и Вы в пути!</em>
      </span>
    </a>
  );
}
