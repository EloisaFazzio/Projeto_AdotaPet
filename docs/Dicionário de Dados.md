# Dicionário de Dados — AdotaPet

**Projeto:** AdotaPet  
**Escopo:** entidades persistentes do domínio e tabelas relacionadas  
**Tipos:** tipos Java e tipos SQL abaixo são indicativos; o tipo SQL exato pode variar entre H2 e PostgreSQL e conforme o Hibernate.

**Organização:** o dicionário acompanha as **nove entidades JPA centrais do domínio de adoção**, além da entidade complementar `ConteudoSite` presente no código atual. Para preservar a evolução histórica, as seções seguem os seis grupos conceituais apresentados no [diagrama original](Diagrama%20de%20Classe.svg): Abrigo, Animal, Vacinação do Animal, Usuário, Processo de Adoção e Acompanhamento Pós-Adoção. Quando um grupo reúne mais de uma entidade no desenho, as entidades e suas tabelas continuam descritas separadamente para preservar todos os campos e relacionamentos do modelo JPA. Os atributos exibidos no diagrama são uma visão resumida, e aqui detalhamos os campos persistidos e os valores utilizados pela aplicação.

## 1. Abrigo — tabela `abrigo`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `nome` | String / VARCHAR(120) | Sim | Nome do abrigo; não pode ficar em branco |
| `endereco` | String / VARCHAR(200) | Sim | Endereço do abrigo |
| `cidade` | String / VARCHAR(80) | Sim | Cidade |
| `uf` | String / VARCHAR(2) | Sim | Unidade federativa |
| `telefone` | String / VARCHAR(20) | Não | Telefone de contato |
| `capacidade` | int / INTEGER | Sim | Capacidade máxima; validação mínima 1 |

**Relacionamentos:** um abrigo pode estar associado a vários animais; possui associação muitos-para-muitos com usuários que atuam como voluntários.

## 2. Animal — tabela `animal`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `nome` | String / VARCHAR(80) | Sim | Nome do animal |
| `especie` | Enum / VARCHAR(20) | Sim | `CAO`, `GATO` ou `OUTRA` |
| `raca` | String / VARCHAR(80) | Não | Raça informada |
| `sexo` | Enum / VARCHAR(10) | Sim | `MACHO` ou `FEMEA` |
| `porte` | Enum / VARCHAR(10) | Sim | `PEQUENO`, `MEDIO` ou `GRANDE` |
| `data_nascimento` | LocalDate / DATE | Não | Data de nascimento, quando conhecida |
| `data_resgate` | LocalDate / DATE | Sim | Data de resgate; padrão inicial é a data atual |
| `descricao` | String / VARCHAR(1000) | Não | Informações adicionais sobre o animal |
| `castrado` | boolean / BOOLEAN | Sim | Indica se o animal é castrado; padrão Java `false` |
| `status` | Enum / VARCHAR(25) | Sim | `DISPONIVEL`, `EM_TRATAMENTO`, `EM_PROCESSO_ADOCAO` ou `ADOTADO`; padrão inicial `DISPONIVEL` |
| `abrigo_id` | Long / BIGINT | Sim | FK para `abrigo.id` |
| `imagem_dados` | byte[] / BYTEA (PostgreSQL) | Não | Conteúdo binário da foto do animal, persistido no backend; não confundir com imagens estáticas da demonstração |
| `imagem_mime` | String / VARCHAR(24) | Não | Tipo MIME registrado da imagem do animal |

**Relacionamentos:** pertence a um abrigo; pode ter várias vacinações e solicitações de adoção.

## 3. Vacinação do Animal — tabela `vacina`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `nome` | String / VARCHAR(100) | Sim | Nome da vacina; único |
| `especie_alvo` | Enum / VARCHAR(20) | Sim | Espécie à qual a vacina se destina; persistida como texto |
| `intervalo_dias` | Integer / INTEGER | Não | Intervalo recomendado em dias; nulo pode representar dose única |
| `imagem_dados` | byte[] / BYTEA (PostgreSQL) | Não | Dados binários opcionais da imagem ilustrativa da vacina |
| `imagem_mime` | String / VARCHAR(24) | Não | Tipo MIME registrado da imagem da vacina |

**Relacionamentos:** pode estar vinculada a vários registros de vacinação.

