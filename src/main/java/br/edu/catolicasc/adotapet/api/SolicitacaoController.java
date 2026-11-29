package br.edu.catolicasc.adotapet.api;

import br.edu.catolicasc.adotapet.model.*;
import br.edu.catolicasc.adotapet.model.enums.*;
import br.edu.catolicasc.adotapet.repository.*;
import br.edu.catolicasc.adotapet.security.EscopoVoluntario;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class SolicitacaoController {
    private final SolicitacaoAdocaoRepository solicitacoes;
    private final AnimalRepository animais;
    private final UsuarioRepository usuarios;
    private final EscopoVoluntario escopo;

    public SolicitacaoController(SolicitacaoAdocaoRepository solicitacoes, AnimalRepository animais,
                                 UsuarioRepository usuarios, EscopoVoluntario escopo) {
        this.solicitacoes = solicitacoes; this.animais = animais; this.usuarios = usuarios;
        this.escopo = escopo;
    }

    public record NovoPedido(@NotNull Long animalId,
                              @NotBlank @Size(min=15,max=1000) String justificativa,
                              @NotBlank @Pattern(regexp="[+0-9()\\s-]{10,24}") String telefoneContato,
                              @NotBlank String tipoMoradia,
                              @Size(max=600) String experienciaAnimais,
                              @NotBlank @Size(max=600) String disponibilidade,
                              boolean aceitaDocumentacao) {}
    public record Parecer(@NotBlank String parecer) {}
    public record Triagem(java.time.LocalDateTime visitaAgendadaEm,
                         boolean contato, boolean documentos, boolean entrevista,
                         boolean ambiente, boolean orientacoes,
                         @Size(max=1000) String observacoes) {}
    public record PedidoResumo(Long id, Long animalId, String animal, Long adotanteId, String adotante,
                               StatusSolicitacao status, String justificativa, String parecer,
                               LocalDateTime solicitadaEm, String telefoneContato, String tipoMoradia,
                               String experienciaAnimais, String disponibilidade, boolean aceitaDocumentacao,
                               Long abrigoId, String ong, LocalDateTime visitaAgendadaEm,
                               boolean triagemContato, boolean triagemDocumentos,
                               boolean triagemEntrevista, boolean triagemAmbiente,
                               boolean triagemOrientacoes, String observacoesTriagem) {
        public static PedidoResumo of(SolicitacaoAdocao s) {
            return new PedidoResumo(s.getId(), s.getAnimal().getId(), s.getAnimal().getNome(),
                    s.getAdotante().getId(), s.getAdotante().getNome(), s.getStatus(), s.getJustificativa(), s.getParecer(), s.getSolicitadaEm(),
                    s.getTelefoneContato(), s.getTipoMoradia(), s.getExperienciaAnimais(),
                    s.getDisponibilidade(), s.isAceitaDocumentacao(),
                    s.getAnimal().getAbrigo().getId(), s.getAnimal().getAbrigo().getNome(),
                    s.getVisitaAgendadaEm(), s.isTriagemContato(), s.isTriagemDocumentos(),
                    s.isTriagemEntrevista(), s.isTriagemAmbiente(),
                    s.isTriagemOrientacoes(), s.getObservacoesTriagem());
        }
    }

    private PedidoResumo resumoEquipe(SolicitacaoAdocao s, Authentication auth) {
        PedidoResumo completo = PedidoResumo.of(s);
        if (escopo.autorizado(auth, s.getAnimal())) return completo;
        // Acompanhamento de outras ONGs: sem dados pessoais, telefone, documentos ou parecer.
        return new PedidoResumo(completo.id(), completo.animalId(), completo.animal(),
            null, "Adotante de outra ONG", completo.status(), "", null, completo.solicitadaEm(),
            null, null, null, null, false, completo.abrigoId(), completo.ong(),
            null, false, false, false, false, false, null);
    }

    private Usuario usuario(Authentication auth) {
        return usuarios.findByEmail(auth.getName())
                .filter(Usuario::isAtivo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
    private SolicitacaoAdocao pedido(Long id) {
        return solicitacoes.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada."));
    }

    @PostMapping("/solicitacoes")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADOTANTE')")
    @Transactional
    public PedidoResumo solicitar(@Valid @RequestBody NovoPedido entrada, Authentication auth) {
        Usuario adotante = usuario(auth);
        // Bloqueio serializa o teste de solicitação duplicada para o mesmo animal.
        Animal animal = animais.bloquearPorId(entrada.animalId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Animal não encontrado."));
        if (!animal.estaDisponivel()) throw new IllegalStateException("O animal não está disponível para adoção.");
        if (solicitacoes.existsByAdotanteIdAndAnimalIdAndStatusIn(adotante.getId(), animal.getId(),
                Set.of(StatusSolicitacao.PENDENTE, StatusSolicitacao.EM_ANALISE))) {
            throw new IllegalStateException("Você já possui uma solicitação ativa para este animal.");
        }
        if (!entrada.aceitaDocumentacao()) {
            throw new IllegalArgumentException("Confirme a disponibilidade para apresentar documentos à equipe por canal seguro.");
        }
        if (!List.of("CASA", "APARTAMENTO", "OUTRO").contains(entrada.tipoMoradia()))
            throw new IllegalArgumentException("Informe um tipo de moradia válido.");
        SolicitacaoAdocao s = new SolicitacaoAdocao();
        s.setTelefoneContato(entrada.telefoneContato().trim());
        s.setTipoMoradia(entrada.tipoMoradia());
        s.setExperienciaAnimais(entrada.experienciaAnimais() == null ? null : entrada.experienciaAnimais().trim());
        s.setDisponibilidade(entrada.disponibilidade().trim());
        s.setAceitaDocumentacao(true);
        s.setAdotante(adotante); s.setAnimal(animal); s.setJustificativa(entrada.justificativa().trim());
        return PedidoResumo.of(solicitacoes.saveAndFlush(s));
    }

    @GetMapping("/usuarios/me/solicitacoes")
    @PreAuthorize("hasRole('ADOTANTE')")
    @Transactional(readOnly = true)
    public List<PedidoResumo> meusPedidos(Authentication auth) {
        return solicitacoes.findByAdotanteId(usuario(auth).getId()).stream()
                .sorted(Comparator.comparing(SolicitacaoAdocao::getSolicitadaEm).reversed())
                .map(PedidoResumo::of).toList();
    }

    @GetMapping("/solicitacoes")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
    @Transactional(readOnly = true)
    public List<PedidoResumo> listar(@RequestParam(required = false) StatusSolicitacao status,
                                    Authentication auth) {
        List<SolicitacaoAdocao> pedidos = status == null ? solicitacoes.findAll() : solicitacoes.findByStatus(status);
        return pedidos.stream()
                .sorted(Comparator.comparing(SolicitacaoAdocao::getSolicitadaEm).reversed())
                .map(s -> resumoEquipe(s, auth)).toList();
    }

    /** RF08: adotante só pode consultar o próprio pedido; equipe pode consultar qualquer pedido. */
    @GetMapping("/solicitacoes/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO','ADOTANTE')")
    @Transactional(readOnly = true)
    public PedidoResumo consultar(@PathVariable Long id, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        Usuario atual = usuario(auth);
        escopo.exigir(auth, s.getAnimal());
        if (atual.getPerfil() == Perfil.ADOTANTE && !s.getAdotante().getId().equals(atual.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solicitação pertence a outro adotante.");
        }
        return PedidoResumo.of(s);
    }

    /** RF08: evita que alguém consulte solicitações de outro adotante via ID de usuário. */
    @GetMapping("/usuarios/{id}/solicitacoes")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO','ADOTANTE')")
    @Transactional(readOnly = true)
    public List<PedidoResumo> porUsuario(@PathVariable Long id, Authentication auth) {
        Usuario atual = usuario(auth);
        if (atual.getPerfil() == Perfil.ADOTANTE && !atual.getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Não é permitido consultar pedidos de outro adotante.");
        }
        if (!usuarios.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado.");
        }
        return solicitacoes.findByAdotanteId(id).stream()
                .filter(s -> escopo.autorizado(auth, s.getAnimal()))
                .sorted(Comparator.comparing(SolicitacaoAdocao::getSolicitadaEm).reversed())
                .map(PedidoResumo::of).toList();
    }

    @PatchMapping("/solicitacoes/{id}/cancelar")
    @PreAuthorize("hasRole('ADOTANTE')")
    @Transactional
    public PedidoResumo cancelar(@PathVariable Long id, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        if (!s.getAdotante().getId().equals(usuario(auth).getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solicitação pertence a outro adotante.");
        animais.bloquearPorId(s.getAnimal().getId());
        s.cancelar();
        liberarSePossivel(s.getAnimal());
        return PedidoResumo.of(s);
    }

    @PatchMapping("/solicitacoes/{id}/analisar")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
    @Transactional
    public PedidoResumo analisar(@PathVariable Long id, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        escopo.exigir(auth, s.getAnimal());
        animais.bloquearPorId(s.getAnimal().getId());
        s.iniciarAnalise(usuario(auth));
        return PedidoResumo.of(s);
    }

    @PatchMapping("/solicitacoes/{id}/triagem")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
    @Transactional
    public PedidoResumo salvarTriagem(@PathVariable Long id,
                                       @Valid @RequestBody Triagem entrada, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        escopo.exigir(auth, s.getAnimal());
        if (s.getStatus() != StatusSolicitacao.EM_ANALISE)
            throw new IllegalStateException("Inicie a análise antes de agendar a visita ou registrar o checklist.");
        s.setVisitaAgendadaEm(entrada.visitaAgendadaEm());
        s.setTriagemContato(entrada.contato());
        s.setTriagemDocumentos(entrada.documentos());
        s.setTriagemEntrevista(entrada.entrevista());
        s.setTriagemAmbiente(entrada.ambiente());
        s.setTriagemOrientacoes(entrada.orientacoes());
        s.setObservacoesTriagem(entrada.observacoes()==null?null:entrada.observacoes().trim());
        return PedidoResumo.of(s);
    }

    @PatchMapping("/solicitacoes/{id}/aprovar")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
    @Transactional
    public PedidoResumo aprovar(@PathVariable Long id, @Valid @RequestBody Parecer parecer, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        escopo.exigir(auth, s.getAnimal());
        animais.bloquearPorId(s.getAnimal().getId());
        Usuario analista = usuario(auth);
        if (!(s.isTriagemContato() && s.isTriagemDocumentos()
                && s.isTriagemEntrevista() && s.isTriagemAmbiente()
                && s.isTriagemOrientacoes())) {
            throw new IllegalStateException("Conclua o checklist de avaliação antes de aprovar a adoção.");
        }
        s.aprovar(analista, parecer.parecer());
        // RN04: todas as demais solicitações ativas do animal são rejeitadas.
        for (SolicitacaoAdocao outra : solicitacoes.findByAnimalId(s.getAnimal().getId())) {
            if (!outra.getId().equals(s.getId()) && outra.estaAtiva())
                outra.rejeitar(analista, "Outra solicitação foi aprovada para este animal.");
        }
        return PedidoResumo.of(s);
    }

    @PatchMapping("/solicitacoes/{id}/rejeitar")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
    @Transactional
    public PedidoResumo rejeitar(@PathVariable Long id, @Valid @RequestBody Parecer parecer, Authentication auth) {
        SolicitacaoAdocao s = pedido(id);
        escopo.exigir(auth, s.getAnimal());
        animais.bloquearPorId(s.getAnimal().getId());
        s.rejeitar(usuario(auth), parecer.parecer());
        liberarSePossivel(s.getAnimal());
        return PedidoResumo.of(s);
    }

    private void liberarSePossivel(Animal animal) {
        boolean existeEmAndamentoOuAprovada = solicitacoes.findByAnimalId(animal.getId()).stream()
                .anyMatch(s -> s.estaAtiva() || s.getStatus() == StatusSolicitacao.APROVADA);
        if (!existeEmAndamentoOuAprovada && animal.getStatus() == StatusAnimal.EM_PROCESSO_ADOCAO)
            animal.liberarParaAdocao();
    }
}
