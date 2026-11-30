import {
  Book, BookOpen, Building2, GraduationCap, Landmark, Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const cards = [
  { label: 'TCCs', path: '/tccs', icon: BookOpen },
  { label: 'Alunos', path: '/alunos', icon: GraduationCap },
  { label: 'Professores', path: '/professores', icon: Users },
  { label: 'Cursos', path: '/cursos', icon: Book },
  { label: 'Departamentos', path: '/departamentos', icon: Building2 },
  { label: 'Unidades Acadêmicas', path: '/unidades-academicas', icon: Landmark },
];

export default function NavigationCards() {
  return (
    <section aria-label="Acesso rápido às entidades" className="navigation-grid">
      {cards.map(({ label, path, icon: Icon }) => (
        <Link className="navigation-card" to={path} key={path}>
          <span className="navigation-icon"><Icon size={21} strokeWidth={1.8} /></span>
          <span>{label}</span>
          <span className="card-arrow" aria-hidden="true">↗</span>
        </Link>
      ))}
    </section>
  );
}
