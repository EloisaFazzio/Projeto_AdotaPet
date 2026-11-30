# AdotaPet — Guia de homologação local (Windows)

Para executar o AdotaPet completo no Windows, utilizamos os arquivos da branch **`main`**. O projeto reúne frontend, backend Java, painel administrativo e banco PostgreSQL configurado localmente.

## 1. Requisitos

- Docker Desktop no Windows (com o comando `docker compose`)
- Git **opcional**, somente se optar por `git clone` em vez de baixar o ZIP
- Navegador atualizado

A configuração local usa **Java 17**, Spring Boot e **PostgreSQL 16** em contêineres. Não instale Java/Maven separadamente quando estiver apenas executando via Docker Compose.

## 2. Baixar e preparar o projeto

**Opção mais simples — baixar ZIP:** acesse https://github.com/EloisaFazzio/Projeto_AdotaPet, confira a branch **`main`**, clique em **Code → Download ZIP**, extraia o arquivo e abra a pasta extraída `Projeto_AdotaPet-main` (a pasta que contém `pom.xml` e `compose.yaml`).

**Como abrir essa pasta no PowerShell (Windows 11), sem precisar do VS Code:**

1. Após **Code → Download ZIP**, abra a pasta **Downloads** no Explorador de Arquivos do Windows.
2. Clique com o botão direito no arquivo `Projeto_AdotaPet-main.zip` e escolha **Extrair Tudo**. Entre na pasta extraída.
3. **Abra a pasta interna que contém os arquivos `pom.xml`, `compose.yaml` e `.env.example`.** Se houver duas pastas com o nome `Projeto_AdotaPet-main`, entre na segunda até encontrar esses arquivos.
4. Clique **uma vez na barra de endereço**, no topo do Explorador de Arquivos (onde aparece o caminho da pasta). Apague ou substitua o caminho digitando `powershell` e pressione **Enter**.
5. Uma janela do **Windows PowerShell** será aberta **já dentro da pasta correta**. Confirme executando `dir compose.yaml`: se o arquivo aparecer, pode continuar com os comandos abaixo. Se aparecer um erro de arquivo não encontrado, abra a pasta correta e repita.
6. **Não precisa abrir o projeto no Visual Studio Code** para executar com Docker.

Abra o PowerShell **dentro dessa pasta** e execute:

~~~powershell
Copy-Item .env.example .env
notepad .env
~~~

**Alternativa com Git (opcional):** `git clone https://github.com/EloisaFazzio/Projeto_AdotaPet.git` e `cd Projeto_AdotaPet`. Use sempre a branch `main` para esta entrega.

No arquivo **.env**, substitua os campos vazios:

- **DB_USER**: usuário local do PostgreSQL (pode permanecer adotapet).
- **DB_PASSWORD**: senha forte para o banco de dados.
- **ADOTAPET_ADMIN_EMAIL**: e-mail da conta administradora inicial.
- **ADOTAPET_ADMIN_PASSWORD**: senha com pelo menos 12 caracteres, diferente da senha do banco.
- **ADOTAPET_ADMIN_NAME**: nome da pessoa administradora.
- **JWT_SECRET**: pelo menos 32 bytes aleatórios codificados em Base64.

Para gerar o JWT_SECRET sem sites de terceiros, execute no PowerShell:

~~~powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
~~~

Copie o resultado para o campo JWT_SECRET do arquivo .env. O arquivo .env está incluído no .gitignore para não ser enviado ao GitHub.

**Demonstração pronta para avaliação:** mantenha `ADOTAPET_DEMO_SEED=true` no `.env` (já vem assim no `.env.example`). Essa opção ativa a carga fictícia no perfil `dev`, utilizado pelo Docker Compose local. Defina `false` para iniciar sem essa carga. A configuração fica assim:

~~~dotenv
ADOTAPET_DEMO_SEED=true
~~~

**Não é necessário cadastrar os dados abaixo manualmente.** Em um banco novo e vazio, a aplicação prepara abrigos, animais, vacinação, perfis fictícios, solicitações, adoção e acompanhamento. O professor só precisa configurar a conta ADMIN no `.env` e abrir o painel após iniciar os contêineres.

## 3. Iniciar o site

~~~powershell
docker compose up --build -d
docker compose logs -f aplicacao
~~~

Quando o servidor terminar de inicializar, acesse no navegador:

| Endereço | Função |
|---|---|
| http://localhost:8080 | Site público do AdotaPet |
| http://localhost:8080/painel.html | Painel da ONG |
| http://localhost:8080/swagger-ui.html | Documentação interativa da API (somente desenvolvimento) |

Faça login com as credenciais administrativas definidas no .env. Em seguida, clique em **Área da ONG** para abrir o painel.

**Contas para avaliação:** o administrador local utiliza exclusivamente as credenciais definidas pelo professor no `.env`. A carga fictícia cria um perfil VOLUNTARIO vinculado a um abrigo e quatro adotantes, mas com **senhas aleatórias não divulgadas**; essas contas servem para visualizar registros, não para login. Se o professor quiser testar a interface como VOLUNTARIO, o administrador poderá criar uma conta de teste com senha própria ou redefinir uma senha demonstrativa. Os logins apresentados no README para o site online **não são copiados** para o banco local.


**Primeira execução:** no Docker Compose, um banco PostgreSQL novo é automaticamente preenchido com **4 abrigos, 16 animais, 4 vacinas, exemplos de vacinação, 4 adotantes, um voluntário fictício vinculado, solicitações com diferentes status, uma adoção formalizada e uma visita de acompanhamento**. Todos os nomes e informações são fictícios. A carga é idempotente: reiniciar o projeto não duplica os registros. Não restaure backups privados durante a avaliação. Se o volume local já contiver dados, a carga evita sobrescrever os dados existentes; não apague o volume para refazer a demonstração sem antes salvar seus próprios registros.

