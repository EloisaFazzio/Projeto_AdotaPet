# AdotaPet — Diagrama de Classe (modelo atual)

Este diagrama apresenta a **modelagem detalhada das nove entidades persistentes centrais do domínio de adoção**, a partir das classes Java da branch `main` consultadas em 30/11/2026. Ele **complementa, sem substituir**, o [Diagrama de Classe original](Diagrama%20de%20Classe.svg), que conserva a visão conceitual resumida em seis blocos.

No GitHub, o diagrama abaixo é exibido visualmente. As multiplicidades indicam associações; não representam regras de autorização, restrições completas ou todas as operações de negócio.

```mermaid
classDiagram
direction TB

class Abrigo {
  +Long id
  +String nome
  +String endereco
  +String cidade
  +String uf
  +String telefone
  +int capacidade
}

class Usuario {
  +Long id
  +String nome
  +String email
  -String senhaHash
  +String telefone
  +String cidade
  +Perfil perfil
  +boolean ativo
}

class Animal {
  +Long id
  +String nome
  +Especie especie
  +String raca
  +Sexo sexo
  +Porte porte
  +LocalDate dataNascimento
  +LocalDate dataResgate
  +String descricao
  +boolean castrado
  +StatusAnimal status
  -byte[] imagemDados
  +String imagemMime
}

class Vacina {
  +Long id
  +String nome
  +Especie especieAlvo
  +Integer intervaloDias
  -byte[] imagemDados
  +String imagemMime
}

class VacinacaoAnimal {
  +Long id
  +LocalDate dataAplicacao
  +LocalDate proximaDose
  +String veterinario
}

class SolicitacaoAdocao {
  +Long id
  +String justificativa
  +String telefoneContato
  +String tipoMoradia
  +String experienciaAnimais
  +String disponibilidade
  +boolean aceitaDocumentacao
  +LocalDateTime visitaAgendadaEm
  +boolean triagemContato
  +boolean triagemDocumentos
  +boolean triagemEntrevista
  +boolean triagemAmbiente
  +boolean triagemOrientacoes
  +String observacoesTriagem
  +String parecer
  +StatusSolicitacao status
  +LocalDateTime solicitadaEm
  +LocalDateTime analisadaEm
}

class Adocao {
  +Long id
  +LocalDate dataAdocao
  +boolean termoAssinado
  +String observacoes
}

class VisitaAcompanhamento {
  +Long id
  +LocalDate dataVisita
  +String observacoes
  +boolean animalBemCuidado
}

class DocumentoUsuario {
  +Long id
  +String tipo
  +String nomeArquivo
  +String mime
  -byte[] conteudo
  +LocalDateTime criadoEm
}

Abrigo "1" --> "0..*" Animal : abriga
Usuario "0..*" -- "0..*" Abrigo : voluntario_abrigo
Animal "1" --> "0..*" VacinacaoAnimal : recebe
Vacina "1" --> "0..*" VacinacaoAnimal : aplicada em
Usuario "1" --> "0..*" SolicitacaoAdocao : adotante
Animal "1" --> "0..*" SolicitacaoAdocao : solicitado
Usuario "0..1" <-- "0..*" SolicitacaoAdocao : analisadoPor
SolicitacaoAdocao "1" --> "0..1" Adocao : formaliza
Adocao "1" --> "0..*" VisitaAcompanhamento : visitas
Usuario "1" <-- "0..*" VisitaAcompanhamento : voluntario
Usuario "1" --> "0..*" DocumentoUsuario : documentos
```

## Como interpretar

- **Abrigo / Animal:** um abrigo pode acolher vários animais, e cada animal pertence a um abrigo.
- **Usuário / Abrigo:** o vínculo de voluntários com abrigos é uma relação muitos-para-muitos, persistida na tabela `voluntario_abrigo`.
- **Vacina / VacinacaoAnimal / Animal:** a vacina cadastrada e sua aplicação em um animal são registros separados.
- **SolicitacaoAdocao / Adocao:** a solicitação é analisada primeiro; uma adoção formalizada pode ser registrada depois para aquela solicitação.
- **VisitaAcompanhamento:** cada visita se vincula a uma adoção e a um usuário voluntário.
- **DocumentoUsuario:** documentos cadastrados são vinculados ao usuário; seus bytes não precisam aparecer no diagrama visual em detalhes.
- **Permissões:** `Perfil`, `StatusAnimal` e `StatusSolicitacao` são enumerações/valores utilizados no domínio. O diagrama não substitui as regras implementadas nos serviços e na configuração de segurança.

## Escopo e rastreabilidade

O modelo representa **nove entidades JPA** identificadas no pacote `src/main/java/br/edu/catolicasc/adotapet/model`: `Abrigo`, `Usuario`, `Animal`, `Vacina`, `VacinacaoAnimal`, `SolicitacaoAdocao`, `Adocao`, `VisitaAcompanhamento` e `DocumentoUsuario`.

O diagrama original, resumido em seis blocos, permanece disponível para comparação com a apresentação inicial do projeto. Este modelo detalhado prioriza atributos e associações implementados e não significa que classes de controladores, serviços, repositórios ou DTOs tenham sido todas representadas. Para detalhes de tabelas e colunas, consulte o [Mapeamento de Entidades JPA](Mapeamento%20de%20Entidades%20JPA.md) e o [Dicionário de Dados](Dicion%C3%A1rio%20de%20Dados.md).

**Delimitação do escopo:** a classe complementar `ConteudoSite`, do pacote `conteudo/`, também possui `@Entity` e é persistida na tabela `conteudo_site`. Ela não aparece no desenho por pertencer ao módulo de conteúdo editável; ao considerar todo o backend, há **dez entidades JPA**. Consulte o Mapeamento JPA e o Dicionário de Dados para esse módulo complementar.