### Registro de aplicação — tabela `vacinacao_animal`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `animal_id` | Long / BIGINT | Sim | FK para `animal.id` |
| `vacina_id` | Long / BIGINT | Sim | FK para `vacina.id` |
| `data_aplicacao` | LocalDate / DATE | Sim | Data em que a vacina foi aplicada |
| `proxima_dose` | LocalDate / DATE | Não | Data prevista para a próxima dose |
| `veterinario` | String / VARCHAR(120) | Não | Nome ou identificação do veterinário |

**Observação:** a regra de domínio exige que a próxima dose, quando informada, seja posterior à data de aplicação.

## 4. Usuário — tabela `usuario`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `nome` | String / VARCHAR(120) | Sim | Nome do usuário |
| `email` | String / VARCHAR(160) | Sim | E-mail válido e único |
| `senha_hash` | String / VARCHAR(100) | Sim | Hash da senha; nunca armazenar senha em texto puro |
| `telefone` | String / VARCHAR(20) | Não | Telefone de contato |
| `cidade` | String / VARCHAR(80) | Não | Cidade de residência |
| `perfil` | Enum / VARCHAR(20) | Sim | `ADMIN`, `VOLUNTARIO` ou `ADOTANTE`; persistido como texto |
| `ativo` | boolean / BOOLEAN | Sim | Indica se a conta está ativa; padrão inicial `true` |

**Relacionamentos:** um usuário adotante pode registrar várias solicitações; um usuário voluntário pode estar vinculado a vários abrigos; usuários também podem aparecer como analistas de solicitações e voluntários em visitas.

## 5. Processo de Adoção — tabela `solicitacao_adocao`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `adotante_id` | Long / BIGINT | Sim | FK para `usuario.id` |
| `animal_id` | Long / BIGINT | Sim | FK para `animal.id` |
| `analisado_por_id` | Long / BIGINT | Não | FK para `usuario.id`; nulo enquanto não analisada |
| `justificativa` | String / VARCHAR(1000) | Sim | Justificativa apresentada pelo adotante |
| `telefone_contato` | String / VARCHAR(24) | Não | Telefone de contato para análise |
| `tipo_moradia` | String / VARCHAR(45) | Não | Tipo de moradia do adotante |
| `experiencia_animais` | String / VARCHAR(600) | Não | Experiência com animais |
| `disponibilidade` | String / VARCHAR(600) | Não | Disponibilidade informada |
| `aceita_documentacao` | boolean / BOOLEAN | Sim | Aceite da documentação; padrão `false` |
| `visita_agendada_em` | LocalDateTime / TIMESTAMP | Não | Data e hora de visita agendada |
| `triagem_contato` | boolean / BOOLEAN | Sim | Contato concluído |
| `triagem_documentos` | boolean / BOOLEAN | Sim | Verificação de documentos concluída |
| `triagem_entrevista` | boolean / BOOLEAN | Sim | Entrevista concluída |
| `triagem_ambiente` | boolean / BOOLEAN | Sim | Avaliação do ambiente concluída |
| `triagem_orientacoes` | boolean / BOOLEAN | Sim | Orientações concluídas |
| `observacoes_triagem` | String / VARCHAR(1000) | Não | Observações das etapas de triagem |
| `parecer` | String / VARCHAR(1000) | Não | Parecer registrado na análise |
| `status` | Enum / VARCHAR(20) | Sim | `PENDENTE`, `EM_ANALISE`, `APROVADA`, `REJEITADA` ou `CANCELADA`; padrão inicial `PENDENTE` |
| `solicitada_em` | LocalDateTime / TIMESTAMP | Sim | Data e hora do registro; padrão inicial é o momento de criação |
| `analisada_em` | LocalDateTime / TIMESTAMP | Não | Data e hora da conclusão da análise |

**Relacionamentos:** pertence a um adotante e a um animal; pode ter um analista e pode originar uma adoção formalizada.

### Formalização da adoção — tabela `adocao`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `solicitacao_id` | Long / BIGINT | Sim | FK única para `solicitacao_adocao.id` |
| `data_adocao` | LocalDate / DATE | Sim | Data da adoção; padrão inicial é a data atual |
| `termo_assinado` | boolean / BOOLEAN | Sim | Indica a assinatura do termo de responsabilidade |
| `observacoes` | String / VARCHAR(500) | Não | Observações sobre a formalização |

**Relacionamentos:** uma adoção está associada a uma solicitação; pode possuir várias visitas de acompanhamento.

