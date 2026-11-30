# Painel operacional AdotaPet — Etapa 2

## Integração do painel

Integramos o painel operacional à branch `main`, junto com o backend, a API e o site público. Para executar o sistema completo, seguimos o [guia de homologação](HOMOLOGACAO_LOCAL.md).

## Executar o projeto

**Para visitantes, a opção recomendada é Docker Desktop**, seguindo o [guia público de instalação](HOMOLOGACAO_LOCAL.md). O exemplo abaixo é apenas para desenvolvedores que preferem executar diretamente com Java 17 e Maven, configurando uma conta local no PowerShell:

```powershell
$env:ADOTAPET_ADMIN_EMAIL = "admin@exemplo.com"
$env:ADOTAPET_ADMIN_PASSWORD = "<defina-uma-senha-forte-com-12-ou-mais-caracteres>"
$env:ADOTAPET_ADMIN_NAME = "Administradora"
mvn spring-boot:run
```

Esses valores são **exemplos**, não credenciais reais. Em produção também defina `JWT_SECRET` (Base64 de 32 ou mais bytes) e use HTTPS + banco PostgreSQL com migrações versionadas.

Acesse `http://localhost:8080`, faça login como ADMIN e clique em **Área da ONG** para abrir `/painel.html`.

## Fluxo de uso recomendado

1. **Abrigos (ADMIN):** cadastre um abrigo e sua capacidade. Editar a capacidade para baixo da ocupação é bloqueado.
2. **Usuários (ADMIN):** crie usuários VOLUNTARIO e vincule-os a um abrigo. Somente voluntários ativos podem ser vinculados.
3. **Animais (ADMIN/VOLUNTARIO):** cadastre animais, preenchendo espécie, porte, sexo e abrigo. O catálogo público mostra apenas DISPONIVEL.
4. **Vacinas (ADMIN):** cadastre o catálogo com a espécie-alvo e um intervalo de doses opcional.
5. **Vacinações (equipe):** registre uma dose em um animal, consulte o histórico e acompanhe as vencidas.
6. **Site público (ADOTANTE):** faça autocadastro, consulte um animal DISPONIVEL e envie justificativa para adoção.
7. **Solicitações (equipe):** inicie análise, aprove ou rejeite com parecer. A aprovação rejeita outros pedidos ativos para o mesmo animal.
8. **Adoções (equipe):** formalize apenas solicitações APROVADAS com termo assinado; depois consulte a adoção e registre visitas (voluntários).
9. **Relatórios (ADMIN):** consulte animais por status, vacinações vencidas e adoções formalizadas por período.

## Proteções e limitações conhecidas

- Apenas o **backend** efetivamente autoriza os acessos; ocultar uma aba no frontend não substitui o controle de permissões.
- O frontend usa `sessionStorage` para a sessão da aba; uma estratégia mais segura de armazenamento/renovação de tokens deve ser avaliada antes da produção (Issue #13).
- A vitrine pública exibe o catálogo acadêmico de animais com fotografias versionadas. As entidades `Animal` e `Vacina` também possuem campos opcionais de mídia no backend, descritos no [Dicionário de Dados](Dicion%C3%A1rio%20de%20Dados.md).
- O painel exibe até **36 animais por status**; criar consulta paginada própria para grandes volumes.
- A listagem de solicitações e adoções ainda não é paginada.

## Endpoints de apoio

Em desenvolvimento, consultamos a documentação OpenAPI em `/swagger-ui.html`. Use o token obtido em `POST /api/auth/login` para testar rotas protegidas.

## Recursos incorporados ao modelo atual

A solicitação de adoção permite registrar motivo, dados de contato e de moradia, experiência com animais, agendamento de visita e checklist de triagem. Os documentos pertencem à entidade `DocumentoUsuario` e devem ser tratados como anexos privados. O [Diagrama de Classe atual](Diagrama%20de%20Classe%20-%20Modelo%20Atual.md) e o [Mapeamento JPA](Mapeamento%20de%20Entidades%20JPA.md) detalham as nove entidades persistentes. Estas descrições não significam que dados reais estejam autorizados no protótipo.
