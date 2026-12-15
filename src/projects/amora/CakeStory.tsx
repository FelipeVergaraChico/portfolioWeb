import { ArrowDown } from "lucide-react";
import { useScrollModel } from "../useScrollModel";
const story = {
  thresholds: [0.07, 0.29, 0.75],
  poses: [0, 0.245, 0.68, 1],
  load: (canvas: HTMLCanvasElement) =>
    import("./cake").then((m) => m.createCake(canvas)),
};
const steps = [
  [
    "Massa",
    "Pão de",
    "ló.",
    "Começamos com baunilha e ovos batidos até a massa ficar leve. O primeiro disco vai ao prato.",
  ],
  [
    "Recheio",
    "Creme e",
    "geleia.",
    "Sobre o mascarpone, espalhamos a geleia de framboesa. A acidez da fruta equilibra a doçura do creme.",
  ],
  [
    "Camadas",
    "Mais uma",
    "camada.",
    "Alternamos massa, creme e fruta até o terceiro disco. Assim, cada garfada leva um pouco de tudo.",
  ],
  [
    "Finalização",
    "O toque",
    "final.",
    "Fazemos as rosetas de creme uma a uma. No centro, framboesas frescas para completar o bolo da casa.",
  ],
];
export default function CakeStory() {
  const { track, canvas, stage, fallback } = useScrollModel(story);
  const [, title, accent, description] = steps[stage];
  function seek(index: number) {
    const el = track.current!;
    const distance = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        distance * story.poses[index],
    });
  }
  return (
    <section
      ref={track}
      id="camadas"
      className="am-track"
      aria-label="Montagem do bolo de framboesa"
    >
      <div className="am-stage">
        <div className="am-notes">
          <div className="am-kicker">Bolo de framboesa</div>
          <div key={stage} className="am-step">
            <h2>
              {title} <em>{accent}</em>
            </h2>
            <p>{description}</p>
          </div>
        </div>
        <div className="am-cake">
          <canvas
            ref={canvas}
            hidden={fallback}
            aria-label="Bolo de framboesa em 3D, camada por camada"
          />
          {fallback && (
            <img
              src={"/images/amora/etapa" + stage + ".webp"}
              alt={steps[stage][0]}
            />
          )}
        </div>
        <div className="am-steps">
          {steps.map(([name], i) => (
            <button
              key={name}
              aria-label={name}
              aria-current={stage === i ? "step" : undefined}
              onClick={() => seek(i)}
            >
              0{i + 1}
              <span>{name}</span>
            </button>
          ))}
          <a href="#cardapio">
            Cardápio <ArrowDown size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
