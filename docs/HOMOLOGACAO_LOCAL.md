# AdotaPet — Guia completo de instalação e apresentação (Windows)

Este guia ensina a executar, do começo ao fim, a versão acadêmica do **AdotaPet** em um computador Windows 11. Não é necessário saber programar: siga os passos na ordem e confira o resultado de cada um. O objetivo é que o avaliador encontre o catálogo demonstrativo **com os mesmos nomes, descrições, espécies, abrigos e fotografias dos 16 animais presentes no site online na data da preparação da entrega**, em vez de um catálogo de animais inventados.

> **Ambientes separados:** a instalação local utiliza seu próprio banco de dados. Os dados acadêmicos do site online são reproduzidos pela carga demonstrativa versionada, não por uma conexão ao banco online. Contas, senhas, solicitações pessoais e outras alterações feitas no site online não são sincronizadas automaticamente.

## 1. O que instalar antes

| Item | Precisa instalar? | Para que serve? |
|---|---|---|
| **Docker Desktop** | **Sim** | Executa o servidor Java e o banco PostgreSQL sem instalação manual de Java ou banco |
| **Google Chrome ou Microsoft Edge** | **Sim** | Abre o site e o painel administrativo |
| **Visual Studio Code** | Não | É apenas um editor de código, desnecessário para visualizar o projeto |
| **Java 17 e Maven** | Não, se usar Docker | Já são utilizados dentro do ambiente preparado pelo projeto |
| **Git** | Não | O projeto pode ser baixado como arquivo ZIP |

**1.1.** Instale e abra o **Docker Desktop**. Aguarde a tela indicar que o mecanismo (engine) está funcionando. Não feche o Docker Desktop durante o teste.

**1.2.** Abra o navegador de sua preferência. Não é necessário abrir Visual Studio Code.

**1.3.** Se o Windows exigir o reinício do computador após instalar o Docker, reinicie e abra o Docker Desktop novamente.

## 2. Baixar a versão correta do GitHub

**2.1.** Abra o endereço do repositório: https://github.com/EloisaFazzio/Projeto_AdotaPet

**2.2.** Na página principal, confirme que o seletor de branch mostra **`main`**.

**2.3.** Clique no botão **Code** e depois em **Download ZIP**. O navegador baixará um arquivo compactado, normalmente chamado `Projeto_AdotaPet-main.zip`.

**2.4.** Abra o **Explorador de Arquivos do Windows** (ícone de pasta, na barra de tarefas).

**2.5.** No painel esquerdo, clique em **Downloads**. Localize o ZIP que acabou de baixar.

**2.6.** Clique com o botão direito no ZIP, escolha **Extrair Tudo...** e confirme em **Extrair**. Não execute os comandos diretamente dentro do ZIP.

**2.7.** Abra a pasta extraída. Se houver outra pasta `Projeto_AdotaPet-main` dentro dela, abra também essa pasta.

**2.8.** Verifique que consegue localizar os três arquivos abaixo **juntos na mesma pasta**:

- `pom.xml`
- `compose.yaml`
- `.env.example`

Se não encontrar esses arquivos, você provavelmente está na pasta errada. Navegue até a pasta que os contém.

## 3. Abrir o PowerShell dentro da pasta do projeto

**3.1.** Com a pasta correta aberta no **Explorador de Arquivos**, encontre a **barra de endereço**, na parte superior da janela (onde aparece o caminho da pasta).

**3.2.** Clique **uma vez** na barra de endereço para selecionar o caminho.

**3.3.** Digite exatamente:

~~~text
powershell
~~~

**3.4.** Pressione **Enter** no teclado. Uma janela azul ou escura do **PowerShell** será aberta já apontando para a pasta do AdotaPet.

**3.5.** Digite o comando abaixo e pressione **Enter**:

~~~powershell
dir compose.yaml
~~~

**Resultado esperado:** o PowerShell mostra um arquivo chamado `compose.yaml`. Isso confirma que você está no lugar certo. Caso apareça "não foi possível localizar" ou "não existe", feche a janela, abra a pasta correta e repita as etapas 3.1 a 3.5.

> **Dica:** todos os comandos a seguir devem ser digitados nessa janela do PowerShell. Após cada comando, pressione Enter. Não copie a palavra `powershell` que aparece acima de alguns blocos de código: copie apenas o texto dentro do bloco.

## 4. Preparar as configurações do sistema

O projeto precisa de um arquivo local chamado **`.env`**, que contém as configurações e as senhas escolhidas pelo avaliador.

**4.1.** No PowerShell aberto na pasta correta, digite:

~~~powershell
Copy-Item .env.example .env
~~~

**Resultado esperado:** o comando termina sem mensagem de erro. O arquivo `.env` foi criado a partir do modelo do projeto.

**4.2.** Abra esse arquivo no Bloco de Notas:

~~~powershell
notepad .env
~~~

