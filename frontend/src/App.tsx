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
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import CourseForm from './pages/CourseForm';
import DepartmentList from './pages/DepartmentList';
import DepartmentDetail from './pages/DepartmentDetail';
import DepartmentForm from './pages/DepartmentForm';
import AcademicUnitList from './pages/AcademicUnitList';
import AcademicUnitDetail from './pages/AcademicUnitDetail';
import AcademicUnitForm from './pages/AcademicUnitForm';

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
          <Route path="/cursos" element={<CourseList />} />
          <Route path="/cursos/novo" element={<CourseForm />} />
          <Route path="/cursos/:id/editar" element={<CourseForm />} />
          <Route path="/cursos/:id" element={<CourseDetail />} />
          <Route path="/departamentos" element={<DepartmentList />} />
          <Route path="/departamentos/novo" element={<DepartmentForm />} />
          <Route path="/departamentos/:id/editar" element={<DepartmentForm />} />
          <Route path="/departamentos/:id" element={<DepartmentDetail />} />
          <Route path="/unidades-academicas" element={<AcademicUnitList />} />
          <Route path="/unidades-academicas/novo" element={<AcademicUnitForm />} />
          <Route path="/unidades-academicas/:id/editar" element={<AcademicUnitForm />} />
          <Route path="/unidades-academicas/:id" element={<AcademicUnitDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}