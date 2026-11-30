# AdotaPet — Guia público de instalação, execução e verificação (Windows)

Este guia foi preparado para **qualquer pessoa que encontre o projeto no GitHub** — visitantes, estudantes, desenvolvedores e pessoas interessadas no AdotaPet. Ele ensina a baixar, instalar e executar a aplicação em um computador Windows 11, sem exigir conhecimentos prévios de programação. Siga cada passo na ordem e confira o resultado esperado. Uma instalação nova apresenta o catálogo demonstrativo com **os mesmos nomes, descrições, espécies, abrigos e fotografias dos 16 animais publicados no site na data de referência**, sem precisar cadastrar tudo manualmente.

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

O projeto precisa de um arquivo local chamado **`.env`**, que contém as configurações e as senhas escolhidas por quem estiver instalando o sistema.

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

## 5. Iniciar o AdotaPet com Docker

### 5.1. Verificar se a porta 8080 está livre antes de iniciar

**O que é a porta 8080?** Ela é o número usado para acessar o AdotaPet no navegador. O endereço `http://localhost:8080` significa: abrir o programa **neste computador**, na porta **8080**. Cada pessoa pode usar a mesma porta no seu próprio computador, porque as portas são locais e independentes entre máquinas.

**Passo 1.** Abra o **Docker Desktop** e mantenha-o em funcionamento. Volte ao PowerShell aberto na pasta do projeto.

**Passo 2.** Copie o comando abaixo para o PowerShell e pressione **Enter**:

~~~powershell
Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
~~~

**Como interpretar:**

- **Nenhuma linha aparece:** não foi identificado um programa usando a porta 8080 como servidor TCP nesse momento. Isso é um bom sinal, mas não é garantia absoluta; o Docker confirmará quando tentar reservar a porta.
- **Aparece uma linha com `LocalPort` igual a `8080`:** a porta está ocupada. Localize o número exibido na coluna **`OwningProcess`**; esse número é o **PID** (identificador do programa).
- Para descobrir o nome do programa, copie o PID e execute, substituindo `12345` pelo número encontrado:

~~~powershell
Get-Process -Id 12345
~~~

**Passo 3.** Verifique também se o Docker já está ocupando a porta:

~~~powershell
docker ps --format "table {{.Names}}\t{{.Ports}}"
~~~

Procure pela indicação `8080->8080` ou `127.0.0.1:8080->8080`. Se ela aparecer, leia o **nome do contêiner na primeira coluna**.

**Passo 4.** Se a porta 8080 estiver ocupada, identifique **qual aplicativo está usando a porta** antes de continuar. Isso não significa que exista uma instalação anterior do AdotaPet; pode ser qualquer programa do computador.

- **Se a porta estiver livre:** não é necessário fechar nenhum programa; prossiga para o passo 5.
- **Se for um aplicativo conhecido do Windows:** salve o trabalho que estiver aberto e feche o aplicativo pelo botão **X** no canto superior direito ou pela opção **Arquivo > Sair**, se disponível. Em seguida, repita a verificação da porta no passo 5.
- **Se você identificou o PID, mas não encontrou a janela do aplicativo:** pressione **Ctrl + Shift + Esc** para abrir o **Gerenciador de Tarefas** do Windows. Se necessário, clique em **Mais detalhes**. Abra a aba **Detalhes** e procure na coluna **PID** o mesmo número mostrado pelo PowerShell. Confira o **Nome** do processo. **Somente se reconhecer o programa e tiver certeza de que pode interrompê-lo**, clique com o botão direito sobre ele e escolha **Finalizar tarefa**. Essa ação pode encerrar o programa sem salvar dados; prefira sempre fechá-lo normalmente.
- **Se o Docker estiver usando a porta:** abra o **Docker Desktop** e entre em **Containers**. Compare o nome do contêiner com o resultado do comando `docker ps` do passo 3. **Somente se o contêiner for seu e puder ser interrompido**, clique no controle **Stop (Parar)** daquele contêiner. Como alternativa, no PowerShell, execute:

~~~powershell
docker stop NOME_DO_CONTAINER
~~~

Troque `NOME_DO_CONTAINER` pelo nome exato exibido na primeira coluna de `docker ps`. Não digite essas palavras literalmente. Esse comando **para o contêiner identificado, sem apagá-lo**.

**Se não reconhecer o programa, PID ou contêiner, não o encerre.** Peça orientação à pessoa responsável pelo computador. Não use comandos para apagar contêineres, volumes ou bancos de dados.

**Passo 5.** Repita a verificação:

~~~powershell
Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
~~~

Se não houver linhas, tente iniciar o AdotaPet na próxima etapa. Se continuar ocupada, volte aos passos anteriores e identifique o processo. Não é seguro prometer que a porta estará sempre livre, já que isso depende dos aplicativos de cada computador.

### 5.2. Confirmar a configuração da porta no projeto

Dentro da pasta baixada do GitHub, abra o arquivo `compose.yaml`. Na seção `aplicacao`, a configuração já está escrita assim:

