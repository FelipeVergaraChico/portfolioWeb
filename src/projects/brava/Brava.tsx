import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope";
import "./brava.css";

const scenes = [
  {
    photo: "brava",
    alt: "Barbeiro finalizando o degradê junto à têmpora",
    label: "Barbearia • Porto Alegre, RS",
    title: ["Corte de", "respeito"],
    text: "Cabelo, barba e acabamento de precisão. Do clássico ao contemporâneo.",
  },
  {
    photo: "bravashop",
    alt: "Cadeiras de couro diante dos espelhos da Brava",
    label: "01 / A chegada",
    title: ["Puxe uma", "cadeira"],
    text: "Antes da máquina, a conversa. A gente quer saber como você usa o cabelo e quanto tempo tem pra arrumar de manhã.",
  },
  {
    photo: "bravadetalhe",
    alt: "Detalhe do corte com pente e tesoura",
    label: "02 / O corte",
    title: ["Fio por", "fio"],
    text: "A tesoura tira o peso. A máquina desenha a transição. No espelho, você acompanha cada ajuste.",
  },
  {
    photo: "bravaretrato",
    alt: "Retrato do cliente após o corte e o acabamento da barba",
    label: "03 / O resultado",
    title: ["Seu corte,", "seu jeito"],
    text: "Antes de sair, você aprende a repetir a finalização em casa. Amanhã, o corte continua seu.",
  },
];
const services = [
  {
    name: "Corte",
    duration: 40,
    price: 65,
    detail: "Tesoura ou máquina, lavagem e finalização.",
  },
  {
    name: "Barba",
    duration: 30,
    price: 45,
    detail: "Toalha quente, desenho e hidratação.",
  },
  {
    name: "Corte + barba",
    duration: 70,
    price: 100,
    detail: "O ritual completo, do degradê ao contorno da barba.",
  },
  {
    name: "Pezinho",
    duration: 15,
    price: 25,
    detail: "Manutenção da nuca, costeletas e contornos.",
  },
];
function Brand() {
  return (
    <a className="br-brand" href="#inicio" aria-label="Brava, início">
      <svg viewBox="0 0 52 40" aria-hidden="true" fill="currentColor">
        <path d="M16 1h9L10 39H1zm13 0h9L23 39h-9zm13 0h9L36 39h-9z" />
      </svg>
      <span>Brava</span>
      <sup>®</sup>
    </a>
  );
}