## 6. Acompanhamento Pós-Adoção — tabela `visita_acompanhamento`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `adocao_id` | Long / BIGINT | Sim | FK para `adocao.id` |
| `voluntario_id` | Long / BIGINT | Sim | FK para `usuario.id` |
| `data_visita` | LocalDate / DATE | Sim | Data da visita ou contato |
| `observacoes` | String / VARCHAR(1000) | Sim | Registro do acompanhamento |
| `animal_bem_cuidado` | boolean / BOOLEAN | Sim | Avaliação dos cuidados; padrão inicial `true` |

## 7. Documento do Usuário — tabela `documento_usuario`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `id` | Long / BIGINT | Sim | Chave primária, gerada automaticamente |
| `usuario_id` | Long / BIGINT | Sim | FK para `usuario.id` |
| `tipo` | String / VARCHAR(30) | Sim | Tipo de documento |
| `nome_arquivo` | String / VARCHAR(120) | Sim | Nome original do arquivo |
| `mime` | String / VARCHAR(30) | Sim | Tipo de mídia do documento |
| `conteudo` | byte[] / BYTEA (PostgreSQL) | Sim | Conteúdo binário armazenado no backend |
| `criado_em` | LocalDateTime / TIMESTAMP | Sim | Data e hora do envio |

**Relacionamento:** cada documento pertence a um usuário. O conteúdo do documento não deve ser exposto na vitrine pública.

## 8. Tabela de associação `voluntario_abrigo`

| Campo | Tipo lógico | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `usuario_id` | Long / BIGINT | Sim | Referência ao usuário associado ao abrigo |
| `abrigo_id` | Long / BIGINT | Sim | Referência ao abrigo associado ao usuário |

A tabela é configurada por `@JoinTable` em `Usuario.abrigos`. A definição explícita de uma chave primária composta não aparece no código atual.

## 9. Enumerações

O diagrama mostra valores de referência para facilitar a leitura. A tabela abaixo registra todos os valores previstos no modelo da aplicação, inclusive os que não aparecem no resumo visual.

| Enumeração | Valores permitidos |
| --- | --- |
| `Perfil` | `ADMIN`, `VOLUNTARIO`, `ADOTANTE` |
| `Especie` | `CAO`, `GATO`, `OUTRA` |
| `Sexo` | `MACHO`, `FEMEA` |
| `Porte` | `PEQUENO`, `MEDIO`, `GRANDE` |
| `StatusAnimal` | `DISPONIVEL`, `EM_TRATAMENTO`, `EM_PROCESSO_ADOCAO`, `ADOTADO` |
| `StatusSolicitacao` | `PENDENTE`, `EM_ANALISE`, `APROVADA`, `REJEITADA`, `CANCELADA` |

## 10. Nota de compatibilidade com a implementação de imagens

As entidades `Animal` e `Vacina` possuem atualmente os campos opcionais `imagemDados` e `imagemMime`, além de controladores para o envio/consulta das imagens pela API Java. O [diagrama detalhado](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) inclui esses atributos, enquanto o SVG original permanece conceitual. O diretório `site-demo/` é usado como redirecionamento histórico do GitHub Pages; o frontend público atual está hospedado no Render e consulta uma API separada. A segurança, o consentimento/licença das fotografias e os testes de mídia para uso real continuam sujeitos à [Issue #18](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/18) e à [Issue #13](https://github.com/EloisaFazzio/Projeto_AdotaPet/issues/13).

## 11. Segurança e qualidade dos dados

- O campo `senha_hash` deve armazenar somente o hash da senha, nunca a senha original.
- Dados pessoais devem ser acessados somente por perfis autorizados e tratados de acordo com a LGPD.
- Restrições de negócio que envolvam múltiplos registros — como impedir solicitações ativas duplicadas ou rejeitar solicitações concorrentes — devem ser protegidas pela camada de serviço e, quando apropriado, por restrições transacionais no banco.
- Este dicionário descreve o mapeamento encontrado no código e deve ser atualizado quando entidades, anotações ou regras forem modificadas.

## 12. Conteúdo editável do site — tabela `conteudo_site`

| Campo | Tipo lógico | Obrigatório | Restrições / descrição |
| --- | --- | --- | --- |
| `chave` | String / VARCHAR | Sim | Chave primária definida pela aplicação; não possui `@GeneratedValue` |
| `valor` | String / VARCHAR(3000) | Sim | Texto editável do site, com `@Column(nullable=false, length=3000)` |

A classe `ConteudoSite` está no pacote `conteudo/`, separada das nove entidades do domínio de adoção. Portanto, o backend possui **dez entidades JPA** no total, mas apenas as nove centrais são mostradas no diagrama de classes do processo de adoção.
