package br.edu.catolicasc.adotapet.api;

import br.edu.catolicasc.adotapet.model.*;
import br.edu.catolicasc.adotapet.repository.*;
import br.edu.catolicasc.adotapet.security.EscopoVoluntario;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/adocoes")
@PreAuthorize("hasAnyRole('ADMIN','VOLUNTARIO')")
public class AdocaoController {
    private final AdocaoRepository adocoes;
    private final SolicitacaoAdocaoRepository solicitacoes;
    private final AnimalRepository animais;
    private final UsuarioRepository usuarios;
    private final VisitaAcompanhamentoRepository visitas;
    private final EscopoVoluntario escopo;

    public AdocaoController(AdocaoRepository adocoes, SolicitacaoAdocaoRepository solicitacoes,
                            AnimalRepository animais, UsuarioRepository usuarios,
                            VisitaAcompanhamentoRepository visitas, EscopoVoluntario escopo) {
        this.adocoes = adocoes; this.solicitacoes = solicitacoes;
        this.animais = animais; this.usuarios = usuarios; this.visitas = visitas;
        this.escopo = escopo;
    }
    public record Formalizacao(@NotNull Long solicitacaoId, boolean termoAssinado, String observacoes) {}
    public record AdocaoResumo(Long id, Long solicitacaoId, String animal, LocalDate dataAdocao, boolean termoAssinado) {
        public static AdocaoResumo of(Adocao a) {
            return new AdocaoResumo(a.getId(), a.getSolicitacao().getId(),
                    a.getSolicitacao().getAnimal().getNome(), a.getDataAdocao(), a.isTermoAssinado());
        }
    }
    public record NovaVisita(@NotNull LocalDate dataVisita, @NotBlank String observacoes,
                             boolean animalBemCuidado) {}
    public record VisitaResumo(Long id, Long adocaoId, LocalDate dataVisita, String observacoes, boolean animalBemCuidado) {
        static VisitaResumo of(VisitaAcompanhamento v) {
            return new VisitaResumo(v.getId(), v.getAdocao().getId(), v.getDataVisita(),
                    v.getObservacoes(), v.isAnimalBemCuidado());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public AdocaoResumo formalizar(@Valid @RequestBody Formalizacao entrada, Authentication auth) {
        SolicitacaoAdocao s = solicitacoes.findById(entrada.solicitacaoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Solicitação não encontrada."));
        escopo.exigir(auth, s.getAnimal());
        animais.bloquearPorId(s.getAnimal().getId());
        if (adocoes.findBySolicitacaoId(s.getId()).isPresent()) throw new IllegalStateException("Adoção já formalizada.");
        Adocao a = Adocao.formalizar(s, entrada.termoAssinado(), entrada.observacoes());
        return AdocaoResumo.of(adocoes.saveAndFlush(a));
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public AdocaoResumo detalhe(@PathVariable Long id, Authentication auth) {
        Adocao a = adocoes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adoção não encontrada."));
        escopo.exigir(auth, a.getSolicitacao().getAnimal());
        return AdocaoResumo.of(a);
    }

    /** RF10: consulta adoções formalizadas, opcionalmente por período. */
    @GetMapping
    @Transactional(readOnly = true)
    public List<AdocaoResumo> listar(@RequestParam(required = false) LocalDate de,
                                     @RequestParam(required = false) LocalDate ate, Authentication auth) {
        if ((de == null) != (ate == null)) {
            throw new IllegalArgumentException("Informe as duas datas (de e ate) ou nenhuma.");
        }
        if (de != null && ate.isBefore(de)) {
            throw new IllegalArgumentException("Data final anterior à inicial.");
        }
        List<Adocao> resultado = de == null ? adocoes.findAll() : adocoes.findByDataAdocaoBetween(de, ate);
        return resultado.stream()
                .filter(a -> escopo.autorizado(auth, a.getSolicitacao().getAnimal()))
                .sorted(java.util.Comparator.comparing(Adocao::getDataAdocao).reversed())
                .map(AdocaoResumo::of).toList();
    }

    @PostMapping("/{id}/visitas")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('VOLUNTARIO')")
    @Transactional
    public VisitaResumo registrarVisita(@PathVariable Long id, @Valid @RequestBody NovaVisita entrada, Authentication auth) {
        Adocao a = adocoes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adoção não encontrada."));
        escopo.exigir(auth, a.getSolicitacao().getAnimal());
        Usuario voluntario = usuarios.findByEmail(auth.getName())
                .filter(Usuario::isAtivo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        VisitaAcompanhamento visita = a.registrarVisita(voluntario, entrada.dataVisita(),
                entrada.observacoes(), entrada.animalBemCuidado());
        return VisitaResumo.of(visitas.saveAndFlush(visita));
    }

    @GetMapping("/{id}/visitas")
    @Transactional(readOnly = true)
    public List<VisitaResumo> listarVisitas(@PathVariable Long id, Authentication auth) {
        Adocao adocao = adocoes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Adoção não encontrada."));
        escopo.exigir(auth, adocao.getSolicitacao().getAnimal());
        return visitas.findByAdocaoIdOrderByDataVisitaAsc(id).stream().map(VisitaResumo::of).toList();
    }
}