**4.3.** No Bloco de Notas, preencha os campos abaixo com valores escolhidos **somente para esta instalação local**:

| Campo | O que escrever |
|---|---|
| `DB_USER` | Mantenha `adotapet` |
| `DB_PASSWORD` | Crie uma senha forte e exclusiva para o banco local |
| `ADOTAPET_ADMIN_EMAIL` | Escreva um e-mail de demonstração que você utilizará para entrar como administrador |
| `ADOTAPET_ADMIN_PASSWORD` | Crie uma senha de administrador com **pelo menos 12 caracteres**, diferente da senha do banco |
| `ADOTAPET_ADMIN_NAME` | Escreva o nome de demonstração do administrador |
| `JWT_SECRET` | Gere o segredo aleatório no próximo passo |
| `ADOTAPET_DEMO_SEED` | Mantenha **`true`** para carregar o catálogo de animais com as fotos originais |

**4.4.** Para gerar o segredo `JWT_SECRET`, volte ao PowerShell e execute:

~~~powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
~~~

O comando final exibirá uma sequência de letras, números e símbolos. **Copie somente essa sequência** e cole depois do sinal de igual na linha `JWT_SECRET=` do arquivo `.env`.

**4.5.** Confira que a opção da demonstração está presente:

~~~dotenv
ADOTAPET_DEMO_SEED=true
~~~

**4.6.** No Bloco de Notas, clique em **Arquivo → Salvar** (ou pressione **Ctrl+S**) e feche o editor.

**4.7.** Não envie o conteúdo do `.env` por e-mail e não o adicione ao GitHub: ele contém senhas particulares da instalação.

## 5. Iniciar o AdotaPet com Docker

**5.1.** Confirme que o Docker Desktop está aberto e funcionando.

**5.2.** Volte para a janela do PowerShell, ainda na pasta que contém `compose.yaml`.

**Por que usar `-p adotapet-entrega2026`?** Essa opção dá um nome próprio à instalação da entrega e cria um banco PostgreSQL separado do Docker anterior. Assim, a instalação nova começa vazia e carrega os animais originais com as fotos. **Não apaga o banco antigo.**

**5.3.** Execute o comando abaixo:

~~~powershell
docker compose -p adotapet-entrega2026 up --build -d
~~~

O Docker preparará o programa e o banco de dados. Na primeira execução, poderá baixar imagens e compilar o Java. Aguarde o comando terminar e retornar ao prompt do PowerShell; não feche o computador durante a preparação.

**5.4.** Confira se os serviços iniciaram:

~~~powershell
docker compose -p adotapet-entrega2026 ps
~~~

**Resultado esperado:** os serviços `banco` e `aplicacao` aparecem em execução. O banco deve ficar saudável (`healthy`).

**5.5.** Se a aplicação não aparecer em execução ou se não abrir no navegador, consulte as últimas mensagens:

~~~powershell
docker compose -p adotapet-entrega2026 logs --tail=120 aplicacao
~~~

Se houver erro, leia a seção 8 antes de tentar apagar qualquer coisa.

## 6. Abrir o site e entrar no painel

**6.1.** Abra o Chrome ou Edge e digite na barra de endereço:

| Endereço | O que será mostrado |
|---|---|
| http://localhost:8080 | Site público do AdotaPet, com catálogo de animais |
| http://localhost:8080/painel.html | Painel da equipe e do administrador |
| http://localhost:8080/swagger-ui.html | Documentação técnica da API, disponível no perfil de desenvolvimento |

**6.2.** No painel, escolha a opção de login e entre com o **e-mail e a senha de administrador que você escreveu no `.env`**. Não confunda esse acesso local com as credenciais utilizadas no site publicado na internet.

**6.3.** Depois de entrar, navegue pelo menu lateral para conhecer as seções.

## 7. O que o avaliador encontrará pronto

Em uma **instalação nova com banco vazio**, a carga do projeto deverá disponibilizar:

| Área | Conteúdo preparado |
|---|---|
| **Abrigos** | Lar Amigo Jaraguá, Patas de Schroeder, Rede Animal Guaramirim e Cuidado em Corupá (nomes de demonstração precedidos por `DEMO —`) |
| **Animais** | **16 animais com os mesmos nomes, espécies, histórias e fotografias** versionados conforme o catálogo online de 29/11/2026 |
| **Vacinas** | Três tipos cadastrados no catálogo online e a aplicação demonstrativa associada à Pinga |
| **Equipe** | Um voluntário de demonstração vinculado a um abrigo, com senha aleatória não divulgada |
| **Solicitações** | Dois exemplos sem dados pessoais de terceiros, nos estados rejeitada e em análise |

**Exemplos de nomes que devem aparecer:** Butterfly Paraguaia, Zé do Caixão, Nazaré, Botox, Credosvaldo, Zeca Padoguinho, Fiapo, Pinga, Vendida, Batmiau, Ximico e Ximiquinho, Sol, Chiquinha, Viagra, Banguela e Piolho Negão.

