# Hospedagem acadêmica — Render + Neon

## Evolução da solução

Inicialmente disponibilizamos a apresentação visual do AdotaPet pelo **GitHub Pages**, com frontend estático e registros fictícios. Para ampliar a experiência de avaliação, preparamos uma segunda modalidade de hospedagem que reúne **frontend, backend Spring Boot, autenticação, Swagger e persistência PostgreSQL**.

| Camada | Serviço previsto | Função |
| --- | --- | --- |
| Interface e API REST | Render Web Service (Docker/Java 17) | Publicar aplicação Spring Boot e páginas HTML/JS |
| Banco de dados | Neon PostgreSQL | Armazenar usuários, abrigos, animais, solicitações e adoções |
| Versão visual anterior | GitHub Pages | Permanecer disponível enquanto o novo serviço é validado |

**Situação:** configuração do repositório preparada. Não consideramos a hospedagem concluída até criar os serviços nas contas Render/Neon e validar a URL real. Não há URL Render definitiva configurada neste documento.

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
2. Após a aprovação e integração do PR de infraestrutura na branch `main`, criar um **Blueprint** a partir do arquivo `render.yaml` do repositório.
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

Após a plataforma fornecer a URL HTTPS real, conferir os itens:

- [ ] `https://SEU-SERVICO.onrender.com/` — página inicial e catálogo
- [ ] `https://SEU-SERVICO.onrender.com/painel.html` — painel administrativo
- [ ] `https://SEU-SERVICO.onrender.com/swagger-ui.html` — interface Swagger/OpenAPI
- [ ] `https://SEU-SERVICO.onrender.com/v3/api-docs` — especificação OpenAPI
- [ ] Conta ADMIN inicia sessão com os dados privados configurados no Render
- [ ] Cadastro e login de ADOTANTE com **dados exclusivamente fictícios**
- [ ] Cadastro, consulta, atualização e exclusão de um animal de teste
- [ ] Alterações de teste permanecem no Neon após reiniciar a instância Render
- [ ] Perfis diferentes respeitam as permissões definidas no backend
- [ ] Site mobile e desktop funcionam sem depender da simulação de API do GitHub Pages

**Não registrar senhas, tokens, identificadores de pessoas reais ou prints com informações sensíveis na entrega.**

## 4. Custos, disponibilidade e limites

O Render Free possui recursos restritos e normalmente suspende o serviço após um período sem acessos; a primeira visita seguinte pode levar mais tempo. Os recursos de memória também são limitados. O Neon Free oferece uma cota de armazenamento e computação, que deve ser acompanhada no painel. **Não garantimos disponibilidade contínua ou ausência absoluta de cobranças caso a conta seja alterada para um plano pago.** Verificar as opções de cobrança e evitar alterações de plano.

O sistema é um **protótipo acadêmico**, usando dados fictícios. A implantação pública com dados pessoais reais requer avaliações de segurança, privacidade/LGPD, políticas de retenção, migrações versionadas e testes adicionais.

## 5. Atualização dos links após homologação

Quando o serviço Render estiver ativo, validado e tiver URL definitiva:

1. Adicionar a URL no README e na documentação da entrega acadêmica.
2. Registrar os testes de login, CRUD, Swagger e persistência na Issue de infraestrutura.
3. Encerrar a Issue e atualizar o PR apenas após a comprovação de funcionamento.
4. Manter ou desativar a vitrine do GitHub Pages conforme a decisão da equipe.

**Histórico técnico:** [Issue de evolução Render + Neon](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/24).
