
# Requisitos das Telas --- Cadastro, Edição e Visualização de Alunos

**Projeto:** Sistema de Gestão de Trabalhos de Conclusão de Curso (TCC)\
**Disciplina:** GAC116 --- Programação Web\
**Tecnologia do frontend:** TypeScript\
**Status do documento:** Especificação funcional aprovada para orientar
a implementação\
**Versão:** 1.0

------------------------------------------------------------------------

## 1. Objetivo das telas

As telas de Cadastro, Edição e Visualização de Alunos devem permitir o
gerenciamento e a consulta dos dados cadastrais dos alunos registrados
no Sistema de Gestão de TCCs.

As três operações devem compartilhar a mesma identidade visual,
inspirada nos cartões de identificação estudantil utilizados na tela de
Listagem de Alunos.

A apresentação será organizada em duas seções principais:

1. **Dados do aluno:** informações cadastrais e identificação
   estudantil.
2. **Dados do curso:** informações do curso ao qual o aluno pertence.

A estrutura visual deve permanecer consistente entre as três operações.
O que muda são os comportamentos dos campos e as permissões de
interação, de acordo com a finalidade de cada tela.

A interface deve priorizar:

- consistência visual com a tela de Listagem de Alunos;
- identificação clara dos dados do aluno;
- apresentação das informações do curso relacionado;
- distinção entre campos editáveis e somente leitura;
- navegação simples entre visualização, edição e cadastro.

A implementação deve respeitar os campos, relacionamentos e regras
efetivamente disponibilizados pelo backend.

## 2. Estrutura global compartilhada

O header e o footer devem ser exatamente os mesmos definidos para o
Dashboard. Eles são componentes globais da aplicação e não devem receber
variações específicas nestas telas.

### 2.1. Header

Reutilizar integralmente o header global, incluindo:

- identificação do Sistema de Gestão de TCCs;
- navegação horizontal para Dashboard e listagens;
- ícones e labels já definidos;
- indicação da rota ativa correspondente à operação;
- controle global de tema claro/escuro.

Não criar um segundo header nem duplicar sua implementação.

### 2.2. Footer

Reutilizar integralmente o footer global, incluindo:

- divisor superior discreto;
- identificação do Sistema de Gestão de TCCs;
- identificação da disciplina GAC116;
- ano de desenvolvimento.

Não criar um footer específico para estas telas.

## 3. Organização do conteúdo

A área principal deve apresentar duas seções, nesta ordem:

1. dados do aluno;
2. dados do curso relacionado.

As duas seções devem ser organizadas verticalmente, uma abaixo da
outra, aproveitando a largura horizontal disponível.

Cada seção deve possuir uma identidade visual própria, mas ambas devem
seguir o conceito de cartões de identificação.

### 3.1. Seção de dados do aluno

A primeira seção deve apresentar os dados cadastrais do aluno.

Sua identidade visual deve preservar o conceito utilizado nos cartões
da tela de Listagem de Alunos, incluindo:

- indicação visual de identificação estudantil;
- nome do aluno como elemento de maior destaque;
- matrícula apresentada abaixo do nome;
- campos organizados de maneira clara e legível.

Nas telas de cadastro e edição, os campos devem manter essa mesma
organização visual, mas permitir a interação necessária para alterar ou
preencher os dados.

### 3.2. Seção de dados do curso

Logo abaixo da seção do aluno, apresentar um cartão dedicado ao curso
ao qual ele pertence.

O cartão deve seguir a mesma linguagem visual do cartão de identificação
estudantil, adaptada para representar uma entidade acadêmica.

Sua estrutura deve conter:

1. **Nome do curso:** elemento de maior destaque visual.
2. **Sigla:** apresentada abaixo do nome.
3. **Código:** apresentado ao lado da sigla, mantendo ambas as
   informações alinhadas horizontalmente.

O cartão deve apresentar os dados completos do curso, obtidos por meio
do relacionamento entre Aluno e Curso disponibilizado pelo backend.

## 4. Seção de dados do aluno

### 4.1. Campos disponíveis

De acordo com o modelo `Aluno` do backend, os dados cadastrais são:

| Informação | Campo da API | Regra do backend |
|---|---|---|
| Nome | `nome` | Texto com máximo de 255 caracteres |
| Matrícula | `matricula` | Texto com máximo de 50 caracteres e valor único |
| Curso | `curso` | Relacionamento obrigatório com Curso |

Não devem ser acrescentados campos pessoais ou informações que não
existam no modelo atual.

### 4.2. Apresentação do nome