## 4. Demonstração para o professor — sem cadastrar tudo do zero

Depois de iniciar com o Docker Compose e acessar o painel usando o ADMIN configurado no `.env`, o professor pode **explorar os registros já preparados**:

1. **Abrigos:** visualizar os quatro abrigos fictícios e suas capacidades.
2. **Equipe:** conferir o voluntário demonstrativo vinculado ao primeiro abrigo na área de usuários/abrigos.
3. **Animais:** visualizar 16 animais, incluindo disponíveis, em tratamento e adotado; conferir o catálogo público.
4. **Vacinação:** consultar quatro vacinas e aplicações já registradas com próximas doses.
5. **Adotantes:** conferir os quatro perfis fictícios criados para demonstrar solicitações.
6. **Solicitações:** visualizar exemplos pendentes, em análise, aprovados e rejeitados, além da triagem.
7. **Adoção:** consultar a adoção formalizada com termo fictício assinado.
8. **Visitas:** conferir a visita de acompanhamento vinculada à adoção.
9. **Relatórios:** visualizar os totais por situação e as adoções por período (há uma adoção fictícia recente).

**Importante:** estes são exemplos didáticos, **não uma cópia dos registros reais ou demonstrativos do banco online**. As imagens enviadas para o banco online também não são transferidas pelo GitHub. Os dados locais do professor ficam independentes. O administrador pode continuar criando e alterando registros para demonstrar as operações CRUD.

Para desativar o cenário automático, ajuste `ADOTAPET_DEMO_SEED=false` no `.env` antes de iniciar uma instalação nova. Essa configuração não remove dados já gravados no banco.

### Se os dados não aparecerem

1. Confirme que o projeto baixado é a versão mais recente da branch `main` e que `ADOTAPET_DEMO_SEED=true` está no arquivo `.env`.
2. Execute `docker compose ps` para verificar os contêineres e `docker compose logs --tail=120 aplicacao` para conferir a inicialização.
3. Se o banco local já contiver abrigos, animais ou solicitações, a carga automática **não será aplicada** para preservar os cadastros anteriores. Isso não representa falha.
4. Para visualizar o cenário pré-preenchido, utilize uma instalação nova e isolada. **Não apague o volume PostgreSQL existente**: `docker compose down -v` remove dados persistentes. Faça backup antes de qualquer operação que exclua volumes.

A carga local permite navegar pelos exemplos; **não reproduz automaticamente senhas demonstrativas nem imagens enviadas ao sistema online**. Para testar operações como VOLUNTARIO, cadastre uma conta local específica com senha privada pelo ADMIN.

## 5. Parar o ambiente sem perder os dados

~~~powershell
docker compose down
~~~

O Docker Compose mantém os cadastros no volume **dados_postgres**. **Atenção:** o comando docker compose down -v apaga esse volume e seus registros.

## 6. Alternativa sem Docker

Para desenvolvimento com Java 17 e Maven, configure uma conta administrativa local por variáveis de ambiente e execute:

~~~powershell
$env:ADOTAPET_ADMIN_EMAIL = "admin@exemplo.invalid"
$env:ADOTAPET_ADMIN_PASSWORD = "substitua-por-senha-forte"
mvn spring-boot:run
~~~

O exemplo de e-mail e a senha acima devem ser substituídos por valores exclusivos de teste. Por padrão, a aplicação usa **H2 em memória**, apagado quando o servidor reinicia. Para usar um PostgreSQL existente, configure DB_URL, DB_USER e DB_PASSWORD.

## 7. Testes automáticos

Na branch `main`, execute:

~~~powershell
mvn test
python scripts/smoke_fullstack.py
~~~

O script smoke_fullstack.py exige um servidor já iniciado em http://localhost:8080. As operações administrativas do script são executadas somente se as variáveis ADOTAPET_ADMIN_EMAIL e ADOTAPET_ADMIN_PASSWORD também estiverem disponíveis no terminal.

No GitHub Actions, a pipeline de homologação realiza os testes Maven e JavaScript e sobe o servidor para executar o teste HTTP com credenciais efêmeras geradas pela própria pipeline.

## 8. Testes automatizados de navegador

O repositório na `main` possui testes end-to-end com Playwright e Chromium. Eles verificam a página inicial, a navegação em tela pequena, o bloqueio do painel para visitantes e o fluxo de cadastro, solicitação e formalização de adoção pela interface.

Para executar no Windows, instale Node.js e npm, inicie o servidor Java e execute:

~~~powershell
npm install
npx playwright install chromium
npm run test:e2e
~~~

O teste completo de gestão usa as mesmas variáveis de ambiente do administrador de homologação (`ADOTAPET_ADMIN_EMAIL` e `ADOTAPET_ADMIN_PASSWORD`). Se essas variáveis não estiverem configuradas no terminal, apenas o cenário de gestão será ignorado; não use contas reais ou de produção.


## 9. Limitações importantes

Este ambiente **não é um deploy de produção**. Ainda faltam revisão LGPD, HTTPS na internet, migrações versionadas para PostgreSQL (o projeto usa ddl-auto=update no momento), limites de tentativas de login, testes em navegador com vários dispositivos, armazenamento seguro de fotos reais e avaliações de desempenho. Essas tarefas estão nas Issues #13 e #18. Não exponha a porta 8080 em uma rede pública sem essas medidas.
