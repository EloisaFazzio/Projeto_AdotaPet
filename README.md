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
- **Para executar no computador do professor:** a conta ADMIN local é criada com os valores escolhidos no `.env`. O Docker Compose carrega o catálogo acadêmico com os nomes e as fotografias originais dos 16 animais. Um voluntário fictício é incluído sem senha pública; para testar o acesso VOLUNTARIO, crie um usuário local de teste com senha própria. As credenciais do site online não são transferidas para a instalação.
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

### Instalação recomendada — Docker Desktop (passo a passo)

**Não é necessário abrir o VS Code nem instalar Java 17 separadamente.** Você precisa de **Docker Desktop aberto** e de um navegador (Chrome ou Edge). O Docker prepara o Java e o PostgreSQL dentro dos contêineres.

**Passo 1 — Baixar o projeto.** Abra [o repositório no GitHub](https://github.com/EloisaFazzio/Projeto_AdotaPet), confira que a branch selecionada é **`main`**, clique em **Code → Download ZIP** e aguarde o arquivo chegar à pasta **Downloads**.

**Passo 2 — Extrair o ZIP.** No Explorador de Arquivos do Windows, entre em **Downloads**, clique com o botão direito no ZIP e escolha **Extrair Tudo → Extrair**. Abra a pasta extraída até localizar os arquivos **`pom.xml`, `compose.yaml` e `.env.example`**. Se houver uma pasta com o mesmo nome dentro de outra, entre na mais interna até encontrar os três arquivos. **Não execute o projeto diretamente de dentro do ZIP.**

**Passo 3 — Abrir o PowerShell na pasta correta.**

1. Com a pasta contendo os três arquivos aberta no Explorador de Arquivos, clique na **barra de endereço no topo da janela**, onde aparece o caminho da pasta.
2. Digite `powershell` e pressione **Enter**. O terminal será aberto na pasta correta.
3. No PowerShell, digite `dir compose.yaml` e pressione **Enter**. O nome do arquivo deve aparecer na tela. Caso contrário, volte ao Explorador e encontre a pasta correta.
4. Todos os comandos seguintes devem ser digitados nesse PowerShell. **Não precisa abrir o VS Code.**

**Passo 4 — Criar o arquivo de configuração.** Digite os dois comandos abaixo, um por vez, pressionando **Enter** após cada um:

```powershell
Copy-Item .env.example .env
notepad .env
```

No Bloco de Notas aberto, preencha `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `ADOTAPET_ADMIN_EMAIL`, `ADOTAPET_ADMIN_PASSWORD` (mínimo de 12 caracteres) e `ADOTAPET_ADMIN_NAME`. Use credenciais particulares para essa instalação, **sem publicá-las**. O [guia de homologação](docs/HOMOLOGACAO_LOCAL.md#4-preparar-as-configurações-do-sistema) ensina, comando por comando, como gerar o `JWT_SECRET` com segurança.

Para carregar automaticamente os animais e as fotos que aparecem no site publicado, mantenha a linha abaixo no `.env`:

```dotenv
ADOTAPET_DEMO_SEED=true
```

Salve o arquivo no Bloco de Notas com **Ctrl+S** e feche a janela.

**Passo 4.1 — Conferir a porta 8080 antes de iniciar (Windows).** No **mesmo PowerShell**, execute:

```powershell
Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

- Se o **primeiro comando não mostrar resultados**, nenhum processo TCP foi identificado escutando na porta 8080 naquele instante. Você pode prosseguir; o Docker ainda confirmará se conseguiu reservar a porta na inicialização.
- Se mostrar uma linha, copie o número da coluna **`OwningProcess`** (PID) e execute `Get-Process -Id NUMERO_DO_PID` (trocando pelo PID exibido). Confira também a lista do **`docker ps`**: procure `8080->8080` ou `127.0.0.1:8080->8080` na coluna de portas.
- **Se for um contêiner antigo do AdotaPet**, abra a pasta daquela instalação e use `docker compose down` (sem `-v`), **ou** pare exclusivamente o contêiner identificado com `docker stop NOME_DO_CONTAINER`. Se for outro programa, feche-o pelo próprio aplicativo depois de confirmar sua identidade. **Não encerre processos desconhecidos**, nem apague volumes ou bancos.
- Se você não identificar o ocupante, consulte [o diagnóstico detalhado no guia](docs/HOMOLOGACAO_LOCAL.md#51-verificar-se-a-porta-8080-está-livre-antes-de-iniciar).

**A configuração da porta já está feita no arquivo `compose.yaml`:** a linha `127.0.0.1:8080:8080` informa que o site ficará acessível em `http://localhost:8080`, somente neste computador. Não é necessário criar uma configuração de porta no `.env`.

**Passo 5 — Iniciar o Docker.** Abra o **Docker Desktop**, confira que está funcionando, volte ao PowerShell da pasta do projeto e execute:

```powershell
docker compose -p adotapet-entrega2026 up --build -d
docker compose -p adotapet-entrega2026 ps
```

Na primeira vez, o Docker precisa preparar os contêineres. Ao terminar, o segundo comando deve mostrar os serviços `banco` e `aplicacao` em execução. **Confirme a porta usada pela aplicação** com:

```powershell
docker compose -p adotapet-entrega2026 port aplicacao 8080
```

**Resultado esperado:** `127.0.0.1:8080` (ou formato equivalente com a porta `8080`). Esse comando só confirma o mapeamento; para verificar que o site responde, abra `http://localhost:8080` no navegador. Caso o Docker apresente `port is already allocated` ou `bind: address already in use`, a 8080 ainda está ocupada: volte ao passo 4.1. Para investigar outros erros, execute `docker compose -p adotapet-entrega2026 logs --tail=120 aplicacao`.

**Passo 6 — Abrir no navegador.** Acesse **http://localhost:8080** para visualizar os animais e **http://localhost:8080/painel.html** para entrar no painel. Faça login com o administrador criado no arquivo `.env`.

### O que aparece pronto para o professor

Na primeira execução **com um banco local vazio**, a instalação prepara **os 16 animais que aparecem no site acadêmico online**, preservando os nomes, histórias, espécies, abrigos e arquivos de foto que estão versionados no repositório:

- **Animais:** Butterfly Paraguaia, Zé do Caixão, Nazaré, Botox, Credosvaldo, Zeca Padoguinho, Fiapo, Pinga, Vendida, Batmiau, Ximico e Ximiquinho, Sol, Chiquinha, Viagra, Banguela e Piolho Negão.
- **Abrigos:** os quatro abrigos acadêmicos Lar Amigo Jaraguá, Patas de Schroeder, Rede Animal Guaramirim e Cuidado em Corupá.
- **Vacinação:** as três vacinas do catálogo acadêmico e o registro de vacinação demonstrativo da Pinga.
- **Solicitações:** dois registros de exemplo, uma solicitação rejeitada e outra em análise, sem expor dados pessoais dos adotantes online.

**É a reprodução do catálogo acadêmico consultado em 29/11/2026, não uma sincronização ao vivo.** O site pode mudar depois dessa data. O banco local não traz as credenciais privadas, informações pessoais ou atividades futuras do ambiente online. Para visualizar mais etapas de adoção, o professor poderá usar a interface com dados fictícios.

**Se ainda aparecerem os nomes antigos:** o Docker pode estar preservando um volume de banco de outra instalação, mesmo depois de descartar o ZIP. Por isso, o comando acima usa o projeto isolado `adotapet-entrega2026`, criando um volume próprio na primeira execução, sem apagar o anterior. A carga automática **não modifica bancos que já possuam animais, abrigos ou solicitações**. Se a porta 8080 já estiver ocupada por outra cópia do AdotaPet, encerre somente os contêineres da cópia antiga, com `docker compose down` executado na pasta antiga (sem `-v`), ou identifique-os com `docker ps`. Para testar sem perder dados anteriores, siga a seção [“O site abre, mas o catálogo está vazio ou mostra nomes antigos”](docs/HOMOLOGACAO_LOCAL.md#d-o-site-abre-mas-o-catálogo-está-vazio-ou-mostra-nomes-antigos), que mostra como iniciar o projeto com um banco isolado. **Não use `docker compose down -v` sem backup**, pois isso pode apagar dados salvos.

**Encerramento seguro:** na pasta do projeto, execute `docker compose down` para parar os serviços, mantendo os dados locais. Para encerrar esta instalação, execute `docker compose -p adotapet-entrega2026 down`. Se usou outro nome isolado, informe exatamente o nome utilizado.

**Guia completo:** para todas as etapas, imagens originais, conferência, diagnóstico de erros e uso do PowerShell, consulte o [Guia de homologação local do AdotaPet](docs/HOMOLOGACAO_LOCAL.md).

**Porta utilizada:** a configuração `127.0.0.1:8080:8080` do `compose.yaml` fixa o acesso local na porta **8080**. Siga a verificação **antes de iniciar** (passo 4.1) e confira o mapeamento **depois de iniciar** (passo 5). O GitHub não consegue garantir antecipadamente que essa porta está livre no computador do avaliador; a verificação deve ser feita em **cada computador**, porque a disponibilidade depende dos programas locais. Se ocupada, identifique e pare somente a instalação anterior, sem apagar os dados.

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
