import { tg } from '../lib/tg';
import alice from '../assets/img/alice.webp';
import aliceSm from '../assets/img/alice-sm.webp';
import rabbit from '../assets/img/rabbit.webp';
import rabbitSm from '../assets/img/rabbit-sm.webp';
import potter from '../assets/img/potter.webp';
import potterSm from '../assets/img/potter-sm.webp';
import narnia from '../assets/img/narnia.webp';
import narniaSm from '../assets/img/narnia-sm.webp';
import andersen from '../assets/img/andersen.webp';
import andersenSm from '../assets/img/andersen-sm.webp';
import russian from '../assets/img/russian.webp';
import russianSm from '../assets/img/russian-sm.webp';
import nutcracker from '../assets/img/nutcracker.webp';
import nutcrackerSm from '../assets/img/nutcracker-sm.webp';
import frog from '../assets/img/frog.webp';
import frogSm from '../assets/img/frog-sm.webp';

export type Art = { src: string; sm: string; alt: string };

export const art = tg({
  alice: { src: alice, sm: aliceSm, alt: 'Алиса, лёжа на животе, читает открытую книгу: из страниц вырастает сказочный лес с Белым кроликом.' },
  rabbit: { src: rabbit, sm: rabbitSm, alt: 'Белый кролик в жилете читает книгу, сидя на стопке старых томов рядом с карманными часами.' },
  potter: { src: potter, sm: potterSm, alt: 'Стопка из семи книг о Гарри Поттере, за ней на холме виден замок.' },
  narnia: { src: narnia, sm: narniaSm, alt: 'Стопка из семи книг о Нарнии. Над ней дети идут по заснеженному лесу к фонарю, рядом отдыхает лев.' },
  andersen: { src: andersen, sm: andersenSm, alt: 'Дюймовочка сидит на листе кувшинки рядом с ласточкой, на воде плывёт лебедь, вдали виден город.' },
  russian: { src: russian, sm: russianSm, alt: 'Лиса смотрит на Колобка на лесной тропе, рядом царевна-лягушка в короне, за ней избушка и жар-птица.' },
  nutcracker: { src: nutcracker, sm: nutcrackerSm, alt: 'Девочка с подарком и Щелкунчик стоят в зимнем лесу, вдали светится сказочный замок.' },
  frog: { src: frog, sm: frogSm, alt: 'Царевна-лягушка в золотой короне держит стрелу, сидя на листе кувшинки в форме сердца.' },
}) as Record<string, Art>;

export type Collection = {
  id: string;
  title: string;
  /** description, one sentence per line, no full stop at the end */
  lines: string[];
  art: keyof typeof art;
  paper: string;
  /** palette used for placeholder covers */
  covers: { bg: string; ink: string; gold: string }[];
  dark?: boolean;
  /** when set, the collection is the union of these collection ids */
  includes?: string[];
};

const light = { ink: '#FFFFFF', gold: '#EBD9A6' };

