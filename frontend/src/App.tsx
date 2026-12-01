import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Dashboard from './pages/Dashboard';
import TCCList from './pages/TCCList';
import TCCForm from './pages/TCCForm';
import TCCDetail from './pages/TCCDetail';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import StudentForm from './pages/StudentForm';
import ProfessorList from './pages/ProfessorList';
import ProfessorDetail from './pages/ProfessorDetail';
import ProfessorForm from './pages/ProfessorForm';

function ComingSoon({ title }: { title: string }) {
  return <main className="page-content placeholder-page"><span className="eyebrow">ÁREA DO SISTEMA</span><h1>{title}</h1><p>Esta tela será implementada na próxima etapa do projeto.</p></main>;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tccs" element={<TCCList />} />
          <Route path="/tccs/novo" element={<TCCForm />} />
          <Route path="/tccs/:id/editar" element={<TCCForm />} />
          <Route path="/tccs/:id" element={<TCCDetail />} />
          <Route path="/alunos" element={<StudentList />} />
          <Route path="/alunos/novo" element={<StudentForm />} />
          <Route path="/alunos/:id/editar" element={<StudentForm />} />
          <Route path="/alunos/:id" element={<StudentDetail />} />
          <Route path="/professores" element={<ProfessorList />} />
          <Route path="/professores/novo" element={<ProfessorForm />} />
          <Route path="/professores/:id/editar" element={<ProfessorForm />} />
          <Route path="/professores/:id" element={<ProfessorDetail />} />
          <Route path="/cursos" element={<ComingSoon title="Cursos" />} />
          <Route path="/departamentos" element={<ComingSoon title="Departamentos" />} />
          <Route path="/unidades-academicas" element={<ComingSoon title="Unidades Acadêmicas" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
