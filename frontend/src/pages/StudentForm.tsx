
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  LoaderCircle,
  Save,
} from 'lucide-react';

import {
  createStudent,
  getCourse,
  getCourses,
  getStudent,
  updateStudent,
} from '../services/studentService';

import type { Course, Student } from '../types/student';

export default function StudentForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const editing = Boolean(id);
  const studentId = Number(id);

  const [name, setName] = useState('');
  const [registration, setRegistration] = useState('');
  const [courseId, setCourseId] = useState('');

  const [course, setCourse] = useState<Course | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [courseError, setCourseError] = useState('');
  const [success, setSuccess] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');
      setCourseError('');
      setNotFound(false);

      try {
        if (editing) {
          if (!Number.isInteger(studentId) || studentId <= 0) {
            throw Object.assign(
                new Error('O identificador informado não é válido.'),
                { status: 404 }
            );
          }

          // Carrega os dados atuais do aluno.
          const student = await getStudent(studentId, controller.signal);

          if (controller.signal.aborted) return;

          setName(student.nome);
          setRegistration(student.matricula);
          setCourseId(String(student.curso));

          // Carrega os cursos disponíveis para permitir a alteração.
          const available = await getCourses(controller.signal);

          if (controller.signal.aborted) return;

          setCourses(available);

          // Recupera os dados completos do curso atualmente associado.
          try {
            const related = await getCourse(
                student.curso,
                controller.signal
            );

            if (controller.signal.aborted) return;

            setCourse(related);

            // Garante que o curso atual esteja na lista de opções.
            setCourses((current) =>
                current.some((item) => item.id === related.id)
                    ? current
                    : [...current, related]
            );
          } catch (courseErr) {
            if (controller.signal.aborted) return;

            setCourseError(
                courseErr instanceof Error
                    ? courseErr.message
                    : 'Não foi possível recuperar os dados do curso.'
            );
          }
        } else {
          // No cadastro, carrega os cursos disponíveis.
          const available = await getCourses(controller.signal);

          if (controller.signal.aborted) return;

          setCourses(available);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        const status = (err as Error & { status?: number }).status;

        setNotFound(status === 404);

        setError(
            err instanceof Error
                ? err.message
                : 'Não foi possível carregar os dados necessários.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [editing, studentId]);

  // Atualiza o cartão de acordo com o curso selecionado.
  function selectCourse(value: string) {
    setCourseId(value);

    const selected = courses.find(
        (item) => String(item.id) === value
    );

    setCourse(selected ?? null);
    setCourseError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!name.trim() || !registration.trim()) {
      setError('Preencha o nome e a matrícula.');
      return;
    }

    if (name.trim().length > 255 || registration.trim().length > 50) {
      setError(
          'O nome deve ter até 255 caracteres e a matrícula até 50 caracteres.'
      );
      return;
    }

    if (!courseId) {
      setError('Selecione um curso para o aluno.');
      return;
    }

    setSaving(true);

    try {
      if (editing) {
        // Atualiza nome, matrícula e relacionamento com o curso.
        await updateStudent(studentId, {
          nome: name.trim(),
          matricula: registration.trim(),
          curso: Number(courseId),
        });

        navigate(`/alunos/${studentId}`, {
          state: {
            notice: 'Dados do aluno atualizados com sucesso.',
          },
        });
      } else {
        // Cria o aluno com o curso selecionado.
        const created: Student = await createStudent({
          nome: name.trim(),
          matricula: registration.trim(),
          curso: Number(courseId),
        });

        navigate(`/alunos/${created.id}`, {
          state: {
            notice: 'Aluno cadastrado com sucesso.',
          },
        });
      }
    } catch (err) {
      setError(
          err instanceof Error
              ? err.message
              : 'Não foi possível salvar os dados do aluno.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
        <main className="page-content">
          <div className="form-state">
            <LoaderCircle className="spin" size={24} />
            {editing
                ? 'Carregando aluno e cursos...'
                : 'Carregando cursos...'}
          </div>
        </main>
    );
  }

  if (notFound) {
    return (
        <main className="page-content">
          <div className="detail-state state-message error-state">
            <strong>Aluno não encontrado</strong>
            <p>{error}</p>

            <button
                className="button-primary"
                onClick={() => navigate('/alunos')}
            >
              <ArrowLeft size={15} />
              Voltar à listagem
            </button>
          </div>
        </main>
    );
  }

  return (
      <main className="page-content student-form-page">
        <div className="form-page-heading student-page-heading">
          <div>
          <span className="eyebrow">
            ACERVO ACADÊMICO · {editing ? 'EDIÇÃO' : 'NOVO REGISTRO'}
          </span>

            <h1>{editing ? 'Editar aluno' : 'Cadastro de aluno'}</h1>

            <p>
              {editing
                  ? 'Altere os dados cadastrais e o curso associado ao aluno.'
                  : 'Preencha os dados para registrar um novo aluno.'}
            </p>
          </div>

          <button
              type="button"
              className="button-secondary"
              onClick={() =>
                  navigate(editing ? `/alunos/${studentId}` : '/alunos')
              }
              disabled={saving}
          >
            <ArrowLeft size={15} />
            {editing ? 'Cancelar' : 'Voltar à listagem'}
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* DADOS DO ALUNO */}
          <section className="student-profile-card">
            <div className="student-profile-top">
              <GraduationCap size={21} />
              <span>IDENTIFICAÇÃO ESTUDANTIL</span>
              <span className="document-form-line" />
            </div>

            <div className="student-edit-fields">
              <label className="student-input-field student-name-input">
              <span>
                Nome completo <b>*</b>
              </span>

                <input
                    className="form-input student-name-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={255}
                    required
                    placeholder="Digite o nome do aluno"
                />
              </label>

              <label className="student-input-field">
              <span>
                Matrícula <b>*</b>
              </span>

                <input
                    className="form-input"
                    value={registration}
                    onChange={(e) => setRegistration(e.target.value)}
                    maxLength={50}
                    required
                    placeholder="Digite a matrícula"
                />
              </label>
            </div>
          </section>

          {/* DADOS DO CURSO */}
          <section className="student-profile-card course-profile-card">
            <div className="student-profile-top">
              <BookOpen size={21} />
              <span>IDENTIFICAÇÃO DO CURSO</span>
              <span className="document-form-line" />
            </div>

            {/* Seleção disponível tanto no cadastro quanto na edição */}
            <div className="student-course-select-wrap">
              <label className="student-input-field">
              <span>
                Selecionar curso <b>*</b>
              </span>

                <select
                    className="form-input"
                    value={courseId}
                    onChange={(e) => selectCourse(e.target.value)}
                    required
                >
                  <option value="">Selecione um curso</option>

                  {courses.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nome} · {item.sigla} · {item.codigo}
                      </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Cartão com os dados do curso selecionado */}
            {course ? (
                <div className="course-profile-body">
                  <h2>{course.nome}</h2>

                  <div className="course-profile-meta">
                <span>
                  <small>SIGLA</small>
                  <strong>{course.sigla}</strong>
                </span>

                    <span>
                  <small>CÓDIGO</small>
                  <strong>{course.codigo}</strong>
                </span>
                  </div>
                </div>
            ) : (
                <div className="student-course-placeholder">
                  {courseError
                      ? `Dados do curso indisponíveis. ${courseError}`
                      : 'Selecione um curso para visualizar seus dados de identificação.'}
                </div>
            )}

            <p className="student-readonly-note">
              Os dados do curso são somente para leitura. Para alterá-los,
              utilize o gerenciamento de cursos.
            </p>

            {courses.length === 0 && (
                <p className="student-readonly-note">
                  Não há cursos disponíveis para seleção.
                </p>
            )}
          </section>

          {/* MENSAGENS */}
          {error && (
              <div className="form-alert error-state" role="alert">
                {error}
              </div>
          )}

          {success && (
              <div className="form-alert success-state" role="status">
                {success}
              </div>
          )}

          {/* AÇÕES */}
          <footer className="form-actions">
            <button
                type="button"
                className="button-secondary"
                onClick={() =>
                    navigate(editing ? `/alunos/${studentId}` : '/alunos')
                }
                disabled={saving}
            >
              Cancelar
            </button>

            <button
                type="submit"
                className="button-primary save-button"
                disabled={saving || courses.length === 0}
            >
              {saving ? (
                  <>
                    <LoaderCircle className="spin" size={16} />
                    Salvando...
                  </>
              ) : (
                  <>
                    <Save size={16} />
                    Salvar aluno
                  </>
              )}
            </button>
          </footer>
        </form>
      </main>
  );
}
