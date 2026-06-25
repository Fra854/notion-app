import { Link } from 'react-router-dom';
import { MealIcon, BookIcon, MovieIcon, LanguageIcon, GoalIcon } from '../components/icons';

const links = [
  { name: 'Meal', to: '/meal', Icon: MealIcon },
  { name: 'Book', to: '/book', Icon: BookIcon },
  { name: 'Movies', to: '/movies', Icon: MovieIcon },
  { name: 'Language', to: '/language', Icon: LanguageIcon },
  { name: 'Goals', to: '/goals', Icon: GoalIcon },
];

export default function Altro() {
  return (
    <div className="page">
      <h1>Altro</h1>
      {links.map(({ name, to, Icon }) => (
        <Link key={name} className="list-link row" to={to}>
          <span className="nav-icon"><Icon /></span>
          <span>{name}</span>
        </Link>
      ))}
    </div>
  );
}