- Apresentar o nome como elemento de maior destaque do cartão.
- Manter contraste e legibilidade.
- Permitir nomes longos sem sobreposição com os demais campos.
- Nas telas editáveis, o campo de entrada deve manter a hierarquia visual
  definida para o nome.

### 4.3. Apresentação da matrícula

- Apresentar a matrícula abaixo do nome.
- Utilizar uma identificação textual clara.
- Nas telas editáveis, permitir a alteração do valor.
- Respeitar o limite de 50 caracteres definido no backend.

### 4.4. Identidade visual

A seção deve preservar a aparência de um cartão de identificação
estudantil, mantendo consistência com a tela de Listagem de Alunos.

A aparência não deve ser completamente substituída por um formulário
convencional. Mesmo quando os campos estiverem editáveis, a composição
deve continuar remetendo ao cartão de identificação.

## 5. Seção de dados do curso

### 5.1. Campos apresentados

O cartão de curso deve apresentar:

| Informação | Campo da API | Regra do backend |
|---|---|---|
| Nome do curso | `nome` | Texto com máximo de 255 caracteres |
| Sigla | `sigla` | Texto com máximo de 10 caracteres e valor único |
| Código | `codigo` | Texto com máximo de 50 caracteres e valor único |

### 5.2. Organização visual

- Apresentar o nome do curso como elemento de maior destaque.
- Exibir sigla e código logo abaixo do nome.
- Manter sigla e código alinhados horizontalmente quando houver espaço
  disponível.
- Adaptar a disposição em telas menores, evitando sobreposição.
- Utilizar a mesma linguagem visual do cartão de identificação
  estudantil, adaptada à identificação de um curso.

### 5.3. Comportamento

Os dados do curso devem ser apresentados em modo somente leitura nas
telas de visualização e edição.

Na tela de cadastro, o cartão deve ser preenchido após a seleção de um
curso no campo de seleção.

O cartão de curso não deve disponibilizar campos para alteração de
nome, sigla ou código, pois o gerenciamento dessas informações pertence
às telas próprias da entidade Curso.

## 6. Tela de visualização do aluno

### 6.1. Objetivo

A tela de visualização deve apresentar os dados completos do aluno e
do curso ao qual ele está relacionado, permitindo a consulta das
informações sem possibilidade de alteração.

### 6.2. Apresentação

A tela deve apresentar:

1. cartão de identificação do aluno;
2. cartão de identificação do curso.

Todos os dados devem ser apresentados em modo somente leitura.

### 6.3. Interação

Na seção de dados do aluno, disponibilizar um botão **Editar**.

- O botão deve ficar associado visualmente à seção do aluno.
- Ao acioná-lo, navegar para a tela de edição do aluno correspondente.
- A navegação deve utilizar o identificador (`id`) do aluno.
- A tela de edição deve carregar os dados atuais do registro.

Não disponibilizar botão de edição na seção de dados do curso.

### 6.4. Limitação de escopo

Não deve existir uma terceira seção para apresentar TCCs relacionados
ao aluno.

O backend atual não disponibiliza um filtro específico que permita
recuperar os TCCs associados a determinado aluno por meio desta
operação.

Portanto, a tela de visualização deve terminar na apresentação dos
dados do curso.

## 7. Tela de edição do aluno

### 7.1. Objetivo

A tela de edição deve permitir a alteração dos dados cadastrais de um
aluno existente, preservando a mesma estrutura visual da tela de
visualização.

### 7.2. Apresentação

A tela deve apresentar as duas seções:

1. dados do aluno;
2. dados do curso.

Os dados atuais do aluno devem ser carregados automaticamente a partir
do identificador recebido pela rota.

### 7.3. Campos editáveis

Na seção de dados do aluno, permitir a alteração dos seguintes campos:

- nome;
- matrícula.

Os campos devem ser apresentados na mesma organização visual definida
para o cartão de identificação estudantil.

### 7.4. Dados do curso

- Apresentar o curso atualmente associado ao aluno.
- Exibir nome, sigla e código.
- Manter todos os dados do curso em modo somente leitura.
- Não disponibilizar campo de seleção ou mecanismo de alteração do
  relacionamento nesta operação.

O relacionamento existente deve ser preservado durante a edição.

### 7.5. Botões e ações

A tela deve disponibilizar dois botões:

**Salvar**

- Deve ser a ação principal da tela.
- Deve enviar as alterações realizadas para a API.
- Deve apresentar feedback de sucesso ou erro após a operação.

**Cancelar**

- Deve ser uma ação secundária.
- Deve descartar as alterações não salvas.
- Deve retornar à tela de visualização do mesmo aluno.
- Não deve realizar nenhuma operação de atualização na API.

## 8. Tela de cadastro do aluno

