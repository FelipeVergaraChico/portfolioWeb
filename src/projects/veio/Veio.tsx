import { useScrollModel } from "../useScrollModel";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./veio.css";

const rooms = [
  {
    id: "sala",
    title: "Living Nogueira",
    type: "Sala de estar",
    copy: "Livros à vista, cabos escondidos. A estante suspensa deixa o piso livre e a luz embutida destaca a cerâmica da família.",
  },
  {
    id: "cozinha",
    title: "Cozinha Jardim",
    type: "Cozinha",
    copy: "Para quem cozinha de frente para os amigos, a ilha vira mesa. Na parede, as portas de carvalho escondem a despensa e abrem espaço para o café.",
  },
  {
    id: "quarto",
    title: "Suíte Horizonte",
    type: "Quarto",
    copy: "A cabeceira se estende até o armário. Um nicho iluminado guarda as leituras da noite e deixa a mesa de apoio livre.",
  },
];
const img = (i: number) => "/images/veio/" + rooms[i].id + ".webp";
const chapters = [
  [
    "O traço.",
    "Antes de cortar a madeira, medimos a parede e o que precisa caber nela. Aqui, um aparador de 1,80 m deixa a passagem livre.",
  ],
  [
    "O encaixe.",
    "O veio da nogueira atravessa cada frente. As divisórias se alinham às portas e o nicho central fica aberto para os objetos de uso diário.",
  ],
  [
    "O gesto.",
    "Puxadores de bronze ao alcance da mão. As portas se abrem para os lados e revelam o espaço que o desenho reservou para você.",
  ],
];
function Logo() {
  return (
    <a className="v-logo" href="#inicio" aria-label="Veio, início">
      <svg
        viewBox="0 0 48 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        aria-hidden="true"
      >
        <path d="M2 2 23 39 45 2M11 2l12 21L36 2M20 2l3 5 4-5" />
      </svg>
      veio
    </a>
  );
}
function Whats() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M12 1.5a10.4 10.4 0 0 0-9 15.6L1.5 22.6l5.6-1.5A10.4 10.4 0 1 0 12 1.5Zm0 1.8a8.6 8.6 0 1 1-4.6 15.9l-3.3.9.9-3.3a8.6 8.6 0 0 1 7-13.5Z"
      />
      <path d="M8.4 6.9c-.6 0-1.7 1-1.7 2.5 0 2.1 2.8 5.8 6.4 7.1 2.2.8 4.4-.1 4.4-2.1 0-.4-2.6-1.7-2.9-1.6-.3 0-1 1.3-1.4 1.4-1.2-.2-3.3-2.1-3.6-3.1 0-.3 1.1-1.1 1-1.6l-1-2.4c-.1-.2-.7-.2-1.2-.2Z" />
    </svg>
  );
}
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
const cabinetStory = {
  thresholds: [0.23, 0.67],
  poses: [0, 0.53, 0.82],
  load: (canvas: HTMLCanvasElement) =>
    import("./cabinet").then((m) => m.createCabinet(canvas)),
};
function Process() {
  const { track, canvas, stage, fallback } = useScrollModel(cabinetStory);
  return (
    <section id="processo" className="v-track" ref={track}>
      <div className="v-stage">
        <div className="v-model">
          <canvas
            ref={canvas}
            aria-label="Aparador em nogueira com duas portas e nicho central"
            hidden={fallback}
          />
          {fallback && (
            <img
              src={"/images/veio/etapa" + stage + ".webp"}
              alt="Aparador de nogueira em montagem"
            />
          )}
        </div>
        <div className="v-story">
          <div className="v-label">Do desenho à peça</div>
          <div key={stage} className="v-chapter">
            <h2>{chapters[stage][0]}</h2>
            <p>{chapters[stage][1]}</p>
          </div>
        </div>
        <div className="v-timeline">
          {chapters.map(([label], i) => (
            <button
              key={label}
              aria-current={i === stage ? "step" : undefined}
              onClick={() => {
                const el = track.current!;
                window.scrollTo({
                  top:
                    window.scrollY +
                    el.getBoundingClientRect().top +
                    (el.offsetHeight - el.firstElementChild!.clientHeight) *
                      [0, 0.47, 0.82][i],
                });
              }}
            >
              0{i + 1} <span>{label}</span>
            </button>
          ))}
          <a href="#projetos">
            Projetos <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default function Veio() {
  const [current, setCurrent] = useState(0);
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState(0);
  const [environment, setEnvironment] = useState("Sala de estar");
  const [message, setMessage] = useState("");
  const hero = useRef<HTMLElement>(null);
  const text =
    "Olá, Veio! Gostaria de um orçamento de móveis sob medida. Ambiente: " +
    environment +
    ". " +
    message.trim();
  const whatsapp =
    "https://wa.me/5551000000000?text=" + encodeURIComponent(text);
  function next(delta: number) {
    setCurrent((n) => (n + delta + rooms.length) % rooms.length);
  }
  useEffect(() => {
    const el = hero.current!;
    let frame = 0;
    function paint() {
      frame = 0;
      const progress = clamp(-el.getBoundingClientRect().top / el.clientHeight);
      el.style.setProperty("--exit", String(progress));
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    window.addEventListener("scroll", queue, { passive: true });
    paint();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
    };
  }, []);
  return (
    <main className="veio" lang="pt-BR">
      <section id="inicio" className="v-hero" ref={hero}>
        <div className="v-cover">
          <div className="v-pictures">
            {rooms.map((room, i) => (
              <img
                key={room.id}
                className={current === i ? "active" : ""}
                src={img(i)}
                alt={current === i ? room.title : ""}
                fetchPriority={i === 0 ? "high" : "low"}
              />
            ))}
          </div>
          <header>
            <Logo />
            <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
              <a href="#inicio">Início</a>
              <a href="#processo">Processo</a>
              <a href="#projetos">Projetos</a>
              <a href="#contato">Contato</a>
            </nav>
            <a className="v-whats" href="#contato">
              <Whats />
              WhatsApp
            </a>
            <button
              className="v-menu"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </header>
          <div className="v-intro">
            <div className="v-label">Móveis sob medida</div>
            <h1>
              <span>
                <strong>Seu espaço,</strong>
              </span>{" "}
              <span>
                <em>sob medida.</em>
              </span>
            </h1>
            <a
              className="v-pill"
              href="#projetos"
              onClick={() => setSelected(current)}
            >
              Conheça os projetos <ArrowUpRight size={19} />
            </a>
          </div>
          <div className="v-bottom">
            <a href="#processo">
              <ArrowDown size={19} />
              Role para explorar
            </a>
            <div className="v-slides">
              <span aria-live="polite" key={current}>
                {rooms[current].title}
              </span>
              <div>
                0{current + 1}
                <i
                  style={{
                    backgroundSize:
                      ((current + 1) / rooms.length) * 100 + "% 100%",
                  }}
                />
                03
              </div>
              <button aria-label="Ambiente anterior" onClick={() => next(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Próximo ambiente" onClick={() => next(1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
          <div className="v-shutters" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <i key={n} />
            ))}
          </div>
        </div>
      </section>
      <Process />
      <section id="projetos" className="v-work">
        <div className="v-label">Portfólio</div>
        <h2>
          Dentro de <em>casa.</em>
        </h2>
        <div className="v-gallery">
          <div className="v-photos">
            {rooms.map((r, i) => (
              <img
                key={r.id}
                src={img(i)}
                alt={selected === i ? r.title : ""}
                className={selected === i ? "active" : ""}
              />
            ))}
          </div>
          <div>
            {rooms.map((r, i) => (
              <div key={r.id} className="v-project">
                <button
                  onClick={() => setSelected(i)}
                  aria-expanded={selected === i}
                >
                  <small>0{i + 1}</small>
                  {r.title}
                  <ArrowUpRight />
                </button>
                {selected === i && (
                  <div>
                    <p>{r.copy}</p>
                    <a href="#contato" onClick={() => setEnvironment(r.type)}>
                      Quero um projeto assim <ArrowDown size={16} />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="contato" className="v-contact">
        <div>
          <div className="v-label">Orçamento</div>
          <h2>
            Vamos <em>conversar?</em>
          </h2>
        </div>
        <div className="v-form">
          <label>
            Qual ambiente você quer transformar?
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
            >
              {[...rooms.map((r) => r.type), "Escritório", "Outro"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Conte um pouco sobre seu projeto
            <textarea
              maxLength={800}
              placeholder="Medidas, materiais ou uma ideia inicial..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <a
            className="v-pill"
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Whats />
            Falar no WhatsApp <ArrowUpRight size={19} />
          </a>
          <small>
            Demonstração com número fictício. Nenhum orçamento será recebido.
          </small>
        </div>
      </section>
      <footer>
        <Logo />
        <Link to="/">
          Voltar ao portfólio <ArrowUpRight size={16} />
        </Link>
        <a href="#inicio" aria-label="Voltar ao topo">
          <ArrowUp size={20} />
        </a>
      </footer>
    </main>
  );
}
