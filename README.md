# AdotaPet 🐾

> Plataforma web para apoiar ONGs de proteção animal na gestão de abrigos, animais, vacinação e processos de adoção.

O **AdotaPet** é um projeto acadêmico de Engenharia de Software desenvolvido para centralizar informações e tornar o processo de adoção mais organizado, rastreável e seguro — do acolhimento do animal ao acompanhamento pós-adoção.

## 📌 Status do projeto

**Versão de referência (histórico):** [v1.0.0-academica](https://github.com/EloisaFazzio/Projeto_AdotaPet/releases/tag/v1.0.0-academica). Mantemos o código atualizado na branch **`main`**.

### 🌐 Site oficial online — acesso gratuito

**[Acessar o AdotaPet — site público oficial](https://adotapet-site.onrender.com/)**

O site público utiliza **Render Static Site** (gratuito, não hiberna), preservando a identidade visual AdotaPet. A API Java/Spring Boot permanece em outro serviço Render, com banco PostgreSQL no **Neon**. A página abre imediatamente; o catálogo e as ações que exigem API podem aguardar a inicialização do servidor gratuito. Os testes automatizados locais de login, solicitações, backend, frontend e instalação Docker foram aprovados. A autenticação das contas públicas de demonstração deve ser confirmada no ambiente online. Para testar localmente, consulte o [guia de homologação](docs/HOMOLOGACAO_LOCAL.md).

### 🖥️ Sistema completo local

O **Spring Boot 3.3.5 + Java 17 + PostgreSQL/H2** está disponível na `main`: site responsivo, painel administrativo, API REST, autenticação, cadastro de animais, vacinação, adoção e relatórios. Execute localmente seguindo o [guia de homologação](docs/HOMOLOGACAO_LOCAL.md). A CI cobre testes Java e integração HTTP, mas o sistema **não foi liberado para produção pública com dados pessoais**. Antes disso, faltam revisões de segurança, LGPD, migrações de banco e testes E2E completos (ver [Issue #13](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/13)).

## 🎯 Objetivos

- Centralizar o cadastro de abrigos, adotantes e animais.
- Consultar animais disponíveis com filtros.
- Manter o catálogo de vacinas e o histórico de vacinação.
- Registrar, analisar e acompanhar solicitações de adoção.
- Formalizar adoções com termo de responsabilidade.
- Registrar visitas ou contatos de acompanhamento pós-adoção.
- Apoiar a gestão da ONG com informações e relatórios.

## 👥 Perfis de usuário apresentados

| Perfil | Responsabilidades previstas |
| --- | --- |
| **Administrador (ADMIN)** | Gerenciar usuários, abrigos, animais, vacinas, solicitações de adoção e relatórios. |
| **Voluntário (VOLUNTARIO)** | Consultar os animais da rede, atuar nas solicitações da ONG vinculada, registrar vacinação, visitas e etapas de avaliação conforme as permissões. |
| **Adotante (ADOTANTE)** | Consultar animais disponíveis, solicitar adoção e acompanhar seus pedidos. |

## Acesso de demonstração — administrador e voluntário

O painel possui diferentes perfis para explorar as funcionalidades de gestão. As credenciais abaixo foram disponibilizadas pela equipe **exclusivamente para demonstração pública do protótipo**. Como estão visíveis neste repositório, não devem proteger informações pessoais ou ambientes de produção. Utilize somente dados fictícios.

| Perfil | E-mail de acesso | Senha demonstrativa | Funcionalidades |
| --- | --- | --- | --- |
| **Administrador (ADMIN)** | `administrador@gmail.com` | `973636363636` | Usuários, ONGs/abrigos, animais, vacinas, solicitações, adoções e relatórios. |
| **Voluntário (VOLUNTARIO)** | `zedapinga@gmail.com` | `12345678` | Animais da rede, dados da ONG vinculada, solicitações e checklist, vacinação e acompanhamento, conforme permissões. |

- **Site:** https://adotapet-site.onrender.com/
- **Painel:** https://adotapet-site.onrender.com/painel.html
- **Atenção:** os acessos demonstrativos foram informados pela equipe; sua disponibilidade pode variar conforme a configuração atual do site online. Não utilize contas pessoais para realizar os testes.
- **Para executar no seu computador:** a conta ADMIN local é criada com os valores que você escolher no `.env`. O Docker Compose carrega o catálogo acadêmico com os nomes e as fotografias originais dos 16 animais. Um voluntário fictício é incluído sem senha pública; para testar o acesso VOLUNTARIO, crie um usuário local com senha própria. As credenciais do site online não são transferidas para a instalação.
- **Segurança:** como estas credenciais são públicas, não as reutilize em outros sistemas. Nenhuma pessoa deve colocar informações pessoais reais no ambiente de demonstração.

## 🧰 Tecnologias

As tecnologias abaixo foram conferidas com o `pom.xml`, o `Dockerfile`, o `compose.yaml`, o `package.json` e a configuração atual do backend.

| Camada | Tecnologias utilizadas |
| --- | --- |
| **Backend** | Java 17, Spring Boot 3.3.5 e API REST |
| **Persistência** | Spring Data JPA, Hibernate e PostgreSQL |
| **Banco local alternativo** | H2 em memória, usado quando a aplicação é iniciada sem uma conexão PostgreSQL configurada |
| **Segurança** | Spring Security, autenticação JWT (`jjwt`) e BCrypt |
| **Validação** | Jakarta Bean Validation |
| **Documentação da API** | OpenAPI/Swagger UI (`springdoc-openapi` 2.6.0) |
| **Frontend** | HTML, CSS e JavaScript, sem framework de interface obrigatório |
| **Build e dependências** | Apache Maven |
| **Execução local recomendada** | Docker Desktop, Docker Compose e PostgreSQL 16 |
| **Testes** | JUnit, Spring Boot Test, Spring Security Test e Playwright para testes de navegador |
| **Automação** | GitHub Actions |

**Hospedagem do site:** o frontend público está no **Render Static Site**; a API Spring Boot utiliza um serviço Render separado, conectado ao banco **PostgreSQL no Neon**. O **GitHub Pages** mantém apenas o redirecionamento do endereço anterior, por meio de `site-demo/`. A plataforma **Supabase** aparece como possibilidade histórica de configuração de PostgreSQL, mas **não é o banco do ambiente online descrito nesta versão**.

**Observação sobre a execução:** com Docker Compose, não é necessário instalar Java, Maven ou Visual Studio Code separadamente para iniciar o sistema; essas ferramentas só são necessárias em fluxos de desenvolvimento que as utilizem diretamente.

## 🏗️ Estrutura do projeto

A estrutura abaixo destaca os principais diretórios e arquivos da branch `main`. É uma visão organizada para leitura; os diretórios de frontend e backend contêm outros arquivos além dos exemplos apresentados.

```text
Projeto_AdotaPet/
├── src/
│   ├── main/
│   │   ├── java/br/edu/catolicasc/adotapet/
│   │   │   ├── AdotaPetApplication.java
│   │   │   ├── api/               # Controladores REST e documentação OpenAPI
│   │   │   ├── model/             # Entidades do domínio e enumerações
│   │   │   │   └── enums/
│   │   │   ├── repository/        # Repositórios Spring Data JPA
│   │   │   ├── security/          # Autenticação, autorização e JWT
│   │   │   ├── conteudo/          # Conteúdo editável do site
│   │   │   └── demo/             # Carga de dados de demonstração
│   │   └── resources/
│   │       ├── application.properties
│   │       └── static/           # Frontend público, painel, estilos e fotografias
│   │           ├── index.html
│   │           ├── app.js
│   │           ├── styles.css
│   │           ├── painel.html
│   │           ├── painel.js
│   │           ├── painel.css
│   │           ├── imagens-pets/
│   │           └── fotos-ongs/
│   └── test/                      # Testes automatizados do backend
├── docs/                          # Diagramas, modelagem e guias
├── site-demo/                     # Redirecionamento histórico do GitHub Pages
├── .github/workflows/             # Testes e automações do repositório
├── Dockerfile
├── compose.yaml
├── .env.example
├── pom.xml
└── README.md
```

### Modelo de domínio e diagramas de classes

O modelo de domínio do AdotaPet contém **nove entidades JPA principais**, representadas no **Diagrama de Classe — modelo atual**:

- `Abrigo` — organizações responsáveis pelo acolhimento.
- `Animal` — cadastro, características, fotos e situação de adoção.
- `Usuario` — contas de administradores, voluntários e adotantes.
- `Vacina` — catálogo de vacinas.
- `VacinacaoAnimal` — histórico de aplicações em cada animal.
- `SolicitacaoAdocao` — pedidos, informações e etapas de análise.
- `Adocao` — formalização de solicitações aprovadas.
- `VisitaAcompanhamento` — registro de acompanhamento pós-adoção.
- `DocumentoUsuario` — arquivos e documentos vinculados aos usuários.

**[Visualizar o Diagrama de Classe — modelo atual](docs/Diagrama%20de%20Classe%20-%20Modelo%20Atual.md)** — apresenta atributos e relacionamentos dessas nove entidades.

**Entidade complementar:** o backend também possui `ConteudoSite`, anotada com `@Entity` e localizada no pacote `conteudo/`. Ela armazena configurações textuais editáveis do site, por meio dos campos `chave` e `valor`, na tabela `conteudo_site`. Assim, existem **dez classes JPA anotadas com `@Entity` no backend**, sendo nove do domínio de adoção e uma dedicada ao conteúdo do site. Essa entidade complementar não integra o diagrama das nove classes centrais porque pertence a um módulo distinto; isso não significa que esteja ausente da implementação.

O **[Diagrama de Classe original](docs/Diagrama%20de%20Classe.svg)** foi preservado. Ele reúne a proposta inicial em seis blocos conceituais: Abrigo, Animal, Vacinação do Animal, Usuário, Processo de Adoção e Acompanhamento Pós-Adoção. Esses blocos representam responsabilidades e **não correspondem a seis tabelas ou entidades JPA**.

Para compreender a evolução da modelagem, consulte também a [Atualização da Modelagem Conceitual](docs/Atualizacao-da-Modelagem.md), o [Mapeamento de Entidades JPA](docs/Mapeamento%20de%20Entidades%20JPA.md) e o [Dicionário de Dados](docs/Dicion%C3%A1rio%20de%20Dados.md). Esses documentos detalham as nove entidades principais; `ConteudoSite` é identificada aqui como módulo complementar.

## 📋 Regras de negócio consideradas

- Somente animais com status **DISPONIVEL** podem receber solicitações.
- Um adotante não pode manter solicitações ativas duplicadas para o mesmo animal.
- A análise e a decisão sobre solicitações dependem do perfil autorizado.
- A aprovação de uma solicitação deve tratar as demais solicitações ativas do mesmo animal.
- A adoção só pode ser formalizada após aprovação e assinatura do termo de responsabilidade.
- O limite de capacidade do abrigo deve ser respeitado.
- A próxima dose, quando informada, deve ser posterior à data de aplicação.
- O acesso a dados pessoais deve respeitar os princípios de privacidade e a LGPD.

> A versão integrada está na `main`. Testes completos em navegador, migrações versionadas, políticas de privacidade e endurecimento de segurança são necessários antes de qualquer uso público com dados reais.

## 🚀 Como baixar e executar no Windows

O AdotaPet pode ser acessado pelo [site público](https://adotapet-site.onrender.com/) sem instalação. Para executar **o sistema completo no próprio computador**, a opção recomendada é o **Docker Desktop**, que prepara a aplicação Java e o banco PostgreSQL. Não é necessário instalar Visual Studio Code, Java ou Maven separadamente nesse modo.

**Instalação resumida:**

1. Abra o [repositório](https://github.com/EloisaFazzio/Projeto_AdotaPet), selecione a branch `main` e clique em **Code → Download ZIP**.
2. Na pasta **Downloads** do Windows, extraia o ZIP. Entre na pasta extraída até encontrar `compose.yaml`, `pom.xml` e `.env.example`.
3. Na barra de endereço dessa pasta, digite `powershell` e pressione **Enter**. Confira a pasta com `dir compose.yaml`.
4. Com o Docker Desktop instalado e aberto, crie e abra o arquivo de configuração:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   Preencha os campos obrigatórios de banco, administrador e `JWT_SECRET` conforme o [passo a passo do guia](docs/HOMOLOGACAO_LOCAL.md#4-preparar-as-configurações-do-sistema). Mantenha `ADOTAPET_DEMO_SEED=true` para carregar o catálogo acadêmico de 16 animais com fotografias. Salve o arquivo.
5. **Antes de iniciar**, confira se a porta 8080 está disponível:

   ```powershell
   Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
   ```

   Se aparecer um processo na porta 8080, use o [guia de diagnóstico](docs/HOMOLOGACAO_LOCAL.md#51-verificar-se-a-porta-8080-está-livre-antes-de-iniciar) para identificá-lo e verificar se pode ser encerrado. Não interrompa programas desconhecidos.
6. No mesmo PowerShell, execute os comandos abaixo, um de cada vez:

   ```powershell
   docker compose -p adotapet-entrega2026 config --quiet
   docker compose -p adotapet-entrega2026 up --build -d
   docker compose -p adotapet-entrega2026 ps
   ```

   Se não houver erros, confirme a porta com `docker compose -p adotapet-entrega2026 port aplicacao 8080`. A aplicação deve estar publicada em `127.0.0.1:8080`. Estar em execução não garante, por si só, que o navegador já receba uma resposta.
7. Abra **http://localhost:8080** para visualizar o site e **http://localhost:8080/painel.html** para acessar o painel usando a conta administradora configurada no `.env`.

**Para encerrar sem excluir o banco local**, execute na pasta do projeto:

```powershell
docker compose -p adotapet-entrega2026 down
```

### O que está disponível na instalação local?

Uma instalação nova, com banco vazio e `ADOTAPET_DEMO_SEED=true`, carrega **16 animais acadêmicos com nomes, descrições, espécies, abrigos e fotografias do catálogo consultado em 29/11/2026**, além de registros fictícios para explorar o sistema. Não ocorre sincronização automática com o banco online, nem transferência de contas e dados pessoais. O catálogo publicado pode ser alterado após essa data.

**[Leia o Guia público de instalação, execução e verificação](docs/HOMOLOGACAO_LOCAL.md)** para instruções explicadas em mínimos detalhes, geração do `JWT_SECRET`, verificação da porta 8080, solução de erros e conferência dos animais. O guia é indicado especialmente para quem nunca utilizou PowerShell ou Docker.

### Opção para desenvolvedores: executar sem Docker

Com **JDK 17 e Maven 3.9+** instalados, é possível executar `mvn spring-boot:run` na raiz do projeto. Nesse modo, a aplicação utiliza por padrão um banco H2 em memória, e os registros não permanecem após encerrá-la. Para banco PostgreSQL persistente e catálogo demonstrativo, use o método recomendado com Docker.

## 🖥️ Interface web e integração

- **Site público oficial:** https://adotapet-site.onrender.com/
- **Painel da ONG online:** https://adotapet-site.onrender.com/painel.html
- **Swagger/OpenAPI:** disponível na aplicação Java ao executar localmente: http://localhost:8080/swagger-ui.html (não no site estático).
- **Execução local:** http://localhost:8080 (site), http://localhost:8080/painel.html (painel) e http://localhost:8080/swagger-ui.html (Swagger).
- A integração dos PRs #9, #14, #17, #10 e #15 foi incorporada à `main` pelo [PR #20](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/20).

## 📚 Documentação e Guia de Instalação

**Para conhecer o projeto:** acesse [o AdotaPet online no Render](https://adotapet-site.onrender.com/), consulte a [visão geral do projeto](docs/ENTREGA_ACADEMICA_v1.0.0.md) e o [acompanhamento da hospedagem](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/24). O frontend online acessa uma API Spring Boot separada e um banco PostgreSQL com dados fictícios; não é um serviço de adoção real homologado.


A documentação técnica, os diagramas, os registros de evolução e as instruções de instalação estão organizados na pasta [`docs/`](docs/).

- **[Diagrama de Classe — modelo atual](docs/Diagrama%20de%20Classe%20-%20Modelo%20Atual.md)** — versão detalhada com as nove entidades JPA e suas relações.
- **[Diagrama de Classe original](docs/Diagrama%20de%20Classe.svg)** — visão conceitual histórica em seis blocos, preservada sem alterações.
- **[Atualização da Modelagem](docs/Atualizacao-da-Modelagem.md)** — explica a evolução do diagrama original para as nove entidades da implementação atual.
- **[Mapeamento de Entidades JPA](docs/Mapeamento%20de%20Entidades%20JPA.md)** — entidades, tabelas, chaves e relacionamentos.
- **[Dicionário de Dados](docs/Dicion%C3%A1rio%20de%20Dados.md)** — campos, tipos, obrigatoriedade e restrições.
- **[Implementação full stack](docs/IMPLEMENTACAO_FULLSTACK.md)** — endpoints e etapas da API.
- **[Painel da ONG](docs/PAINEL_ONG.md)** — operações administrativas e limitações.
- **[Rastreabilidade e Swagger](docs/API_RASTREABILIDADE_E_SWAGGER.md)** — endpoints adicionais da matriz.
- **[Guia de instalação e verificação local](docs/HOMOLOGACAO_LOCAL.md)** — instruções detalhadas para qualquer pessoa iniciar o site completo com Docker Compose no Windows.
- **[Auditoria de arquivos e entrega](docs/AUDITORIA_FINAL.md)** — classificação de arquivos ativos, redundantes e possíveis resíduos.
- **[Acompanhamento das Issues](docs/TRIAGEM_ISSUES_ENTREGA.md)** — o que foi verificado, o que permanece aberto e os limites do protótipo acadêmico.
- **[Visão Geral do Projeto](docs/ENTREGA_ACADEMICA_v1.0.0.md)** — visão do sistema, histórico da versão e limitações conhecidas.

## 👩‍💻 Equipe

| Integrante | Função |
| --- | --- |
| Fabrício da Silva | Integrante |
| Eloisa Fazzio da Silva Rocha | Líder da equipe |
| Eric Eduardo Lange | Integrante |

## 🎓 Contexto acadêmico

Projeto Final — Etapa 1, do curso de **Engenharia de Software** do Centro Universitário Católica de Santa Catarina, em Jaraguá do Sul (2026).

---

Desenvolvido com o propósito de apoiar a adoção responsável e o bem-estar animal. 💚
