import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Menu,
  Cherry,
  ArrowDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import CakeStory from "./CakeStory";
import "./amora.css";

const sweets = [
  {
    id: "framboesa",
    name: "Bolo de framboesa",
    description:
      "Pão de ló de baunilha, creme de mascarpone e geleia de framboesa da casa.",
    price: 28,
    color: "#ffdf9d",
  },
  {
    id: "cacau",
    name: "Torta de chocolate",
    description:
      "Massa de cacau, ganache de chocolate 70% e uma pitada de flor de sal.",
    price: 26,
    color: "#ffcfca",
  },
  {
    id: "limao",
    name: "Tartelete de limão",
    description:
      "Massa amanteigada, creme de limão-siciliano e merengue tostado.",
    price: 22,
    color: "#dce5b4",
  },
];
const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const photo = (id: string) => "/images/amora/" + id + ".webp";
function Logo() {
  return (
    <a className="am-logo" href="#inicio">
      amora
    </a>
  );
}
function Seal() {
  return (
    <div className="am-seal" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path
            id="am-ring"
            d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
          />
        </defs>
        <text>
          <textPath href="#am-ring" textLength="282">
            FEITO À MÃO ✳ PORTO ALEGRE ✳{" "}
          </textPath>
        </text>
      </svg>
      <Cherry strokeWidth={1.25} />
    </div>
  );
}
export default function Amora() {
  const [slide, setSlide] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  function advance(step: number) {
    setPrevious(slide);
    setSlide((slide + step + sweets.length) % sweets.length);
  }
  const [menu, setMenu] = useState(false);
  const [bag, setBag] = useState(() => sweets.map(() => 0));
  const [feedback, setFeedback] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLElement>(null);
  const active = sweets[slide];
  const count = bag.reduce((a, b) => a + b, 0);
  const total = bag.reduce((sum, n, i) => sum + n * sweets[i].price, 0);
  const summary =
    bag
      .map((n, i) => (n ? n + " × " + sweets[i].name : ""))
      .filter(Boolean)
      .join("\n") +
    "\nTotal: " +
    money(total);
  function change(i: number, delta: number) {
    setFeedback("");
    setBag((prev) =>
      prev.map((n, j) => (i === j ? Math.max(0, n + delta) : n)),
    );
  }
  function openBag() {
    setMenu(false);
    setFeedback("");
    dialog.current?.showModal();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setFeedback("Pedido copiado!");
    } catch {
      setFeedback("Selecione e copie o resumo abaixo.");
    }
  }
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      }),
    );
    root.current
      ?.querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <main ref={root} className="amora" lang="pt-BR">
      <section
        className="am-hero"
        id="inicio"
        style={{ backgroundColor: active.color }}
      >
        {previous !== null && (
          <div className="am-scene am-previous" key={"old-" + slide}>
            <img src={photo(sweets[previous].id)} alt="" />
          </div>
        )}
        <div className="am-scene" key={active.id}>
          <img src={photo(active.id)} alt={active.name} />
        </div>
        <header>
          <Logo />
          <nav
            className={menu ? "expanded" : ""}
            onClick={() => setMenu(false)}
          >
            <a href="#camadas">O bolo</a>
            <a href="#cardapio">Cardápio</a>
            <a href="#atelie">O ateliê</a>
            <a href="#encomendas">Encomendas</a>
          </nav>
          <button className="am-bag" onClick={openBag}>
            <ShoppingBag size={18} />
            Sacola ({count})
          </button>
          <button
            className="am-menu"
            aria-expanded={menu}
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="am-copy">
          <div className="am-kicker">Confeitaria artesanal</div>
          <h1>
            <span>
              <b>A vida pede</b>
            </span>{" "}
            <span>
              <b>
                <em>um doce.</em>
              </b>
            </span>
          </h1>
          <p>
            Bolos, tortas e doces feitos à mão em Porto Alegre, com frutas da
            estação e tempo de sobra para cada detalhe.
          </p>
          <a className="am-cta" href="#cardapio">
            Ver cardápio <ArrowDown size={19} />
          </a>
        </div>
        <Seal />
        <div className="am-controls">
          <button aria-label="Doce anterior" onClick={() => advance(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Próximo doce" onClick={() => advance(1)}>
            <ArrowRight />
          </button>
          <span>0{slide + 1}</span>
          <div>
            <i style={{ transform: "translateX(" + slide * 100 + "%)" }} />
          </div>
          {String(sweets.length).padStart(2, "0")}
        </div>
        <a className="am-caption" href={"#" + active.id} aria-live="polite">
          <em key={slide}>{active.name}</em>
          <ArrowUpRight size={18} />
        </a>
      </section>
      <CakeStory />
      <section id="cardapio" className="am-section">
        <div className="am-kicker">Seleção da casa</div>
        <h2>
          O <em>cardápio</em>
        </h2>
        <div className="am-products">
          {sweets.map((item, i) => (
            <article key={item.id} id={item.id} data-reveal>
              <div>
                <img src={photo(item.id)} loading="lazy" alt={item.name} />
              </div>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <button
                onClick={() => {
                  change(i, 1);
                  openBag();
                }}
                aria-label={"Adicionar " + item.name}
              >
                <span>{money(item.price)} / un.</span>
                <Plus />
              </button>
            </article>
          ))}
        </div>
        <button className="am-cta" onClick={openBag}>
          Ver sacola ({count}) <ShoppingBag size={18} />
        </button>
      </section>
      <section id="atelie" className="am-section" data-reveal>
        <Cherry size={58} strokeWidth={1.2} />
        <div className="am-kicker">O ateliê</div>
        <h2>
          Da fruta fresca à <em>última migalha.</em>
        </h2>
        <p>
          Em Porto Alegre, a nossa manhã começa com a escolha das frutas.
          Enquanto a geleia apura no fogo baixo, as massas saem do forno.
          Montamos cada doce em pequenos lotes, no dia da retirada.
        </p>
      </section>
      <section id="encomendas" className="am-section">
        <h2>
          Faça sua <em>encomenda</em>
        </h2>
        <p>
          Escolha seus doces no cardápio e copie o resumo da sacola. Esta é uma
          vitrine demonstrativa, sem envio de pedidos ou cobrança.
        </p>
        <button className="am-cta" onClick={openBag}>
          Minha sacola <ArrowUpRight />
        </button>
      </section>
      <footer>
        <Logo />
        <Link to="/">
          Voltar ao portfólio <ArrowUpRight size={16} />
        </Link>
      </footer>
      <dialog ref={dialog} aria-label="Minha sacola">
        <button
          className="am-close"
          aria-label="Fechar sacola"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>
          Minha <em>sacola</em>
        </h2>
        {count === 0 ? (
          <p>Sua sacola está vazia.</p>
        ) : (
          <>
            {sweets.map(
              (item, i) =>
                bag[i] > 0 && (
                  <div className="am-row" key={item.id}>
                    <img src={photo(item.id)} alt="" />
                    <div>
                      {item.name}
                      <strong>{money(item.price * bag[i])}</strong>
                    </div>
                    <button
                      aria-label={"Remover uma unidade de " + item.name}
                      onClick={() => change(i, -1)}
                    >
                      <Minus size={16} />
                    </button>
                    {bag[i]}
                    <button
                      aria-label={"Adicionar uma unidade de " + item.name}
                      onClick={() => change(i, 1)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ),
            )}
            <h3>Total {money(total)}</h3>
            <p>Loja demonstrativa. Copiar o resumo não envia a encomenda.</p>
            <button className="am-cta" onClick={copy}>
              Copiar pedido
            </button>
            <p role="status">{feedback}</p>
            {feedback.startsWith("Selecione") && (
              <textarea aria-label="Resumo" readOnly value={summary} />
            )}
          </>
        )}
        <a href="#cardapio" onClick={() => dialog.current?.close()}>
          Voltar ao cardápio
        </a>
      </dialog>
    </main>
  );
}