~~~yaml
ports:
  - "127.0.0.1:8080:8080"
~~~

Isso significa:

- `127.0.0.1`: somente o próprio computador pode acessar a porta publicada pelo Docker.
- Primeiro `8080`: porta do **Windows**, usada em `http://localhost:8080`.
- Segundo `8080`: porta interna onde a aplicação Java responde no contêiner.

**Não é preciso editar esse trecho** nem cadastrar portas no arquivo `.env` para a instalação normal. A aplicação continua usando a porta padrão do projeto.

### 5.3. Iniciar a instalação isolada

**Passo 1.** Confirme que o Docker Desktop está aberto e funcionando e que o PowerShell está na pasta que contém `compose.yaml`.

**Passo 2.** Execute:

~~~powershell
docker compose -p adotapet-entrega2026 up --build -d
~~~

O parâmetro `-p adotapet-entrega2026` cria uma instalação com nome e banco próprios. Ele evita reutilizar o banco de versões anteriores, **mas não libera a porta 8080**: para isso, siga a seção 5.1.

O Docker poderá baixar imagens e compilar o Java. Aguarde o comando terminar e retornar à linha de comando do PowerShell.

### 5.4. Confirmar que a porta correta foi usada

**Passo 1.** Consulte os serviços:

~~~powershell
docker compose -p adotapet-entrega2026 ps
~~~

**Resultado esperado:** `banco` e `aplicacao` aparecem em execução; o banco deve indicar `healthy`.

**Passo 2.** Confira a porta publicada pelo contêiner:

~~~powershell
docker compose -p adotapet-entrega2026 port aplicacao 8080
~~~

**Resultado esperado:** `127.0.0.1:8080` (ou resultado equivalente com a porta `8080`). Isso confirma o mapeamento do Docker, mas **não substitui a conferência no navegador**.

**Passo 3.** Abra no Chrome ou Edge: `http://localhost:8080`. A página inicial do AdotaPet deve aparecer. Para o painel, use `http://localhost:8080/painel.html`.

**Passo 4.** Caso a aplicação não responda, consulte as mensagens recentes no PowerShell:

~~~powershell
docker compose -p adotapet-entrega2026 logs --tail=120 aplicacao
~~~

Se aparecer `port is already allocated` ou `bind: address already in use`, volte à seção 5.1. **Não apague o banco ou os volumes para resolver conflito de porta.**

## 6. Abrir o site e entrar no painel

**6.1.** Abra o Chrome ou Edge e digite na barra de endereço:

| Endereço | O que será mostrado |
|---|---|
| http://localhost:8080 | Site público do AdotaPet, com catálogo de animais |
| http://localhost:8080/painel.html | Painel da equipe e do administrador |
| http://localhost:8080/swagger-ui.html | Documentação técnica da API, disponível no perfil de desenvolvimento |

**6.2.** No painel, escolha a opção de login e entre com o **e-mail e a senha de administrador que você escreveu no `.env`**. Não confunda esse acesso local com as credenciais utilizadas no site publicado na internet.

**6.3.** Depois de entrar, navegue pelo menu lateral para conhecer as seções.

## 7. O que você encontrará pronto na primeira instalação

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

Siga a **[seção 5.1 — verificar e liberar a porta 8080](#51-verificar-se-a-porta-8080-está-livre-antes-de-iniciar)**. Ela mostra como verificar o PID, identificar o aplicativo ou contêiner responsável e decidir com segurança se ele pode ser encerrado. A seguir, confirme o mapeamento conforme a **[seção 5.4](#54-confirmar-que-a-porta-correta-foi-usada)**.

**Lembrete:** a porta 8080 é **local**. Ela pode estar disponível em um computador e ocupada em outro. Não existe uma garantia de disponibilidade feita pelo GitHub; a verificação depende do computador usado.

### D. O site abre, mas o catálogo está vazio ou mostra nomes antigos

- Confirme que você baixou novamente o ZIP da branch `main`, depois da atualização do catálogo.
- Confira `ADOTAPET_DEMO_SEED=true` no arquivo `.env`.
- Execute `docker compose up --build -d` a partir da pasta correta.
- **Se o banco local já possuía animais, abrigos ou solicitações, a carga automática não substitui esses dados.** Descartar uma pasta ZIP não remove os volumes existentes do Docker.
- Para testar o cenário novo sem afetar a instalação anterior, use um ambiente Docker isolado com um nome de projeto diferente. Exemplo de comando no PowerShell da pasta **nova**, com a mesma configuração do `.env`:

~~~powershell
docker compose -p adotapet-avaliacao up --build -d
~~~

**Atenção:** ambientes isolados também precisam de uma porta 8080 disponível. Se ela estiver ocupada, siga a seção 5.1 para identificar o aplicativo responsável antes de prosseguir. Não interrompa programas desconhecidos nem apague volumes para liberar uma porta.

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

Esta seção é opcional para quem deseja apenas navegar pelo site. Ela é destinada a pessoas que também queiram verificar a implementação por meio de testes automatizados.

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
