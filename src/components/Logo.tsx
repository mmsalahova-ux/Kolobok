import { Link } from 'react-router-dom';
import mascot from '../assets/img/logo-mascot.webp';
import word from '../assets/img/logo-word.webp';
import wordCream from '../assets/img/logo-word-cream.webp';

/** Mascot from logo 1 + lettering from logo 2, as the owner asked. */
export function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <Link to="/" className="logo" aria-label="Kolobok — на главную" onClick={onClick}>
      <img className="logo__mascot" src={mascot} alt="" width={415} height={431} />
      <img className="logo__word" src={light ? wordCream : word} alt="" width={822} height={264} />
    </Link>
  );
}

export { mascot as mascotUrl };
