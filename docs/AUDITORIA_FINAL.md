# Auditoria final do repositório AdotaPet — 2026

## Objetivo

Revisamos os arquivos da branch `main`, incluindo páginas HTML, CSS, JavaScript, backend Spring Boot, testes, documentação e workflows. Identificamos quais recursos fazem parte da entrega e organizamos a estrutura do repositório.

## Organização válida (não remover)

| Caminho | Uso |
| --- | --- |
| `src/main/java/` | Backend Spring Boot, modelos, JPA, controladores, regras e segurança |
| `src/main/resources/static/` | Interface original entregue pelo backend Java |
| `src/test/` | Testes Java |
| `tests/e2e/`, `playwright.config.mjs`, `package.json` | Testes automatizados de navegador |
| `site-demo/` | Página histórica de redirecionamento do GitHub Pages para o Render |
| `site-demo/demo-api.js` | Arquivo legado de demonstração; não substitui a API Spring Boot publicada |
| `docs/` | Diagramas, JPA, dicionário, documentação e homologação |
| `.github/workflows/` | Testes Java, frontend, integração e publicação gratuita |
| `Dockerfile`, `compose.yaml`, `.env.example` | Execução local/ambiente Docker; `.env` não é versionado |

**A separação é intencional:** `site-demo/` mantém o redirecionamento do endereço antigo no GitHub Pages, enquanto `src/main/resources/static/` contém a interface usada pelo backend e como base do frontend publicado no Render. Não remover uma delas apenas por causa dos nomes semelhantes.

## Arquivos removidos nesta limpeza (18 entradas, 9 por pasta)

Os arquivos abaixo não tinham referência de carregamento no HTML/CSS/JS inspecionado; mantêm-se recuperáveis no histórico Git. A limpeza foi aplicada **em ambas as cópias** para evitar resíduos.

- `galeria-final.js`: script que não é carregado por nenhum HTML ativo.
- `icons.svg`: conjunto SVG externo não referenciado; a interface utiliza ícones inline.
- `imagens-pets/banguela-girassol.webp`: variação sem referência.
- `imagens-pets/batmiau-heroi.webp`: variação sem referência.
- `imagens-pets/calopsita-fashion.webp`: variação sem referência.
- `imagens-pets/dona-confusao.webp`: variação sem referência.
- `imagens-pets/nazare-surpresa.webp`: variação sem referência.
- `imagens-pets/safadinha-borboleta.webp`: variação sem referência.
- `imagens-pets/zeca-flor.webp`: variação sem referência.

Os arquivos de fotos utilizados pela aplicação (por exemplo `batmiau.webp`, `banguela.webp`, `sol.webp`, `pinga.webp`) **foram preservados**. Imagens com nomes semelhantes não devem ser confundidas.

## Itens examinados e preservados por prudência

- `conteudo.html` e `conteudo.js`: a página não possui link direto no menu inicial, mas pode ser acessada diretamente e o script é usado por essa página. **Não é seguro classificá-los como arquivos fantasmas sem confirmar se a gestão de conteúdo ainda será utilizada.**
- `imagens-ongs/*.svg`: ilustrações/logotipos alternativos sem referência direta na interface atual. Mantidos por poderem integrar a documentação e o material gráfico do projeto; decidir separadamente sobre descarte definitivo.
- `fotos-demonstracao.js`, `fotos-pets-final.js`, `painel-final.js` e folhas CSS de ajustes: há referências nas páginas principais; apesar dos nomes de revisão, **não são arquivos fantasmas**.
- PRs e branches antigas, testes, documentação acadêmica e arquivos de configuração: fazem parte do histórico ou da execução local e não devem ser excluídos automaticamente.

## Verificações e condições da entrega

- Os PRs #20 e #28 foram integrados à `main`.
- O site público está em https://adotapet-site.onrender.com/; o endereço antigo do GitHub Pages redireciona para ele.
- O backend completo tem instruções para execução local em `docs/HOMOLOGACAO_LOCAL.md`.
- Os testes automatizados de Java, frontend, homologação full stack e instalação limpa Docker concluíram com sucesso na revisão da integração. O funcionamento das contas demonstrativas online e a conferência visual em todos os aparelhos dependem de validação específica.
- A publicação de dados reais ainda depende de segurança, LGPD, migrações e testes E2E, conforme Issue #13. Não declarar o backend pronto para produção.

## Histórico e manutenção

Não remover arquivos de imagens, migrations ou Java por suspeita apenas nominal. Para qualquer limpeza futura, verificar referências dinâmicas, endpoints, CSS e testes, abrir PR e confirmar execução da CI. Arquivos excluídos permanecem recuperáveis em commits anteriores.

## Complemento da revisão de consistência — 22/11/2026

- Na revisão histórica de 22/11 foram documentadas oito entidades. Na conferência do código em 30/11, identificamos **nove classes `@Entity`**, incluindo `DocumentoUsuario`. O SVG original mantém seis agrupamentos conceituais, enquanto o [novo diagrama detalhado](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) representa as nove classes.
- Corrigida omissão documental dos campos binários opcionais `imagem_dados` e de seus tipos MIME em `Animal` e `Vacina`, sem alterar o código ou remover recursos.
- Conferidos os controladores e testes de rastreabilidade; pendências de produção e de homologação manual permanecem identificadas nas Issues.

## Revisão documental de 30/11/2026

Foram comparados o README, o guia de instalação, a atualização da modelagem, o mapeamento JPA e o dicionário de dados com o código atual. Mantivemos o diagrama SVG original e acrescentamos um diagrama detalhado em Mermaid; também identificamos os campos de triagem da solicitação e a entidade de documentos dos usuários. Esta auditoria de consistência documental **não equivale a nova certificação de segurança, auditoria de produção ou execução integral dos testes**. A lista histórica de arquivos excluídos foi preservada.
