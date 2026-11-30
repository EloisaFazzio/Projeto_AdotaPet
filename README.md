# AdotaPet 🐾

> Plataforma web para apoiar ONGs de proteção animal na gestão de abrigos, animais, vacinação e processos de adoção.

O **AdotaPet** é um projeto acadêmico de Engenharia de Software desenvolvido para centralizar informações e tornar o processo de adoção mais organizado, rastreável e seguro — do acolhimento do animal ao acompanhamento pós-adoção.

## 📌 Status do projeto

**Versão acadêmica:** [v1.0.0-academica](https://github.com/EloisaFazzio/Projeto_AdotaPet/releases/tag/v1.0.0-academica). Mantemos o código atualizado na branch **`main`**.

### 🌐 Site oficial online — acesso gratuito

**[Acessar o AdotaPet — site público oficial](https://adotapet-site.onrender.com/)**

O site público utiliza **Render Static Site** (gratuito, não hiberna), preservando a identidade visual AdotaPet. A API Java/Spring Boot permanece em outro serviço Render, com banco PostgreSQL no **Neon**. A página abre imediatamente; o catálogo e as ações que exigem API podem aguardar a inicialização do servidor gratuito. Os testes automatizados locais de login, solicitações, backend, frontend e instalação Docker foram aprovados. A autenticação das contas indicadas para avaliação deve ser confirmada no ambiente online. Para testar localmente, consulte o [guia de homologação](docs/HOMOLOGACAO_LOCAL.md).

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

## Acessos para avaliação acadêmica — administrador e voluntário

O painel possui perfis distintos para a avaliação dos fluxos de gestão. **A equipe forneceu as credenciais abaixo para constarem visivelmente no README**; elas são informações públicas neste repositório. Utilize **somente contas demonstrativas**, sem dados pessoais reais, e troque as senhas antes de utilizar o sistema fora da avaliação.

| Perfil | E-mail de acesso | Senha informada | O que avaliar |
| --- | --- | --- | --- |
| **Administrador (ADMIN)** | `administrador@gmail.com` | `973636363636` | Usuários, ONGs/abrigos, animais, vacinas, solicitações, adoções e relatórios. |
| **Voluntário (VOLUNTARIO)** | `zedapinga@gmail.com` | `12345678` | Animais da rede, dados da ONG vinculada, solicitações e checklist, vacinação e acompanhamento, conforme permissões. |

- **Site:** https://adotapet-site.onrender.com/
- **Painel:** https://adotapet-site.onrender.com/painel.html
- **Atenção:** esses e-mails e senhas foram **informados pela equipe**, mas seu funcionamento efetivo no ambiente online ainda precisa ser confirmado por login. A senha demonstrativa do voluntário atende ao mínimo atual de oito caracteres para novos cadastros.
- **Para executar no computador do professor:** o ZIP não inclui o banco de dados online nem contas já existentes. A conta ADMIN local é criada com os valores do `.env`. O Docker Compose cria uma demonstração fictícia pronta, incluindo voluntário vinculado a abrigo; contas adicionais utilizam senhas aleatórias e não são acessos compartilhados. Para entrar como voluntário, crie uma conta de teste com senha própria.
- **Segurança:** estas credenciais estão publicadas por escolha da equipe para demonstração. Qualquer pessoa que leia o README poderá tentar utilizá-las. Não reutilize essas senhas em outras contas e altere-as após a avaliação.

## 🧰 Tecnologias

**Hospedagem online:** Render Static Site gratuito (frontend) + Render Free (Spring Boot/Java 17, backend) + Neon Free (PostgreSQL). O GitHub Pages mantém apenas um encaminhamento do endereço anterior para o site oficial, via [`site-demo/`](site-demo/).


- **Java 17**
- **Spring Boot 3.3.5**
- **Spring Data JPA / Hibernate**
- **Maven**
- **Docker Desktop / Docker Compose** para homologação com PostgreSQL
- **HTML, CSS e JavaScript** no site público e no painel da ONG
- **H2** para execução local por padrão
- **PostgreSQL** para ambiente configurado, incluindo Supabase
- **Bean Validation**
- **JUnit / Spring Boot Test** para testes

## 🏗️ Estrutura do projeto

```text
src/
└── main/
    ├── java/br/edu/catolicasc/adotapet/
    │   ├── AdotaPetApplication.java
    │   ├── model/
    │   │   └── enums/
    │   ├── repository/
    │   ├── api/
    │   └── security/
    └── resources/
        ├── application.properties
        └── static/
            ├── index.html
            ├── app.js
            ├── styles.css
            ├── painel.html
            ├── painel.js
            └── painel.css
docs/
pom.xml
README.md
```

### Modelo de domínio

O resumo abaixo apresenta as **sete entidades centrais** utilizadas no cadastro e no processo de adoção:

- `Usuario`
- `Abrigo`
- `Animal`
- `Vacina`
- `VacinacaoAnimal`
- `SolicitacaoAdocao`
- `Adocao`

O acompanhamento pós-adoção também existe na implementação, mas foi omitido desta **lista resumida do README**, conforme a apresentação desejada. Para o mapeamento JPA completo e fiel ao código, consulte a [documentação técnica](docs/Mapeamento%20de%20Entidades%20JPA.md).

O diagrama agrupa visualmente as responsabilidades em seis blocos conceituais: **Abrigo**, **Animal**, **Vacinação do Animal**, **Usuário**, **Processo de Adoção** e **Acompanhamento Pós-Adoção**.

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

## 🚀 Como executar localmente

**Recomendado no Windows:** [Guia com Docker Compose, PostgreSQL e conta administradora](docs/HOMOLOGACAO_LOCAL.md). Para começar, crie seu arquivo `.env` a partir de `.env.example`, configure credenciais privadas e execute `docker compose up --build -d` na branch `main`.

### Pré-requisitos

- JDK **17**
- Maven **3.9 ou superior** (para execução fora dos contêineres)
- Docker Desktop com Docker Compose (para a instalação recomendada com PostgreSQL)

Confira as instalações:

```bash
java -version
mvn -version
```

Na raiz do projeto, para executar **sem Docker**, use:

```powershell
mvn spring-boot:run
```

Por padrão, a aplicação utiliza um banco **H2 em memória** no modo de compatibilidade com PostgreSQL. A configuração é definida em `src/main/resources/application.properties`. Nesse modo, os cadastros não são preservados após encerrar a aplicação. Para testar com dados persistentes e conta administradora, utilize o procedimento com Docker Compose e `.env` descrito no [guia de homologação](docs/HOMOLOGACAO_LOCAL.md).

### Usar PostgreSQL ou Supabase

Configure as variáveis de ambiente antes de iniciar a aplicação:

| Variável | Descrição |
| --- | --- |
| `DB_URL` | URL JDBC do banco PostgreSQL |
| `DB_USER` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |

Exemplo de formato para `DB_URL`:

```text
jdbc:postgresql://<host>:5432/<database>
```


**Versão integrada para avaliação:** o frontend e o backend atualizados estão na branch `main` após a integração do [PR #28](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/28). Foram aprovados testes Java, frontend, homologação HTTP/navegador e uma [instalação limpa com Docker Compose + PostgreSQL](https://github.com/EloisaFazzio/Projeto_AdotaPet/actions/workflows/instalacao-docker.yml). Para reproduzir localmente, siga as instruções abaixo. A instalação local utiliza banco próprio e **não** copia dados nem senhas do ambiente online. Recomenda-se repetir a verificação no computador do avaliador.

## ✅ Baixar e executar o AdotaPet do GitHub (Windows)

Qualquer pessoa pode baixar o **código-fonte completo** da branch `main` para estudar e executar o projeto localmente. O download inclui frontend, backend Spring Boot, testes e documentação. **Não inclui os registros de um banco PostgreSQL já utilizado, credenciais ou arquivos privados**: cada pessoa inicia seu próprio ambiente.

### Instalação recomendada — Docker Desktop

1. Acesse [o repositório no GitHub](https://github.com/EloisaFazzio/Projeto_AdotaPet), selecione a branch `main` e clique em **Code → Download ZIP**.
2. Extraia o ZIP e **abra a pasta que contém `pom.xml`, `compose.yaml` e `.env.example`**. Algumas extrações criam uma pasta `Projeto_AdotaPet-main` dentro de outra.
3. Abra o PowerShell nessa pasta seguindo o passo a passo logo abaixo e crie seu arquivo local de configuração:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

**Como abrir essa pasta no PowerShell (Windows 11), sem precisar do VS Code:**

1. Após **Code → Download ZIP**, abra a pasta **Downloads** no Explorador de Arquivos do Windows.
2. Clique com o botão direito no arquivo `Projeto_AdotaPet-main.zip` e escolha **Extrair Tudo**. Entre na pasta extraída.
3. **Abra a pasta interna que contém os arquivos `pom.xml`, `compose.yaml` e `.env.example`.** Se houver duas pastas com o nome `Projeto_AdotaPet-main`, entre na segunda até encontrar esses arquivos.
4. Clique **uma vez na barra de endereço**, no topo do Explorador de Arquivos (onde aparece o caminho da pasta). Apague ou substitua o caminho digitando `powershell` e pressione **Enter**.
5. Uma janela do **Windows PowerShell** será aberta **já dentro da pasta correta**. Confirme executando `dir compose.yaml`: se o arquivo aparecer, pode continuar com os comandos abaixo. Se aparecer um erro de arquivo não encontrado, abra a pasta correta e repita.
6. **Não precisa abrir o projeto no Visual Studio Code** para executar com Docker.

4. Preencha `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `ADOTAPET_ADMIN_EMAIL`, `ADOTAPET_ADMIN_PASSWORD` e, se desejar, `ADOTAPET_ADMIN_NAME` com **valores próprios e privados**. Para visualizar o projeto com cadastros fictícios prontos, **mantenha `ADOTAPET_DEMO_SEED=true` no `.env`** (valor sugerido no `.env.example`). O [guia de homologação](docs/HOMOLOGACAO_LOCAL.md) explica como gerar o segredo JWT e as exigências das credenciais.
5. Abra o Docker Desktop e, no PowerShell, execute:

   ```powershell
   docker compose up --build -d
   docker compose logs -f aplicacao
   ```

6. Quando a aplicação iniciar, acesse **http://localhost:8080** (site) ou **http://localhost:8080/painel.html** (painel administrativo). Use as credenciais de administrador criadas no `.env`. Para encerrar a visualização dos logs, pressione **Ctrl+C**; os contêineres continuam em execução.

**Banco de dados e catálogo preparados para o professor:** o Docker Compose cria um PostgreSQL independente e, em um banco novo, preenche automaticamente o `DemoDataBootstrap` no perfil `dev`, com **4 abrigos, 16 animais, vacinas, aplicações, usuários fictícios, solicitações em diferentes etapas, uma adoção e uma visita de acompanhamento**. Basta entrar no painel como ADMIN (credenciais definidas no `.env`) para explorar as funcionalidades, sem cadastrar tudo do zero. Os registros são **fictícios** e não copiam dados, fotografias enviadas ou senhas do banco online. Para iniciar sem dados fictícios, ajuste `ADOTAPET_DEMO_SEED=false` no `.env`. A carga não sobrescreve dados existentes. Consulte o [guia de homologação](docs/HOMOLOGACAO_LOCAL.md).

**Roteiro de visualização para o professor (sem cadastramento inicial):** depois de entrar com ADMIN no painel, visite **Abrigos → Usuários/Equipe → Animais → Vacinas/Vacinações → Solicitações → Adoções → Relatórios**. O cenário demonstrativo também contém uma visita de acompanhamento. No catálogo público, visualize os animais disponíveis. Os dados são criados **somente quando o banco local está vazio**. Se uma instalação anterior já contém cadastros, mantê-los é mais seguro do que apagar volumes; para uma avaliação com dados demonstrativos, use uma instalação local nova e isolada. **Não utilize `docker compose down -v` em um banco com dados que queira preservar.** Veja o [roteiro detalhado no guia de homologação](docs/HOMOLOGACAO_LOCAL.md#4-demonstração-para-o-professor--sem-cadastrar-tudo-do-zero).

**Porta utilizada:** `8080` é a porta padrão do projeto. Não é necessário configurar portas alternativas ou restaurar backups para uma instalação normal. Se a porta `8080` já estiver ocupada por outra instalação, pare a aplicação anterior antes de iniciar a cópia — não execute as duas instâncias simultaneamente na mesma porta.

**Testes automatizados:** com Java 17 e Maven instalados no computador, execute `mvn test` na raiz do projeto. Os testes também são verificados pelo GitHub Actions.


> **Distinção importante:** o endereço público https://adotapet-site.onrender.com/ é um frontend estático separado da API Java/Spring Boot hospedada no Render e do PostgreSQL no Neon. O antigo GitHub Pages encaminha para o site público. É um **protótipo acadêmico com dados fictícios**, não homologado para adoções reais nem para tratamento de dados pessoais de produção.

## 🖥️ Interface web e integração

- **Site público oficial:** https://adotapet-site.onrender.com/
- **Painel da ONG online:** https://adotapet-site.onrender.com/painel.html
- **Swagger/OpenAPI:** disponível na aplicação Java ao executar localmente: http://localhost:8080/swagger-ui.html (não no site estático).
- **Execução local:** http://localhost:8080 (site), http://localhost:8080/painel.html (painel) e http://localhost:8080/swagger-ui.html (Swagger).
- A integração dos PRs #9, #14, #17, #10 e #15 foi incorporada à `main` pelo [PR #20](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/20).

## 📚 Documentação

**Para avaliação:** acesse [o AdotaPet online no Render](https://adotapet-site.onrender.com/), consulte a [entrega acadêmica](docs/ENTREGA_ACADEMICA_v1.0.0.md) e o [acompanhamento da hospedagem](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/24). O frontend online acessa uma API Spring Boot separada e um banco PostgreSQL com dados fictícios; não é um serviço de adoção real homologado.


A documentação acadêmica da Etapa 1 está organizada na pasta [`docs/`](docs/).

- **[Diagrama de Classe](docs/Diagrama%20de%20Classe.svg)** — visão conceitual das principais responsabilidades do domínio.
- **[Atualização da Modelagem](docs/Atualizacao-da-Modelagem.md)** — explica os agrupamentos do diagrama e sua compatibilidade com o modelo persistente.
- **[Mapeamento de Entidades JPA](docs/Mapeamento%20de%20Entidades%20JPA.md)** — entidades, tabelas, chaves e relacionamentos.
- **[Dicionário de Dados](docs/Dicion%C3%A1rio%20de%20Dados.md)** — campos, tipos, obrigatoriedade e restrições.
- **[Implementação full stack](docs/IMPLEMENTACAO_FULLSTACK.md)** — endpoints e etapas da API.
- **[Painel da ONG](docs/PAINEL_ONG.md)** — operações administrativas e limitações.
- **[Rastreabilidade e Swagger](docs/API_RASTREABILIDADE_E_SWAGGER.md)** — endpoints adicionais da matriz.
- **[Homologação local](docs/HOMOLOGACAO_LOCAL.md)** — como iniciar o site completo com Docker Compose no Windows.
- **[Auditoria de arquivos e entrega](docs/AUDITORIA_FINAL.md)** — classificação de arquivos ativos, redundantes e possíveis resíduos.
- **[Triagem das Issues da entrega](docs/TRIAGEM_ISSUES_ENTREGA.md)** — o que foi verificado, o que permanece aberto e os limites do protótipo acadêmico.
- **[Marco da entrega acadêmica v1.0.0](docs/ENTREGA_ACADEMICA_v1.0.0.md)** — resumo da versão, critérios atendidos e limitações. O PDF acadêmico da Etapa 1 foi entregue separadamente e ainda não está versionado neste repositório.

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