**Importante:** todos os **16 animais continuam DISPONÍVEIS** no cenário inicial, como no catálogo consultado. O sistema permite demonstrar novas solicitações, análises, adoções, visitas e relatórios, mas **não inventa uma adoção concluída que não existia no catálogo online**. Para testar um processo completo, use os formulários da interface e dados fictícios. As contas de adotante e voluntário adicionadas no banco local não têm senhas públicas; se quiser testar esses perfis, crie um novo usuário de teste com senha escolhida por você.

As fotografias dos 16 animais são carregadas dos arquivos do próprio repositório e gravadas no catálogo local. Isso **não exige conexão ao banco online**. Os nomes, histórias e fotos referem-se ao material acadêmico da data indicada; modificações posteriores feitas no site online não aparecem automaticamente no ZIP baixado anteriormente.

## 8. Solução de problemas sem perder os dados

### A. O PowerShell não encontra `compose.yaml`

Você abriu o PowerShell na pasta errada. Volte ao Explorador, procure a pasta contendo `compose.yaml`, clique na barra de endereço, digite `powershell` e repita o teste `dir compose.yaml`.

### B. O comando `docker` não é reconhecido

Confira se o Docker Desktop está instalado, aberto e funcionando. Feche e reabra o PowerShell depois de instalar o Docker Desktop.

### C. A porta 8080 está ocupada

Isso significa que outro programa ou contêiner já está utilizando essa porta **nesse computador**. Para descobrir qual processo a utiliza:

~~~powershell
netstat -ano | findstr :8080
docker ps
~~~

Identifique o processo ou contêiner antes de interrompê-lo. Para parar uma **instalação anterior do AdotaPet**, abra a pasta daquela instalação e execute `docker compose down`. Não interrompa processos desconhecidos.

### D. O site abre, mas o catálogo está vazio ou mostra nomes antigos

- Confirme que você baixou novamente o ZIP da branch `main`, depois da atualização do catálogo.
- Confira `ADOTAPET_DEMO_SEED=true` no arquivo `.env`.
- Execute `docker compose up --build -d` a partir da pasta correta.
- **Se o banco local já possuía animais, abrigos ou solicitações, a carga automática não substitui esses dados.** Descartar uma pasta ZIP não remove os volumes existentes do Docker.
- Para testar o cenário novo sem afetar a instalação anterior, use um ambiente Docker isolado com um nome de projeto diferente. Exemplo de comando no PowerShell da pasta **nova**, com a mesma configuração do `.env`:

~~~powershell
docker compose -p adotapet-avaliacao up --build -d
~~~

**Atenção:** o comando padrão deste guia já usa `-p adotapet-entrega2026` para isolar o banco novo. Se uma instalação antiga continuar usando a porta 8080, a instalação nova não conseguirá ocupar a mesma porta. Execute `docker ps` para identificar o contêiner antigo e pare **somente** aquele contêiner com `docker stop NOME_DO_CONTAINER` (substitua pelo nome real). Se preferir parar toda a instalação antiga, execute `docker compose down` na pasta antiga, **sem `-v`**. Depois, execute novamente `docker compose -p adotapet-entrega2026 up --build -d` na pasta nova. O banco antigo será preservado.

**Nunca utilize `docker compose down -v` apenas para tentar corrigir o problema.** A opção `-v` remove volumes, podendo apagar cadastros locais.

### E. O login do administrador não funciona

Verifique o e-mail e a senha informados no `.env`. Em bancos persistidos de execuções anteriores, alterar o `.env` pode não substituir automaticamente o administrador já criado. Inspecione os logs antes de tomar qualquer ação destrutiva.

## 9. Como encerrar o sistema sem apagar os cadastros

Na pasta do projeto, abra o PowerShell como explicado na seção 3 e execute:

~~~powershell
docker compose -p adotapet-entrega2026 down
~~~

Esse comando interrompe os contêineres. O volume PostgreSQL permanece preservado. Este guia utiliza `adotapet-entrega2026`, por isso os comandos de iniciar, consultar e encerrar precisam manter esse mesmo nome. Se você usou `adotapet-avaliacao` antes, aquela é outra instalação independente.

**Não acrescente `-v`** se quiser manter os dados.

## 10. Testes técnicos opcionais

Esta seção não é necessária para o professor apenas visualizar o site. Ela existe para quem deseja verificar a implementação com testes automatizados.

**Java 17 e Maven**, quando instalados fora do Docker:

~~~powershell
mvn test
~~~

Com o sistema já iniciado e Python instalado:

~~~powershell
python scripts/smoke_fullstack.py
~~~

Para os testes de navegador, o ambiente de desenvolvimento pode utilizar Node.js e Playwright, conforme o repositório.

**Aviso:** o AdotaPet é um projeto acadêmico demonstrativo. Não o exponha na internet com dados pessoais reais sem realizar as revisões de segurança e privacidade necessárias.
