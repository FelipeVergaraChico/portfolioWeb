import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  Flame,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import { useScrollModel } from "../useScrollModel";
import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/lobster/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "./fornata.css";

const stages = [
  [
    "Massa",
    "Tudo começa à mão.",
    "Farinha, água, sal e 48 horas de fermentação.",
  ],
  [
    "Molho",
    "Uma volta de molho.",
    "Tomate pelado, uma pitada de sal e nada mais.",
  ],
  [
    "Queijo",
    "Fior di latte.",
    "Pedaços de muçarela fresca, distribuídos um a um.",
  ],
  [
    "Manjericão",
    "Verde e perfumado.",
    "Folhas frescas e um fio de azeite antes do fogo.",
  ],
  [
    "Forno",
    "Direto pro forno.",
    "O calor da lenha estufa a borda e derrete o queijo.",
  ],
  [
    "Pronta",
    "Saiu a Margherita!",
    "Borda dourada, centro macio. Agora é só dividir.",
  ],
];
const story = {
  thresholds: [0.07, 0.245, 0.42, 0.572, 0.942],
  poses: [0, 0.227, 0.418, 0.537, 0.79, 1],
  load: (canvas: HTMLCanvasElement) =>
    import("./pizza").then((m) => m.createPizza(canvas)),
};
const pizzas = [
  {
    id: "fornata",
    name: "Margherita",
    price: 62,
    ingredients:
      "Tomate italiano, fior di latte, manjericão e azeite extravirgem.",
  },
  {
    id: "salame",
    name: "Diavola",
    price: 72,
    ingredients:
      "Tomate italiano, fior di latte, salame picante e mel com pimenta.",
  },
  {
    id: "funghi",
    name: "Funghi",
    price: 76,
    ingredients: "Muçarela, cogumelos assados, alho dourado e tomilho fresco.",
  },
];
const price = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
function Logo() {
  return (
    <a className="fo-logo" href="#inicio">
      Fornata
    </a>
  );
}
function Stamp() {
  return (
    <div className="fo-stamp" aria-hidden="true">
      <svg viewBox="0 0 130 130">
        <defs>
          <path
            id="fo-ring"
            d="M65 65m-48 0a48 48 0 1 1 96 0a48 48 0 1 1 -96 0"
          />
        </defs>
        <text>
          <textPath href="#fo-ring" textLength="301">
            FORNO A LENHA ✳ PORTO ALEGRE ✳{" "}
          </textPath>
        </text>
      </svg>
      <Flame strokeWidth={1.4} />
    </div>
  );
}
function Recipe() {
  const { track, canvas, stage, fallback } = useScrollModel(story);
  function goTo(i: number) {
    const el = track.current!;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        (el.offsetHeight - el.firstElementChild!.clientHeight) * story.poses[i],
    });
  }
  return (
    <section
      className="fo-track"
      id="preparo"
      ref={track}
      aria-label="Da massa ao forno"
    >
      <div
        className={
          "fo-stage" +
          (stage === 4 ? " fo-hot" : "") +
          (fallback ? " fo-static" : "")
        }
      >
        <div className="fo-oven" aria-hidden="true" />
        <div className="fo-step" key={stage}>
          <span>0{stage + 1} / 06</span>
          <h2>{stages[stage][1]}</h2>
          <p>{stages[stage][2]}</p>
        </div>
        <canvas
          ref={canvas}
          hidden={fallback}
          aria-label="Pizza Margherita em 3D"
        />
        {fallback && (
          <img
            className="fo-fallback"
            src={"/images/fornata/passo" + stage + ".webp"}
            alt={stages[stage][0]}
          />
        )}
        <div className="fo-progress">
          {stages.map(([label], i) => (
            <button
              key={label}
              aria-current={stage === i ? "step" : undefined}
              aria-label={label}
              onClick={() => goTo(i)}
            >
              <small>0{i + 1}</small>
              <span>{label}</span>
            </button>
          ))}
          <a href="#cardapio" aria-label="Ir ao cardápio">
            <ArrowDown size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
export default function Fornata() {
  const [menu, setMenu] = useState(false);
  const [bag, setBag] = useState(() => pizzas.map(() => 0));
  const dialog = useRef<HTMLDialogElement>(null);
  const count = bag.reduce((n, v) => n + v, 0);
  const total = bag.reduce((n, v, i) => n + v * pizzas[i].price, 0);
  const message = [
    "Olá, Fornata! Gostaria de pedir:",
    ...pizzas.flatMap((p, i) => (bag[i] ? [bag[i] + " × " + p.name] : [])),
    "Total: " + price(total),
  ].join("\n");
  function change(i: number, delta: number) {
    setBag((old) =>
      old.map((qty, index) => (index === i ? Math.max(0, qty + delta) : qty)),
    );
  }
  function show() {
    setMenu(false);
    dialog.current?.showModal();
  }
  return (
    <main className="fornata" lang="pt-BR">
      <section className="fo-hero" id="inicio">
        <header>
          <Logo />
          <nav className={menu ? "fo-open" : ""} onClick={() => setMenu(false)}>
            <a href="#preparo">Da massa ao forno</a>
            <a href="#cardapio">Cardápio</a>
            <a href="#casa">A casa</a>
          </nav>
          <button className="fo-order" onClick={show}>
            <ShoppingBag size={18} />
            Seu pedido ({count})
          </button>
          <button
            className="fo-menu"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="fo-poster">
          <h1>Nascida no fogo</h1>
          <img
            src="/images/fornata/fornata.webp"
            alt="Margherita recém-assada na pá de madeira"
            fetchPriority="high"
          />
          <div className="fo-note">
            48h de
            <br /> fermentação
            <svg
              viewBox="0 0 130 70"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.6"
            >
              <path d="M4 6Q12 56 65 44C95 39 72 20 57 34S65 72 122 48M103 44L124 47 112 63" />
            </svg>
          </div>
          <Stamp />
          <a className="fo-explore" href="#preparo">
            <ArrowDown />
            Veja o preparo
          </a>
          <a href="#cardapio" className="fo-link">
            Ver cardápio <ArrowUpRight size={19} />
          </a>
        </div>
      </section>
      <Recipe />
      <section id="cardapio" className="fo-list">
        <p className="fo-hand">Redondas da casa</p>
        <h2>Cardápio</h2>
        <div className="fo-grid">
          {pizzas.map((pizza, i) => (
            <article key={pizza.id}>
              <div className="fo-photo">
                <img
                  src={"/images/fornata/" + pizza.id + ".webp"}
                  loading="lazy"
                  alt={pizza.name}
                />
              </div>
              <h3>{pizza.name}</h3>
              <p>{pizza.ingredients}</p>
              <button
                aria-label={"Adicionar " + pizza.name}
                onClick={() => {
                  change(i, 1);
                  show();
                }}
              >
                {price(pizza.price)}
                <Plus />
              </button>
            </article>
          ))}
        </div>
        <button className="fo-order" onClick={show}>
          <ShoppingBag size={18} />
          Ver pedido ({count})
        </button>
      </section>
      <section id="casa" className="fo-house">
        <div>
          <span className="fo-hand">Porto Alegre, RS</span>
          <h2>A casa</h2>
        </div>
        <div>
          <p>
            Na Fornata, a massa descansa por dois dias. Quando chega o pedido,
            abrimos cada disco à mão e assamos a pizza no forno a lenha.
          </p>
          <strong>Terça a domingo, das 18h às 23h</strong>
        </div>
      </section>
      <footer>
        <Logo />
        <Link to="/">
          Voltar ao portfólio <ArrowUpRight size={18} />
        </Link>
      </footer>
      <dialog ref={dialog} aria-label="Seu pedido">
        <button
          className="fo-close"
          aria-label="Fechar pedido"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>Seu pedido</h2>
        {count === 0 ? (
          <p>Seu pedido está vazio.</p>
        ) : (
          <>
            {pizzas.map(
              (p, i) =>
                bag[i] > 0 && (
                  <div key={p.id} className="fo-row">
                    <div>
                      {p.name}
                      <strong>{price(bag[i] * p.price)}</strong>
                    </div>
                    <button
                      aria-label={"Remover uma " + p.name}
                      onClick={() => change(i, -1)}
                    >
                      <Minus size={18} />
                    </button>
                    {bag[i]}
                    <button
                      aria-label={"Adicionar mais uma " + p.name}
                      onClick={() => change(i, 1)}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                ),
            )}
            <h3>Total {price(total)}</h3>
            <a
              className="fo-order"
              href={
                "https://wa.me/5551000000000?text=" +
                encodeURIComponent(message)
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Continuar no WhatsApp
            </a>
            <small>
              Pizzaria demonstrativa. O número é fictício e não recebe pedidos.
            </small>
          </>
        )}
        <a href="#cardapio" onClick={() => dialog.current?.close()}>
          Voltar ao cardápio
        </a>
      </dialog>
    </main>
  );
}
