# Atualização da modelagem conceitual — AdotaPet

## Objetivo

Esta documentação registra a **evolução do modelo de classes** do AdotaPet, preservando o diagrama conceitual originalmente desenvolvido e apresentando sua correspondência com a implementação atual do backend. A atualização de 30/11/2026 foi conferida a partir das classes Java anotadas com `@Entity` na branch `main`.

- [Diagrama de Classe original (SVG)](Diagrama%20de%20Classe.svg) — mantém a apresentação simplificada em seis blocos, importante para compreender a proposta inicial.
- [Diagrama de Classe — modelo atual](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) — detalha as entidades persistentes e os relacionamentos implementados.

**Os diagramas têm finalidades diferentes e são complementares.** Os agrupamentos conceituais não devem ser confundidos com classes Java únicas ou com tabelas de banco de dados.

## 1. Organização do diagrama original

O desenho original agrupa responsabilidades em seis blocos:

1. **Abrigo:** identificação, localização, contato e capacidade.
2. **Animal:** identificação, características e situação no abrigo.
3. **Vacinação do Animal:** reúne, visualmente, o catálogo de vacinas e o histórico de aplicações.
4. **Usuário:** cadastro e perfis de administrador, voluntário e adotante.
5. **Processo de Adoção:** reúne a solicitação e a formalização da adoção.
6. **Acompanhamento Pós-Adoção:** visitas e registros de bem-estar do animal.

A escolha original favorecia a leitura da proposta por pessoas que ainda não conheciam toda a estrutura técnica.

## 2. Evolução observada na implementação

No código consultado em 30/11/2026, existem **nove entidades JPA centrais do domínio de adoção** no pacote `src/main/java/br/edu/catolicasc/adotapet/model`:

| Entidade | Papel no sistema |
| --- | --- |
| `Abrigo` | Organização responsável pelo acolhimento dos animais |
| `Animal` | Cadastro do animal, situação e informações de imagem |
| `Usuario` | Contas e perfis; associação de voluntários com abrigos |
| `Vacina` | Definição da vacina cadastrada |
| `VacinacaoAnimal` | Registro de uma aplicação em determinado animal |
| `SolicitacaoAdocao` | Pedido, dados de contato, justificativa, triagem e análise |
| `Adocao` | Formalização vinculada a uma solicitação |
| `VisitaAcompanhamento` | Registro de visita associada à adoção e ao voluntário |
| `DocumentoUsuario` | Arquivo/documento associado a um usuário |

Além dessas nove entidades, a classe `ConteudoSite` (pacote `conteudo/`) também está anotada com `@Entity` e representa conteúdo editável do site. O backend contém, assim, **dez entidades JPA ao todo**; o diagrama detalhado restringe-se às nove entidades centrais por delimitação de escopo.

Em relação ao desenho inicial, os principais detalhamentos são:

- **Vacinação:** `Vacina` e `VacinacaoAnimal` são entidades distintas, permitindo que uma vacina seja aplicada em diferentes animais e datas.
- **Processo de adoção:** `SolicitacaoAdocao` registra o pedido e sua avaliação; `Adocao` representa a formalização posterior. A solicitação inclui campos de triagem e agendamento de visita.
- **Pós-adoção:** `VisitaAcompanhamento` mantém o vínculo com `Adocao` e com o voluntário responsável.
- **Documentação:** `DocumentoUsuario`, ausente do diagrama conceitual inicial, representa documentos anexados a usuários.
- **Imagens:** `Animal` e `Vacina` possuem campos opcionais `imagemDados` e `imagemMime`. Esses campos são atributos das entidades, não classes próprias.

## 3. Relacionamentos relevantes

| Origem | Destino | Associação na implementação |
| --- | --- | --- |
| `Abrigo` | `Animal` | Um abrigo pode ter vários animais; cada animal pertence a um abrigo |
| `Usuario` | `Abrigo` | Muitos-para-muitos, pela tabela `voluntario_abrigo` |
| `Animal` | `VacinacaoAnimal` | Um animal pode ter vários registros de vacinação |
| `Vacina` | `VacinacaoAnimal` | Uma vacina pode constar em diversas aplicações |
| `Usuario` | `SolicitacaoAdocao` | Um adotante pode criar solicitações; um analista pode analisá-las |
| `Animal` | `SolicitacaoAdocao` | Um animal pode receber solicitações |
| `SolicitacaoAdocao` | `Adocao` | Uma solicitação pode originar no máximo uma adoção formalizada |
| `Adocao` | `VisitaAcompanhamento` | Uma adoção pode ter várias visitas |
| `Usuario` | `VisitaAcompanhamento` | O voluntário é referenciado em cada visita |
| `Usuario` | `DocumentoUsuario` | Cada documento pertence a um usuário |

O diagrama detalhado é uma **representação das entidades e associações JPA**, não uma garantia de que todas as operações, validações e regras de acesso estejam desenhadas.

## 4. Compatibilidade com a documentação técnica

O [Mapeamento de Entidades JPA](Mapeamento%20de%20Entidades%20JPA.md) documenta as entidades e chaves de relacionamento, enquanto o [Dicionário de Dados](Dicion%C3%A1rio%20de%20Dados.md) descreve os campos disponíveis. Em caso de divergências entre documentos históricos e o modelo atual, as classes Java da branch `main` devem ser verificadas como referência técnica.

## 5. Histórico e preservação

A modelagem inicial **não foi excluída ou substituída**: o SVG permanece disponível, com os seis blocos que deram origem à apresentação acadêmica. O novo diagrama acrescenta as classes e vínculos identificados na evolução do sistema, sem modificar o código, o banco de dados ou os registros dos animais.

Esta revisão atualiza a documentação, não representa uma migração do esquema ou uma nova implementação de funcionalidades.
