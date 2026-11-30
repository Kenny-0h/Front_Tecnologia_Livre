import { NavLink } from 'react-router-dom';
import {
  Book, BookOpen, Building2, GraduationCap, Landmark, LayoutDashboard,
  Moon, Sun, Users,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export const navigationItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'TCCs', path: '/tccs', icon: BookOpen },
  { label: 'Alunos', path: '/alunos', icon: GraduationCap },
  { label: 'Professores', path: '/professores', icon: Users },
  { label: 'Cursos', path: '/cursos', icon: Book },
  { label: 'Departamentos', path: '/departamentos', icon: Building2 },
  { label: 'Unidades Acadêmicas', path: '/unidades-academicas', icon: Landmark },
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const ThemeIcon = theme === 'light' ? Moon : Sun;

  return (
    <header className="app-header">
      <div className="header-inner">
        <NavLink to="/" className="brand" aria-label="Gestão de TCCs - página inicial">
          <span className="brand-mark"><BookOpen size={21} /></span>
          <span className="brand-copy"><strong>Gestão de TCCs</strong><small>Portal acadêmico</small></span>
        </NavLink>
        <nav className="main-nav" aria-label="Navegação principal">
          {navigationItems.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={17} strokeWidth={1.9} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Ativar tema ${theme === 'light' ? 'escuro' : 'claro'}`} title={`Tema ${theme === 'light' ? 'escuro' : 'claro'}`}>
          <ThemeIcon size={19} />
        </button>
      </div>
    </header>
  );
}