const raw: Collection[] = [
  {
    id: 'english',
    title: 'Английская детская литература',
    lines: ['Алиса, Гарри Поттер, Нарния, Властелин колец', 'и другие книги, с которых начинаются сказочные миры'],
    art: 'alice',
    paper: '#F3E2C4',
    includes: ['alice', 'potter', 'narnia', 'tolkien', 'english-other'],
    covers: [{ bg: '#6F86A3', ...light }, { bg: '#7A2433', ink: '#F3DFA8', gold: '#E6C26A' }, { bg: '#2F5A3E', ink: '#F3DFA8', gold: '#E6C26A' }],
  },
  {
    id: 'alice',
    title: 'Алиса в Стране чудес',
    lines: ['Кролик с часами, чаепитие без конца и страна, где всё наоборот', 'Две книги Льюиса Кэрролла'],
    art: 'alice',
    paper: '#F3E2C4',
    covers: [{ bg: '#6F86A3', ...light }, { bg: '#7C8A63', ...light }],
  },
  {
    id: 'potter',
    title: 'Гарри Поттер',
    lines: ['Семь книг о школе волшебства, дружбе и выборе', 'Вся серия на одной полке'],
    art: 'potter',
    paper: '#F3E2C4',
    covers: [
      { bg: '#7A2433', ink: '#F3DFA8', gold: '#E6C26A' },
      { bg: '#2F5A3E', ink: '#F3DFA8', gold: '#E6C26A' },
      { bg: '#2E3A6B', ink: '#F3DFA8', gold: '#E6C26A' },
      { bg: '#A9731F', ink: '#FFF2CF', gold: '#FFE08F' },
      { bg: '#2F5A3E', ink: '#F3DFA8', gold: '#E6C26A' },
      { bg: '#5A2E6B', ink: '#F3DFA8', gold: '#E6C26A' },
      { bg: '#2B3A5E', ink: '#F3DFA8', gold: '#E6C26A' },
    ],
  },
  {
    id: 'narnia',
    title: 'Хроники Нарнии',
    lines: ['Семь повестей о волшебной стране', 'В неё ведёт дверь старого платяного шкафа'],
    art: 'narnia',
    paper: '#F3E2C4',
    covers: [{ bg: '#3B5677', ...light }, { bg: '#44603F', ...light }, { bg: '#7C858B', ...light }],
  },
  {
    id: 'tolkien',
    title: 'Властелин колец',
    lines: ['Путь через Средиземье к Роковой горе', 'Книги Толкина о кольце и о тех, кто решился его нести'],
    art: 'frog', // not used: the ring has its own component
    paper: '#0D0D0B',
    dark: true,
    covers: [{ bg: '#1B1713', ink: '#F0C468', gold: '#F0C468' }, { bg: '#26201A', ink: '#F0C468', gold: '#F0C468' }],
  },
  {
    id: 'english-other',
    title: 'Другие английские книги',
    lines: ['Винни-Пух, Питер Пэн, Мэри Поппинс и другие герои'],
    art: 'rabbit',
    paper: '#F3E2C4',
    covers: [{ bg: '#B2652A', ...light }, { bg: '#5C7391', ...light }, { bg: '#6E7F5B', ...light }, { bg: '#8A4B5E', ...light }],
  },
  {
    id: 'andersen',
    title: 'Сказки Андерсена',
    lines: ['Дюймовочка, Снежная королева, Русалочка', 'И другие сказки датского сказочника'],
    art: 'andersen',
    paper: '#F3E2C4',
    covers: [{ bg: '#5C7391', ...light }],
  },
  {
    id: 'russian',
    title: 'Русские сказки',
    lines: ['Колобок, Царевна-лягушка, Морозко', 'И другие сказки русского народа в одном сборнике'],
    art: 'russian',
    paper: '#F3E2C4',
    covers: [{ bg: '#B2352A', ink: '#FFF2D8', gold: '#F1C95E' }],
  },
  {
    id: 'nutcracker',
    title: 'Щелкунчик',
    lines: ['Рождественская история Гофмана', 'О девочке, деревянном солдатике и Мышином короле'],
    art: 'nutcracker',
    paper: '#F3E2C4',
    covers: [{ bg: '#6B2230', ink: '#F3DFA8', gold: '#E6C26A' }],
  },
  {
    id: 'rusLit',
    title: 'Русская литература',
    lines: ['Пушкин, Крылов, Чуковский, Носов, Бажов', 'Книги, на которых выросли поколения'],
    art: 'russian',
    paper: '#F3E2C4',
    covers: [{ bg: '#7A2433', ink: '#FFF2D8', gold: '#F1C95E' }, { bg: '#C27A2C', ink: '#FFFFFF', gold: '#FFE08F' }, { bg: '#44603F', ink: '#FFF2D8', gold: '#F1C95E' }, { bg: '#2E4A6B', ink: '#FFF2D8', gold: '#F1C95E' }],
  },
  {
    id: 'tales',
    title: 'Народные сказки мира',
    lines: ['Азербайджанские и кавказские, японские и арабские', 'Сказки Гримм, Перро и Гауфа'],
    art: 'frog',
    paper: '#F3E2C4',
    covers: [{ bg: '#6E7F5B', ...light }, { bg: '#8A4B5E', ...light }, { bg: '#2E5A6B', ...light }, { bg: '#A9731F', ...light }],
  },
  {
    id: 'world',
    title: 'Сказки со всего света',
    lines: ['Погрузитесь в культуру и историю разных стран'],
    art: 'frog',
    paper: '#F3E2C4',
    includes: ['andersen', 'russian', 'nutcracker', 'tales'],
    covers: [{ bg: '#6E7F5B', ...light }, { bg: '#8A4B5E', ...light }],
  },
  {
    id: 'classics',
    title: 'Детская классика других стран',
    lines: ['Дон Кихот, Маленький принц, Карлсон, Том Сойер', 'Книги, которые читают во всём мире'],
    art: 'rabbit',
    paper: '#F3E2C4',
    covers: [{ bg: '#2E4A6B', ...light }, { bg: '#7A2433', ...light }, { bg: '#44603F', ...light }, { bg: '#B2652A', ...light }, { bg: '#5A2E6B', ...light }],
  },
];

export const collections = tg(raw);
export const byId = (id: string) => collections.find((c) => c.id === id);

/** Collections shown in menus, the footer and the "where to go" list. */
export const MENU_IDS = ['english', 'andersen', 'russian', 'rusLit', 'world', 'classics'];