### 8.1. Objetivo

A tela de cadastro deve permitir a inclusão de um novo aluno no sistema,
utilizando a mesma estrutura visual e os mesmos campos definidos para
a tela de edição.

### 8.2. Apresentação

A tela deve apresentar duas seções:

1. dados do aluno;
2. dados do curso.

A primeira seção deve permitir o preenchimento das informações
cadastrais.

A segunda seção deve disponibilizar um campo de seleção de curso e,
após a escolha, apresentar o cartão com os dados completos da entidade
selecionada.

### 8.3. Campos do aluno

Disponibilizar os seguintes campos:

- nome;
- matrícula.

Ambos devem ser preenchidos pelo usuário e respeitar as regras
definidas no backend.

### 8.4. Seleção do curso

Como ainda não existe um relacionamento entre o novo aluno e um curso,
a seção de dados do curso deve apresentar um campo de seleção simples.

O campo deve:

- permitir selecionar somente um curso;
- carregar as opções disponíveis por meio da API;
- apresentar informações suficientes para identificar as opções;
- utilizar o identificador do curso como valor da seleção;
- permitir que o usuário escolha o curso ao qual o aluno será
  associado.

Não utilizar seleção múltipla.

### 8.5. Apresentação do curso selecionado

Após a seleção de um curso, o sistema deve carregar e apresentar seus
dados no cartão de identificação de curso definido anteriormente.

O cartão deve exibir:

- nome do curso;
- sigla;
- código.

Quando o usuário selecionar outro curso, as informações do cartão
devem ser atualizadas de acordo com a nova seleção.

Enquanto nenhum curso estiver selecionado, a seção deve apresentar o
campo de seleção e uma indicação visual de que é necessário escolher
um curso.

### 8.6. Botões e ações

A tela deve disponibilizar dois botões:

**Salvar**

- Deve ser a ação principal da tela.
- Deve enviar os dados preenchidos para a API.
- Deve incluir o identificador do curso selecionado no campo `curso`.
- Deve apresentar feedback de sucesso ou erro após a operação.

**Cancelar**

- Deve ser uma ação secundária.
- Deve descartar os dados ainda não salvos.
- Deve retornar à tela de Listagem de Alunos.
- Não deve realizar nenhuma operação de criação na API.

## 9. Regras de comportamento por operação

As três operações devem compartilhar a mesma estrutura visual, mas
respeitar as permissões definidas para cada uma.

| Informação | Cadastro | Edição | Visualização |
|---|---|---|---|
| Nome do aluno | Preenchimento | Editável | Somente leitura |
| Matrícula | Preenchimento | Editável | Somente leitura |
| Seleção de curso | Selecionável | Somente leitura | Somente leitura |
| Nome do curso | Carregado após seleção | Carregado pela FK | Carregado pela FK |
| Sigla do curso | Carregada após seleção | Carregada pela FK | Carregada pela FK |
| Código do curso | Carregado após seleção | Carregado pela FK | Carregado pela FK |
| Botão principal | Salvar | Salvar | Editar |
| Botão secundário | Cancelar | Cancelar | Não aplicável |

O campo de seleção de curso deve existir exclusivamente na operação de
cadastro.

Na edição e na visualização, o relacionamento com o curso deve
permanecer somente para leitura.

## 10. Integração com a API

### 10.1. Endpoints de alunos

O backend disponibiliza o `AlunoViewSet`, baseado em `ModelViewSet`,
permitindo as operações de criação, consulta e atualização.

| Operação | Método | Endpoint |
|---|---|---|
| Consultar aluno | GET | `/api/alunos/{id}/` |
| Cadastrar aluno | POST | `/api/alunos/` |
| Atualizar aluno | PATCH | `/api/alunos/{id}/` |

A atualização parcial deve utilizar `PATCH`, permitindo alterar nome
e matrícula sem modificar o relacionamento com o curso.

Caso seja utilizada atualização completa com `PUT`, o frontend deverá
preservar e enviar corretamente o identificador do curso existente.

### 10.2. Endpoints de cursos

Para carregar as opções disponíveis no cadastro e recuperar os dados
completos do curso relacionado ao aluno, utilizar o endpoint de cursos.

| Operação | Método | Endpoint |
|---|---|---|
| Listar cursos | GET | `/api/cursos/` |
| Consultar curso | GET | `/api/cursos/{id}/` |

O campo `curso` retornado pelo `AlunoSerializer` contém o identificador
da entidade relacionada.

O frontend deverá utilizar esse identificador para recuperar os dados
do curso correspondente.

### 10.3. Campos enviados no cadastro

