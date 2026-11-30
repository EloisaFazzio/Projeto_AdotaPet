# Triagem das Issues — AdotaPet (entrega acadêmica, 2026)

## Objetivo

Revisamos as Issues do AdotaPet para organizar as funcionalidades concluídas na entrega acadêmica e as melhorias que pretendemos considerar em versões futuras. Comparamos a implementação disponível no repositório com a documentação, os testes e o funcionamento do projeto.

## Resultado da triagem

Na triagem realizada para a entrega acadêmica, foram registradas como encerradas **10 Issues** relacionadas ao escopo: #2, #3, #4, #5, #6, #8, #11, #12, #16 e #19. Naquela triagem, foram mantidas **3 Issues abertas** (#7, #13 e #18) como propostas de evolução futura. Esse é um registro histórico: consulte a [página de Issues](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues) para conferir o estado atual.

| Issue | Funcionalidade | Situação |
| --- | --- | --- |
| [#2](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/2) | Catálogo de animais e filtros | Concluída para a entrega acadêmica |
| [#3](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/3) | Cadastro, login e permissões | Concluída para a entrega acadêmica |
| [#4](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/4) | Solicitações de adoção | Concluída para a entrega acadêmica |
| [#5](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/5) | Abrigos, animais e capacidade | Concluída para a entrega acadêmica |
| [#6](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/6) | Vacinação, adoção e acompanhamento | Concluída para a entrega acadêmica |
| [#7](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/7) | Qualidade, relatórios e LGPD | Evolução futura |
| [#8](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/8) | Identidade visual e acessibilidade | Concluída para a entrega acadêmica |
| [#11](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/11) | Gestão administrativa de usuários e abrigos | Concluída para a entrega acadêmica |
| [#12](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/12) | Painel da ONG | Concluída para a entrega acadêmica |
| [#13](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/13) | Segurança, privacidade e implantação | Evolução futura |
| [#16](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/16) | Endpoints e Swagger | Concluída para a entrega acadêmica |
| [#18](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/18) | Tratamento definitivo de fotografias | Evolução futura |
| [#19](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/19) | Integração do sistema | Concluída para a entrega acadêmica |

## Conferência entre código e documentação

- Preservamos o [Diagrama de Classe original](Diagrama%20de%20Classe.svg) em **seis grupos conceituais** e acrescentamos o [modelo detalhado atual](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) com **nove entidades JPA**, incluindo `DocumentoUsuario`.
- Atualizamos o [Dicionário de Dados](Dicion%C3%A1rio%20de%20Dados.md) e o [Mapeamento de Entidades JPA](Mapeamento%20de%20Entidades%20JPA.md) para incluir os campos de imagem de `Animal` e `Vacina`.
- Conferimos as rotas da API e os testes de rastreabilidade documentados em [Rastreabilidade e Swagger](API_RASTREABILIDADE_E_SWAGGER.md).
- Verificamos as execuções de testes automatizados no GitHub Actions e confirmamos o funcionamento visual do projeto no computador e no celular.

## Entrega acadêmica

Disponibilizamos o [site público atual](https://adotapet-site.onrender.com/) (o GitHub Pages antigo funciona como redirecionamento), o [código-fonte](../README.md), o [documento da entrega acadêmica](ENTREGA_ACADEMICA_v1.0.0.md) e o [guia de execução local](HOMOLOGACAO_LOCAL.md).

Mantemos as Issues #7, #13 e #18 registradas para futuras melhorias. A demonstração online apresenta o frontend com dados fictícios; o sistema completo, com API Java e banco de dados, pode ser executado localmente.

## Atualização documental — 30/11/2026

O sistema acadêmico também inclui campos para triagem de solicitações, agendamento de visita e documentos de usuários. A instalação Docker com `ADOTAPET_DEMO_SEED=true` prepara um banco local novo com catálogo demonstrativo de 16 animais e fotografias versionadas. Essa atualização documental não implica que todas as Issues tenham sido novamente auditadas ou que o protótipo esteja homologado para uso real com dados pessoais.
