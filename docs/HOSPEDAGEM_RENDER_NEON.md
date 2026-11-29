# Hospedagem acadêmica — Render + Neon

## Evolução da solução

Inicialmente disponibilizamos a apresentação visual do AdotaPet pelo **GitHub Pages**, com frontend estático e registros fictícios. Para ampliar a experiência de avaliação, preparamos uma segunda modalidade de hospedagem que reúne **frontend, backend Spring Boot, autenticação, Swagger e persistência PostgreSQL**.

| Camada | Serviço previsto | Função |
| --- | --- | --- |
| Frontend público | Render Static Site | Disponibilizar as páginas e os arquivos HTML/CSS/JS |
| Backend/API REST | Render Web Service (Java 17/Spring Boot) | Autenticação e regras de negócio |
| Banco de dados | Neon PostgreSQL | Armazenar usuários, abrigos, animais, solicitações e adoções |
| Endereço anterior | GitHub Pages | Redirecionar para o site no Render |

**Situação da entrega (29/11/2026):** o endereço principal da demonstração é **https://adotapet-site.onrender.com/**, com frontend no Render Static Site, API Spring Boot em serviço separado no Render e PostgreSQL no Neon. O endereço **https://adotapet-academico-qqeq.onrender.com/** pertence à fase anterior de hospedagem integrada; não é o endereço principal atual. A `main` recebeu o frontend e o backend atualizados pelo [PR #28](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/28). Os testes Java, frontend, homologação HTTP/navegador e instalação limpa Docker foram aprovados no GitHub Actions. Os dados existentes no Neon não são incluídos ao baixar o repositório.

## 1. Criar banco PostgreSQL no Neon

1. Entrar em [Neon](https://console.neon.tech/) e selecionar um projeto PostgreSQL no plano **Free**. Usar um banco novo e **somente dados fictícios**; não importar bancos particulares.
2. No painel do projeto, obter separadamente o host, o nome do banco, o usuário e a senha da conexão PostgreSQL.
3. Adaptar a URL de conexão fornecida pelo Neon para o formato **JDBC** do Spring Boot, por exemplo:

   ```text
   jdbc:postgresql://SEU_HOST_NEON/neondb?sslmode=require
   ```

   O host, o nome do banco e a senha devem vir **do projeto Neon realmente criado**. Para o primeiro teste do JPA, preferir a conexão direta em vez da opção com `-pooler`.
4. Não salvar a string de conexão com senha, tokens nem credenciais em arquivos versionados ou em Issues/PRs.

## 2. Conectar o Render ao GitHub

1. Entrar em [Render](https://dashboard.render.com/) e conectar o repositório `EloisaFazzio/Projeto_AdotaPet`.
2. A infraestrutura foi inicialmente configurada usando a branch `feat/hospedagem-render-neon` e o arquivo `render.yaml`. A integração com a branch `main` já foi concluída pelo PR #28. Verifique no painel do Render a branch efetivamente ligada a cada serviço antes de alterar o deploy.
3. Confirmar que o Web Service está no plano **Free** e usa o `Dockerfile` do projeto. Não habilitar recursos pagos.
4. Inserir os valores solicitados no formulário privado do Render:

   | Variável | Valor |
   | --- | --- |
   | `DB_URL` | URL JDBC do banco Neon com `sslmode=require` |
   | `DB_USER` | Usuário fornecido pelo Neon |
   | `DB_PASSWORD` | Senha fornecida pelo Neon |
   | `ADOTAPET_ADMIN_EMAIL` | E-mail de administrador criado para testes acadêmicos |
   | `ADOTAPET_ADMIN_PASSWORD` | Senha forte de 12 ou mais caracteres, criada exclusivamente para o ambiente |

   O `render.yaml` configura automaticamente um `JWT_SECRET` aleatório e mantém os campos privados `sync: false`. O serviço recebe `SPRING_PROFILES_ACTIVE=academico` para permitir o Swagger na demonstração.
5. Aguardar a conclusão do build e conferir os logs no próprio painel do Render. **Se ocorrer erro de conexão, conferir o host, a senha, a URL JDBC e a exigência de SSL no Neon.** Uma falha de inicialização não deve ser tratada como publicação concluída.

## 3. Validação funcional

Na demonstração pública, consulte e confira:

- [ ] https://adotapet-site.onrender.com/ — página inicial e catálogo
- [ ] https://adotapet-site.onrender.com/painel.html — painel da ONG
- [ ] Conta ADMIN e conta VOLUNTARIO informadas no [README](../README.md) — verificar autenticação no ambiente online
- [ ] Cadastro de adotante e acompanhamento das solicitações
- [ ] Cadastro de animais, vacinas e aplicações no painel, com controles de permissão
- [ ] Fluxo de análise, checklist, aprovação e formalização de adoção
- [ ] Interface responsiva em celular e computador

**Swagger/OpenAPI local:** http://localhost:8080/swagger-ui.html e http://localhost:8080/v3/api-docs ao executar a aplicação Java. Não confundir com o frontend estático.

**Credenciais de demonstração:** a equipe optou por divulgá-las na seção de avaliação do README. Não publicar tokens, segredos JWT ou senhas de banco; as contas públicas demonstrativas não devem ter acesso a dados pessoais reais.

## 4. Custos, disponibilidade e limites

O Render Free possui recursos restritos e normalmente suspende o serviço após um período sem acessos; a primeira visita seguinte pode levar mais tempo. Os recursos de memória também são limitados. O Neon Free oferece uma cota de armazenamento e computação, que deve ser acompanhada no painel. **Não garantimos disponibilidade contínua ou ausência absoluta de cobranças caso a conta seja alterada para um plano pago.** Verificar as opções de cobrança e evitar alterações de plano.

O sistema é um **protótipo acadêmico**, usando dados fictícios. A implantação pública com dados pessoais reais requer avaliações de segurança, privacidade/LGPD, políticas de retenção, migrações versionadas e testes adicionais.

## 5. Integração e documentação da entrega

1. Os links do site atual foram atualizados no README e no documento da entrega.
2. O [PR #28](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/28) foi mesclado à `main`.
3. Os testes automáticos de frontend, backend e fluxo HTTP/navegador passaram.
4. A [instalação limpa com Docker](https://github.com/EloisaFazzio/Projeto_AdotaPet/actions/workflows/instalacao-docker.yml) foi validada no GitHub Actions.
5. O GitHub Pages mantém apenas o redirecionamento para o endereço principal.

**Histórico técnico:** [Issue Render + Neon](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/24).

## 6. Endereço gratuito e redirecionamento

**Site principal:** https://adotapet-site.onrender.com/

**Endereço anterior:** https://eloisafazzio.github.io/Projeto_AdotaPet/ — encaminha visitantes ao endereço do Render via `site-demo/index.html` publicado pelo GitHub Pages. Não foi adquirido domínio pago. O serviço backend no plano Free do Render pode suspender por inatividade; a interface estática permanece acessível, mas operações que dependem da API podem levar mais tempo no primeiro acesso.