A criação de um aluno deve enviar os campos aceitos pelo serializer:

| Campo | Origem do valor |
|---|---|
| `nome` | Campo de nome preenchido pelo usuário |
| `matricula` | Campo de matrícula preenchido pelo usuário |
| `curso` | Identificador do curso selecionado |

O campo `curso` deve receber o identificador da entidade Curso, e não
seu nome, sigla ou código.

### 10.4. Campos enviados na edição

A edição deve enviar somente os campos que podem ser alterados:

- `nome`;
- `matricula`.

O relacionamento com o curso deve ser preservado.

### 10.5. Resolução do relacionamento

O `AlunoSerializer` utiliza `fields = '__all__'`. Portanto, o campo
`curso` é retornado como identificador da entidade relacionada, e não
como um objeto contendo nome, sigla e código.

Para apresentar o cartão do curso:

1. obter o identificador do curso na resposta do aluno;
2. consultar a entidade correspondente por meio da API de cursos;
3. utilizar os campos `nome`, `sigla` e `codigo` para preencher o
   cartão.

No cadastro, os dados dos cursos podem ser carregados previamente
para alimentar o campo de seleção. Após a escolha, o cartão deve ser
preenchido com os dados da entidade selecionada.

A implementação deve evitar requisições desnecessárias e reaproveitar
os dados de cursos já carregados quando apropriado.

### 10.6. Responsabilidades do frontend

- Consumir os endpoints disponibilizados pelo backend.
- Enviar os identificadores das relações, e não seus rótulos de
  apresentação.
- Respeitar os campos e as regras de validação dos serializers.
- Não permitir alteração do curso durante a edição.
- Não permitir alteração dos dados do curso por meio das telas de
  aluno.
- Tratar adequadamente os erros retornados pela API.
- Não utilizar dados fictícios para preencher campos ou cartões.

## 11. Validação dos dados

A validação visual dos campos deve considerar as regras efetivamente
definidas no backend.

### 11.1. Nome

- Campo obrigatório.
- Limite máximo de 255 caracteres.
- Não permitir o envio de um valor vazio.

### 11.2. Matrícula

- Campo obrigatório.
- Limite máximo de 50 caracteres.
- Deve ser única entre os alunos cadastrados.

Caso o backend rejeite uma matrícula já existente, o frontend deve
apresentar uma mensagem clara informando o problema.

### 11.3. Curso

- Campo obrigatório no cadastro.
- Deve corresponder ao identificador de um curso existente.
- Não deve ser alterado na operação de edição.

A validação definitiva deve permanecer sob responsabilidade do backend.
O frontend pode antecipar verificações para melhorar a experiência do
usuário, mas não deve substituir as validações da API.

## 12. Estados da interface

As telas devem contemplar os estados adequados a cada operação.

### 12.1. Carregamento

- Apresentar feedback visual enquanto os dados do aluno estão sendo
  consultados.
- Na visualização e edição, considerar também o carregamento dos dados
  do curso relacionado.
- No cadastro, apresentar feedback enquanto as opções de cursos são
  carregadas.
- Evitar apresentar cartões parcialmente preenchidos como se os dados
  estivessem completos.

### 12.2. Sucesso

- Na visualização, apresentar os dados recuperados pela API.
- No cadastro, apresentar feedback após a criação bem-sucedida.
- Na edição, apresentar feedback após a atualização bem-sucedida.

### 12.3. Erro

- Apresentar mensagem compreensível quando houver falha na comunicação
  com a API.
- Permitir nova tentativa quando a operação puder ser repetida.
- Apresentar erros de validação associados aos campos correspondentes
  sempre que possível.
- Não descartar silenciosamente os dados preenchidos pelo usuário
  quando ocorrer uma falha.

### 12.4. Registro inexistente

Caso o identificador informado na rota não corresponda a um aluno
existente, apresentar uma mensagem clara informando que o registro não
foi encontrado.

Não apresentar dados fictícios nem permitir edição de um registro
inexistente.

### 12.5. Curso não disponível

Caso o curso associado ao aluno não possa ser recuperado, apresentar
uma indicação controlada de indisponibilidade dos dados do curso.

Não inventar nome, sigla ou código para completar o cartão.

## 13. Navegação entre as telas

As operações devem manter um fluxo de navegação coerente.

### 13.1. Listagem para cadastro

A partir da tela de Listagem de Alunos, deve existir acesso à operação
de cadastro conforme a estrutura de navegação definida para a
aplicação.

Após a criação bem-sucedida, o novo aluno deverá estar disponível na
listagem.

### 13.2. Listagem para visualização

Ao clicar em um cartão da listagem, navegar para a visualização do
aluno correspondente, utilizando seu identificador.

