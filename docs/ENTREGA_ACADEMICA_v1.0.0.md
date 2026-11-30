# AdotaPet — Visão Geral do Projeto

**Situação:** organizamos a versão acadêmica integrada, com demonstração pública gratuita. Publicamos a [Release v1.0.0-academica](https://github.com/EloisaFazzio/Projeto_AdotaPet/releases/tag/v1.0.0-academica) no GitHub após os testes Java e de sintaxe JavaScript aprovados.

## Links oficiais

- [Código-fonte completo (main)](https://github.com/EloisaFazzio/Projeto_AdotaPet)
- [Site público AdotaPet — Render](https://adotapet-site.onrender.com/) (frontend atualizado)
- [Painel de avaliação online](https://adotapet-site.onrender.com/painel.html)
- [GitHub Pages antigo](https://eloisafazzio.github.io/Projeto_AdotaPet/) (redirecionamento histórico)
- [Guia de execução local](HOMOLOGACAO_LOCAL.md)
- [Auditoria de arquivos e limpeza](AUDITORIA_FINAL.md)
- [Pull Request de integração #20](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/20)
- [Pull Request de limpeza #23](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/23)
- [Pull Request #28 — integração final de frontend e backend](https://github.com/EloisaFazzio/Projeto_AdotaPet/pull/28) (mesclado)
- [Verificação de instalação limpa com Docker](https://github.com/EloisaFazzio/Projeto_AdotaPet/actions/workflows/instalacao-docker.yml)

## Componentes e Funcionalidades

1. Backend Java 17/Spring Boot 3.3.5 com API REST, JPA, H2 para desenvolvimento e PostgreSQL configurável.
2. Frontend original responsivo, com páginas do catálogo e painel, arquivos CSS/JS e fotografias estáticas.
3. Integração na branch principal e documentação técnica em `docs/`.
4. Testes automatizados de backend, frontend e homologação full stack aprovados na integração pelo PR #28. A instalação limpa com Docker Compose também passou nos testes.
5. O site atual é publicado no Render Static Site em **https://adotapet-site.onrender.com/**, ligado a uma API Spring Boot separada. O GitHub Pages mantém somente um redirecionamento histórico.
6. README atualizado e auditoria de recursos não referenciados; 18 arquivos estáticos redundantes removidos com histórico preservado no Git.

## Limites da demonstração

O endereço do GitHub Pages serve como redirecionamento para o frontend atual no Render. O frontend online usa uma API Spring Boot hospedada separadamente, com PostgreSQL no Neon. O sistema acadêmico não é uma operação real de adoção e não deve receber dados pessoais reais sem revisão de segurança e privacidade.

Para testar os perfis **ADMIN** e **VOLUNTARIO**, consulte a seção de credenciais de avaliação no [README](../README.md). A disponibilidade dessas contas no ambiente online depende de confirmação de login. Na instalação local, contas e cadastros são independentes do banco online.

## Pendências honestamente preservadas

- Revisão de segurança, privacidade, migrações e testes para produção: [Issue #13](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/13).
- Campos de imagem e rotas de upload/consulta já existem em código, porém o tratamento definitivo e a validação das mídias para uso real permanecem na [Issue #18](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/18).
- Encerramos a [Issue #19](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/19) após confirmarmos o funcionamento do sistema local na versão de referência do projeto.
- A [triagem de Issues](TRIAGEM_ISSUES_ENTREGA.md) identifica critérios implementados, pendentes ou não completamente homologados, sem encerrar tarefas não comprovadas.

## Política de custos

Utilizamos **Render Static Site** para o frontend público, um serviço Render para o backend e **Neon** para PostgreSQL, com execução local adicional via Docker Compose. O GitHub Pages permanece apenas como redirecionamento.

## Verificações do Projeto

- Site principal: **https://adotapet-site.onrender.com/**. Endereço antigo do GitHub Pages apenas redireciona.
- Código-fonte completo, documentação e testes automatizados mantidos no GitHub.
- Pendências reais de segurança, privacidade e preparação para produção continuam registradas nas Issues futuras #7, #13 e #18, sem divulgação indevida como produção.
- Conferimos o visual do site no computador e no celular e aprovamos as correções dos símbolos e das setas.
- A equipe publicou as credenciais das contas demonstrativas de avaliação no README; não publicar senhas de banco, tokens JWT, chaves privadas ou dados pessoais reais.

## Revisão de consistência do domínio — 22/11/2026

- O [diagrama original](Diagrama%20de%20Classe.svg) apresenta **seis agrupamentos conceituais**, enquanto o [diagrama detalhado atual](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) documenta **nove entidades JPA**, incluindo `DocumentoUsuario`, conforme o código consultado em 30/11/2026.
- O Dicionário de Dados e o Mapeamento JPA foram alinhados aos campos opcionais `imagem_dados` e `imagem_mime` das entidades `Animal` e `Vacina`.
- Os endpoints de rastreabilidade especificados estão presentes nos controladores, e testes de API constam de `RastreabilidadeApiTest`; permanecem evoluções de testes/performance antes da produção.
- Revisamos as Issues no [registro de triagem](TRIAGEM_ISSUES_ENTREGA.md). Encerramos a #16 e outras **9 Issues** relacionadas à versão de referência do projeto (#2, #3, #4, #5, #6, #8, #11, #12 e #19). Mantivemos **3 abertas** (#7, #13 e #18) para evolução futura.

## Identificação de versão

**Identificador documental:** `v1.0.0-academica`.

**Tag Git e Release publicadas:** [v1.0.0-academica](https://github.com/EloisaFazzio/Projeto_AdotaPet/releases/tag/v1.0.0-academica), associadas ao commit `e6ee3ed6d1aad5dee3b9fa8e8211b56590962978`. Os testes Java e a sintaxe JavaScript foram aprovados no [workflow da Release](https://github.com/EloisaFazzio/Projeto_AdotaPet/actions/runs/44982576842). Esta é a versão identificada como marco histórico do projeto.

## Complemento documental — 30/11/2026

A branch `main` recebeu mudanças após a publicação da tag acadêmica. O README, o guia de instalação e os documentos de modelagem foram revisados para refletir o catálogo demonstrativo de **16 animais e fotografias** carregado em uma instalação Docker nova e as **nove entidades JPA** do backend. O [diagrama conceitual original](Diagrama%20de%20Classe.svg) foi preservado, acompanhado de um [diagrama detalhado](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md). A tag `v1.0.0-academica` continua sendo uma **referência histórica** do código no commit indicado anteriormente, e não uma representação automática de todas as modificações posteriores da `main`.

Esta revisão foi documental. Não representa uma nova homologação completa de segurança ou produção.