function Film() {
  const reel = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = reel.current!;
    const panels = el.querySelectorAll<HTMLElement>(".br-shot");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function paint() {
      frame = 0;
      const bounds = el.getBoundingClientRect();
      const distance = Math.max(
        1,
        bounds.height - el.firstElementChild!.clientHeight,
      );
      const t =
        Math.min(1, Math.max(0, -bounds.top / distance)) * (scenes.length - 1);
      const index = Math.round(t);
      setChapter(index);
      panels.forEach((panel, i) => {
        // A slanted leading edge follows the same angle as the stripes in the wordmark.
        const x = reduce.matches
          ? Number(i <= index)
          : Math.max(0, Math.min(1, (t - i + 0.76) / 0.52));
        panel.style.setProperty("--wipe", String(x));
        panel.style.setProperty(
          "--travel",
          String(
            reduce.matches
              ? 0
              : Math.sign(t - i) *
                  Math.min(1, Math.max(0, (Math.abs(t - i) - 0.22) / 0.65)),
          ),
        );
      });
    }
    function requestPaint() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(requestPaint);
    observer.observe(el);
    window.addEventListener("scroll", requestPaint, { passive: true });
    reduce.addEventListener("change", requestPaint);
    paint();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestPaint);
      reduce.removeEventListener("change", requestPaint);
    };
  }, []);
  function seek(i: number) {
    const el = reel.current!;
    const range = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        (range * i) / (scenes.length - 1),
    });
    setOpen(false);
  }
  return (
    <section
      className="br-film"
      id="inicio"
      ref={reel}
      aria-label="A experiência Brava"
    >
      <div className="br-screen">
        {scenes.map((scene, i) => (
          <div
            className="br-shot"
            key={scene.photo}
            aria-hidden={chapter !== i}
            inert={chapter !== i}
          >
            <img
              src={"/images/brava/" + scene.photo + ".webp"}
              alt={scene.alt}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
            <div className="br-copy">
              <p className="br-eyebrow">
                {i === 0 ? <MapPin size={16} /> : <i />}
                {scene.label}
              </p>
              {i === 0 ? (
                <h1>
                  <span>
                    <b>{scene.title[0]}</b>
                  </span>{" "}
                  <span>
                    <b>
                      {scene.title[1]}
                      <em>.</em>
                    </b>
                  </span>
                </h1>
              ) : (
                <h2>
                  {scene.title[0]}
                  <br />
                  {scene.title[1]}
                  <em>.</em>
                </h2>
              )}
              <p className="br-lede">{scene.text}</p>
              {i === 0 && (
                <a href="#contato" className="br-action">
                  Agendar horário <ArrowUpRight />
                </a>
              )}
              {i === scenes.length - 1 && (
                <a href="#servicos" className="br-action">
                  Ver serviços <ArrowDown />
                </a>
              )}
            </div>
          </div>
        ))}
        <header>
          <Brand />
          <nav className={open ? "is-open" : ""} onClick={() => setOpen(false)}>
            <a aria-current={!chapter ? "location" : undefined} href="#inicio">
              Início
            </a>
            <button
              aria-current={chapter ? "location" : undefined}
              onClick={() => seek(1)}
            >
              A Brava
            </button>
            <a href="#servicos">Serviços</a>
            <a href="#contato">Contato</a>
          </nav>
          <a href="#contato" className="br-whats">
            <WhatsAppIcon /> WhatsApp
          </a>
          <button
            className="br-menu"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </header>
        <div className="br-controls">
          {chapter === scenes.length - 1 ? (
            <a className="br-explore" href="#servicos">
              <ArrowDown />
              Serviços
            </a>
          ) : (
            <button className="br-explore" onClick={() => seek(chapter + 1)}>
              <ArrowDown />
              Role para explorar
            </button>
          )}
          <div className="br-count" aria-live="polite">
            <strong>0{chapter + 1}</strong>
            <span>
              <i
                style={{
                  transform: "scaleX(" + (chapter + 1) / scenes.length + ")",
                }}
              />
            </span>
            0{scenes.length}
          </div>
          <button
            className="br-circle"
            aria-label="Cena anterior"
            onClick={() => seek((chapter + scenes.length - 1) % scenes.length)}
          >
            <ArrowLeft />
          </button>
          <button
            className="br-circle"
            aria-label="Próxima cena"
            onClick={() => seek((chapter + 1) % scenes.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Brava() {
  const [choice, setChoice] = useState(0);
  const [period, setPeriod] = useState("Sem preferência");
  const service = services[choice];
  const message =
    "Olá, Brava! Quero agendar " +
    service.name.toLowerCase() +
    " (R$ " +
    service.price +
    "). Período: " +
    period +
    ". Quais horários estão disponíveis?";
  return (
    <main lang="pt-BR" className="brava">
      <Film />
      <section className="br-services" id="servicos">
        <div>
          <p className="br-eyebrow">
            <i />
            Serviços e valores
          </p>
          <h2>
            Na cadeira<em>.</em>
          </h2>
        </div>
        <div className="br-list">
          {services.map((item, i) => (
            <a
              href="#contato"
              key={item.name}
              onClick={() => setChoice(i)}
              aria-label={"Agendar " + item.name}
            >
              <small>0{i + 1}</small>
              <div>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
              </div>
              <span>{item.duration} min</span>
              <strong>R$ {item.price}</strong>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </section>
      <section id="contato" className="br-contact">
        <div>
          <p className="br-eyebrow">
            <MapPin size={16} />
            Cidade Baixa, Porto Alegre
          </p>
          <h2>
            É sua
            <br />
            vez<em>.</em>
          </h2>
          <p>
            Terça a sexta, das 10h às 20h
            <br />
            Sábado, das 9h às 18h
          </p>
        </div>
        <div className="br-request">
          <h3>Agende pelo WhatsApp</h3>
          <label>
            Serviço
            <select
              value={choice}
              onChange={(e) => setChoice(Number(e.target.value))}
            >
              {services.map((item, i) => (
                <option key={item.name} value={i}>
                  {item.name} · R$ {item.price}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Melhor período</legend>
            {["Manhã", "Tarde", "Sem preferência"].map((value) => (
              <button
                key={value}
                aria-pressed={value === period}
                onClick={() => setPeriod(value)}
              >
                {period === value && <Check size={15} />}
                {value}
              </button>
            ))}
          </fieldset>
          <a
            className="br-action"
            target="_blank"
            rel="noopener noreferrer"
            href={
              "https://wa.me/5551000000000?text=" + encodeURIComponent(message)
            }
          >
            <WhatsAppIcon />
            Abrir WhatsApp <ArrowUpRight />
          </a>
          <small>
            Demonstração com número fictício. Nenhum horário será reservado.
          </small>
        </div>
      </section>
      <footer>
        <Brand />
        <Link to="/">
          Voltar ao portfólio <ArrowUpRight size={16} />
        </Link>
        <a href="#inicio" className="br-circle" aria-label="Voltar ao topo">
          <ArrowUp />
        </a>
      </footer>
    </main>
  );
}