### 13.3. Visualização para edição

O botão **Editar** deve direcionar para a edição do mesmo aluno,
mantendo seu identificador e carregando seus dados atuais.

### 13.4. Cancelamento

- No cadastro, Cancelar retorna à Listagem de Alunos.
- Na edição, Cancelar retorna à visualização do aluno que estava sendo
  editado.
- Em ambos os casos, as alterações não salvas devem ser descartadas.

## 14. Responsividade e acessibilidade

- Manter as duas seções organizadas verticalmente.
- Aproveitar a largura disponível sem criar estruturas desnecessárias.
- Adaptar espaçamentos e tipografia conforme o tamanho da tela.
- Permitir que sigla e código sejam reorganizados em telas menores.
- Garantir contraste adequado nos temas claro e escuro.
- Diferenciar visualmente campos editáveis e somente leitura.
- Identificar textualmente os campos e suas respectivas informações.
- Garantir que botões e campos possam ser utilizados por teclado.
- Apresentar indicação visual de foco.
- Preservar áreas de interação confortáveis em dispositivos com tela
  sensível ao toque.

## 15. Fora do escopo destas telas

Não fazem parte desta especificação:

- alteração do curso associado durante a edição de um aluno;
- cadastro, edição ou exclusão de cursos;
- alteração de sigla ou código de curso;
- gerenciamento de professores;
- gerenciamento de departamentos;
- gerenciamento de unidades acadêmicas;
- apresentação de TCCs relacionados ao aluno;
- exibição de telefone, e-mail, endereço ou outras informações pessoais
  não existentes no modelo atual;
- autenticação ou gerenciamento de usuários.

Essas funcionalidades, quando necessárias, serão especificadas em
documentos próprios.

## 16. Critérios de aceite

As telas serão consideradas implementadas quando:

1. Reutilizarem exatamente o header e o footer globais definidos no
   Dashboard.
2. Compartilharem a mesma identidade visual baseada em cartões de
   identificação.
3. Apresentarem duas seções principais: dados do aluno e dados do
   curso.
4. Exibirem nome e matrícula do aluno com a hierarquia visual definida.
5. Apresentarem nome, sigla e código do curso no cartão correspondente.
6. Recuperarem os dados do curso por meio do relacionamento
   disponibilizado pelo backend.
7. Na visualização, apresentarem todos os dados em modo somente leitura
   e disponibilizarem o botão Editar na seção do aluno.
8. Na edição, permitirem alterar nome e matrícula, mantendo os dados do
   curso em modo somente leitura.
9. Na edição, disponibilizarem os botões Salvar e Cancelar.
10. Na operação de cadastro, permitirem preencher nome e matrícula e
    selecionar um único curso.
11. Após a seleção de um curso no cadastro, apresentarem seu nome,
    sigla e código no cartão correspondente.
12. Na operação de cadastro, disponibilizarem os botões Salvar e
    Cancelar.
13. Fazerem com que Cancelar descarte as alterações não salvas e
    retorne à tela correspondente.
14. Enviarem o identificador do curso no campo `curso` durante o
    cadastro.
15. Preservarem o relacionamento com o curso durante a edição.
16. Respeitarem os limites e as restrições de unicidade definidos no
    backend.
17. Tratarem carregamento, sucesso, erro e registro inexistente.
18. Adaptarem a apresentação a telas menores e aos temas claro e escuro.
19. Não apresentarem uma seção de TCCs relacionados ao aluno.
20. Não utilizarem dados fictícios nem informações que não existam no
    modelo atual.

## 17. Referências ao backend

Especificação conferida com base nos arquivos do backend fornecido:

- `core/models.py`: modelo `Aluno`, com os campos `nome`, `matricula`
  e relacionamento obrigatório com `Curso`; modelo `Curso`, com os
  campos `nome`, `sigla` e `codigo`, incluindo suas restrições.
- `core/serializers.py`: `AlunoSerializer` e `CursoSerializer`,
  ambos utilizando `fields = '__all__'`.
- `core/views.py`: `AlunoViewSet` e `CursoViewSet`, baseados em
  `ModelViewSet`, disponibilizando operações de consulta, criação e
  atualização.
- `core/urls.py`: registro dos recursos `alunos` e `cursos` no
  roteador da API.

------------------------------------------------------------------------

**Observação:** esta especificação contempla as operações de Cadastro,
Edição e Visualização de Alunos. A listagem dos alunos está documentada
separadamente em `REQUISITOS_LISTAGEM_ALUNOS.md`. O gerenciamento da
entidade Curso também será especificado em documento próprio.
