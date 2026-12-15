import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Menu,
  Pause,
  Play,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import "@fontsource-variable/dm-sans/standard.css";
import "@fontsource-variable/dm-sans/standard-italic.css";
import "./pulso.css";

const chapters = [
  {
    id: "preparo",
    label: "Aquecimento",
    title: "O primeiro",
    accent: "passo.",
    alt: "Atleta amarrando o tênis na pista azul",
    text: "Amarre o tênis e comece na pista. No primeiro encontro, você e o professor definem uma meta que cabe na sua semana.",
  },
  {
    id: "forca",
    label: "Musculação",
    title: "Encontre sua",
    accent: "força.",
    alt: "Atleta treinando com um kettlebell",
    text: "Dos pesos livres aos aparelhos, você aprende cada movimento com um professor por perto. A carga acompanha a sua evolução.",
  },
  {
    id: "respiro",
    label: "Mobilidade",
    title: "Tempo de",
    accent: "respirar.",
    alt: "Atleta descansando depois do treino",
    text: "Depois da última série, desacelere na aula de mobilidade. Alongamento, respiração e uma pausa antes de voltar à rua.",
  },
];
const offers = [
  {
    name: "Aula experimental",
    price: 0,
    detail: "Conheça a estrutura e faça seu primeiro treino com um professor.",
  },
  {
    name: "Essencial",
    price: 119,
    detail: "Musculação, pista de corrida e orientação na sala de treino.",
  },
  {
    name: "Completo",
    price: 159,
    detail:
      "Tudo do Essencial, mais aulas coletivas de bike, funcional e mobilidade.",
  },
];
function Logo() {
  return (
    <a className="pu-logo" href="#inicio" aria-label="Pulso, início">
      <svg
        viewBox="0 0 54 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 24l4-9M13 31l10-23M23 38l15-34M37 33l10-23M47 26l4-9" />
      </svg>
      pulso
    </a>
  );
}
function AudioButton() {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  async function toggle() {
    const audio = player.current!;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.volume = 0.45;
    try {
      setError(false);
      await audio.play();
    } catch {
      setError(true);
    }
  }
  return (
    <div className="pu-sound">
      <audio
        ref={player}
        loop
        preload="none"
        src="/pulso.mp3"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pausar trilha" : "Tocar trilha"}
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        <span className="pu-wave" aria-hidden="true">
          {[8, 15, 11, 23, 29, 16, 9, 13, 24, 16, 8, 18, 25, 14, 20, 10, 6].map(
            (h, i) => (
              <i
                key={i}
                style={{ height: h, animationDelay: -i * 0.115 + "s" }}
              />
            ),
          )}
        </span>
        <span>{error ? "Tentar de novo" : "120 BPM"}</span>
      </button>
    </div>
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function Workout() {
  const track = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const el = track.current!;
    const pictures = el.querySelectorAll<HTMLElement>("figure");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const height = el.firstElementChild!.clientHeight;
      const progress = clamp(-rect.top / Math.max(1, rect.height - height));
      const position = progress * (chapters.length - 1);
      const active = Math.round(position);
      setCurrent(active);
      el.style.setProperty(
        "--training",
        String(motion.matches ? active / 2 : progress),
      );
      el.style.setProperty(
        "--arrival",
        String(motion.matches ? 1 : clamp(1 - rect.top / height)),
      );
      pictures.forEach((picture, i) => {
        const delta = motion.matches
          ? i - active
          : Math.sign(i - position) *
            clamp((Math.abs(i - position) - 0.16) / 0.68);
        picture.style.setProperty("--offset", String(delta));
        picture.style.setProperty("--distance", String(Math.abs(delta)));
        picture.style.zIndex = String(10 - Math.round(9 * Math.abs(delta)));
      });
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(queue);
    resize.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", queue);
    update();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", queue);
      window.removeEventListener("scroll", queue);
    };
  }, []);
  function seek(i: number) {
    const el = track.current!;
    const distance = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        (distance * i) / (chapters.length - 1),
    });
  }
  const chapter = chapters[current];
  return (
    <section
      ref={track}
      id="treino"
      className="pu-track"
      aria-label="Um treino na Pulso"
    >
      <div className="pu-stage">
        <svg
          className="pu-trace"
          viewBox="0 0 1600 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            id="pulso-line"
            pathLength="1"
            d="M-50 590H450 Q490 590 505 550L572 380 Q585 345 602 400 L636 524 Q645 555 660 510 L780 106 Q800 45 813 105 L924 710 Q939 780 960 705 L1050 330 Q1064 283 1081 330 L1160 540 Q1178 590 1216 590 H1650"
          />
          <use href="#pulso-line" pathLength="1" />
        </svg>
        <div className="pu-notes">
          <div className="pu-tag">
            Seu treino <span>/</span> 0{current + 1} — 03
          </div>
          <div className="pu-caption" key={chapter.id}>
            <h2>
              {chapter.title} <em>{chapter.accent}</em>
            </h2>
            <p>{chapter.text}</p>
          </div>
        </div>
        <div className="pu-orbit">
          {chapters.map((item, i) => (
            <figure key={item.id} aria-hidden={current !== i}>
              <img src={"/images/pulso/" + item.id + ".webp"} alt={item.alt} />
            </figure>
          ))}
        </div>
        <div className="pu-chapters">
          {chapters.map((item, i) => (
            <button
              key={item.id}
              aria-label={item.label}
              aria-current={current === i ? "step" : undefined}
              onClick={() => seek(i)}
            >
              <span>0{i + 1}</span>
              <b>{item.label}</b>
            </button>
          ))}
          <a href="#planos">
            Ver planos <ArrowDown size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
export default function Pulso() {
  const [menu, setMenu] = useState(false);
  const [plan, setPlan] = useState(0);
  const [period, setPeriod] = useState("Manhã");
  const message =
    "Olá, Pulso! " +
    (plan === 0
      ? "Quero marcar uma aula experimental gratuita."
      : "Tenho interesse no plano " + offers[plan].name + ".") +
    " Minha preferência é treinar no período da " +
    period.toLowerCase() +
    ". Quais horários estão disponíveis?";
  return (
    <main className="pulso" lang="pt-BR">
      <section id="inicio" className="pu-hero">
        <div className="pu-visual">
          <img
            src="/images/pulso/pulso.webp"
            alt="Atleta correndo com rastros de movimento em azul"
            fetchPriority="high"
          />
        </div>
        <header>
          <Logo />
          <nav className={menu ? "pu-open" : ""} onClick={() => setMenu(false)}>
            <a href="#inicio">Início</a>
            <a href="#treino">O treino</a>
            <a href="#planos">Planos</a>
            <a href="#contato">Contato</a>
          </nav>
          <a
            className="pu-join"
            href="#contato"
            onClick={() => {
              setMenu(false);
              setPlan(0);
            }}
          >
            Agendar aula <ArrowUpRight size={18} />
          </a>
          <button
            className="pu-menu"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="pu-copy">
          <div className="pu-tag">
            <i /> Academia em Porto Alegre
          </div>
          <h1>
            <span>
              <b>Treine no</b>
            </span>{" "}
            <span>
              <b>
                seu <em>ritmo.</em>
              </b>
            </span>
          </h1>
          <p>
            Musculação, cardio e aulas coletivas com orientação desde o primeiro
            treino.
          </p>
          <div className="pu-actions">
            <a className="pu-cta" href="#contato" onClick={() => setPlan(0)}>
              Experimentar grátis <ArrowUpRight />
            </a>
            <a href="#planos">
              Ver planos <ArrowRight size={18} />
            </a>
          </div>
        </div>
        <div className="pu-base">
          <a href="#treino">
            <ArrowDown size={19} />
            Explore a Pulso
          </a>
          <AudioButton />
        </div>
      </section>
      <Workout />
      <section id="planos" className="pu-plans">
        <div className="pu-tag">
          <i /> Planos
        </div>
        <h2>
          Escolha seu <em>ritmo.</em>
        </h2>
        {offers.map((offer, i) => (
          <a
            className="pu-option"
            href="#contato"
            key={offer.name}
            onClick={() => setPlan(i)}
          >
            <h3>{offer.name}</h3>
            <p>{offer.detail}</p>
            <strong>
              {offer.price ? (
                <>
                  R$ {offer.price}
                  <small>/mês</small>
                </>
              ) : (
                "Grátis"
              )}
            </strong>
            <ArrowUpRight />
          </a>
        ))}
      </section>
      <section className="pu-contact" id="contato">
        <div>
          <div className="pu-tag">Porto Alegre • RS</div>
          <h2>
            Vamos <em>treinar?</em>
          </h2>
          <p>
            Segunda a sexta, das 6h às 22h
            <br />
            Sábados, das 8h às 16h
          </p>
        </div>
        <div className="pu-book">
          <label>
            O que você procura?
            <select
              value={plan}
              onChange={(e) => setPlan(Number(e.target.value))}
            >
              {offers.map((offer, i) => (
                <option key={offer.name} value={i}>
                  {offer.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Quando prefere treinar?</legend>
            {["Manhã", "Tarde", "Noite"].map((p) => (
              <button
                key={p}
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
              >
                {p === period && <Check size={16} />}
                {p}
              </button>
            ))}
          </fieldset>
          <a
            className="pu-cta"
            href={
              "https://wa.me/5551000000000?text=" + encodeURIComponent(message)
            }
            rel="noopener noreferrer"
            target="_blank"
          >
            <WhatsAppIcon />
            Continuar no WhatsApp <ArrowUpRight />
          </a>
          <small>
            Academia fictícia. O número é de demonstração e não recebe
            agendamentos.
          </small>
        </div>
      </section>
      <footer>
        <Logo />
        <Link to="/">
          Voltar ao portfólio <ArrowUpRight size={16} />
        </Link>
        <a aria-label="Voltar ao topo" href="#inicio">
          <ArrowUp />
        </a>
      </footer>
    </main>
  );
}
