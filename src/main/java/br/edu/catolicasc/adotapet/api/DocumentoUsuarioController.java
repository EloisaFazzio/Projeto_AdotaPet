package br.edu.catolicasc.adotapet.api;

import br.edu.catolicasc.adotapet.model.DocumentoUsuario;
import br.edu.catolicasc.adotapet.model.Usuario;
import br.edu.catolicasc.adotapet.model.enums.Perfil;
import br.edu.catolicasc.adotapet.repository.DocumentoUsuarioRepository;
import br.edu.catolicasc.adotapet.repository.UsuarioRepository;
import br.edu.catolicasc.adotapet.repository.SolicitacaoAdocaoRepository;
import br.edu.catolicasc.adotapet.security.EscopoVoluntario;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/** Arquivos privados: adotantes, administradores e voluntários vinculados à ONG da solicitação. */
@RestController
@RequestMapping("/api/documentos-usuarios")
@PreAuthorize("hasAnyRole('ADMIN','ADOTANTE','VOLUNTARIO')")
public class DocumentoUsuarioController {
    private static final long LIMITE_BYTES=2L*1024*1024;
    private static final Set<String> TIPOS=Set.of("IDENTIFICACAO","RESIDENCIA","FOTO_AMBIENTE");
    private final DocumentoUsuarioRepository documentos;
    private final UsuarioRepository usuarios;
    private final SolicitacaoAdocaoRepository solicitacoes;
    private final EscopoVoluntario escopo;

    public DocumentoUsuarioController(DocumentoUsuarioRepository documentos,UsuarioRepository usuarios,
                                      SolicitacaoAdocaoRepository solicitacoes,EscopoVoluntario escopo){
        this.documentos=documentos;
        this.usuarios=usuarios;
        this.solicitacoes=solicitacoes;
        this.escopo=escopo;
    }

    public record ArquivoResumo(Long id,String tipo,String nomeArquivo,LocalDateTime criadoEm) {
        static ArquivoResumo of(DocumentoUsuario a){
            return new ArquivoResumo(a.getId(),a.getTipo(),a.getNomeArquivo(),a.getCriadoEm());
        }
    }

    private Usuario autorizado(Long usuarioId,Authentication autenticacao,boolean alterar){
        if(autenticacao==null||!autenticacao.isAuthenticated())
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        Usuario atual=usuarios.findByEmail(autenticacao.getName())
                .orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if(!atual.isAtivo())
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Acesso não autorizado.");
        boolean titular=atual.getId().equals(usuarioId) && atual.getPerfil()==Perfil.ADOTANTE;
        boolean administrador=atual.getPerfil()==Perfil.ADMIN;
        boolean voluntarioAutorizado=!alterar && atual.getPerfil()==Perfil.VOLUNTARIO
                && escopo.ehVoluntario(autenticacao)
                && solicitacoes.findByAdotanteId(usuarioId).stream()
                   .anyMatch(p -> escopo.autorizado(autenticacao,p.getAnimal()));
        if(!(titular || administrador || voluntarioAutorizado))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Documento privado.");
        Usuario dono=usuarios.findById(usuarioId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Usuário não encontrado."));
        if(dono.getPerfil()!=Perfil.ADOTANTE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Anexos destinados à avaliação de adotantes.");
        return dono;
    }

    @GetMapping("/usuario/{id}")
    @Transactional(readOnly=true)
    public List<ArquivoResumo> listar(@PathVariable Long id,Authentication auth){
        autorizado(id,auth,false);
        return documentos.findByUsuarioIdOrderByCriadoEmDesc(id).stream().map(ArquivoResumo::of).toList();
    }

    private String mimeSeguro(byte[] bytes){
        if(bytes.length>=4 && bytes[0]=='%' && bytes[1]=='P' && bytes[2]=='D' && bytes[3]=='F')
            return "application/pdf";
        if(bytes.length>=8 && (bytes[0]&255)==137 && bytes[1]=='P' && bytes[2]=='N'
                && bytes[3]=='G' && (bytes[4]&255)==13 && (bytes[5]&255)==10)
            return "image/png";
        if(bytes.length>=3 && (bytes[0]&255)==255 && (bytes[1]&255)==216 && (bytes[2]&255)==255)
            return "image/jpeg";
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Envie apenas PDF, JPG ou PNG.");
    }

    @PostMapping(value="/usuario/{id}",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ArquivoResumo anexar(@PathVariable Long id,@RequestParam("tipo") String tipo,
            @RequestParam("arquivo") MultipartFile arquivo,Authentication auth) throws IOException {
        Usuario dono=autorizado(id,auth,true);
        if(!TIPOS.contains(tipo)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Tipo de documento inválido.");
        if(arquivo.isEmpty()||arquivo.getSize()>LIMITE_BYTES)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"O arquivo deve ter até 2 MB.");
        byte[] dados=arquivo.getBytes();
        String mime=mimeSeguro(dados);
        if(tipo.equals("FOTO_AMBIENTE") && mime.equals("application/pdf"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Envie uma foto JPG ou PNG para o ambiente.");
        DocumentoUsuario doc=new DocumentoUsuario();
        doc.setUsuario(dono);doc.setTipo(tipo);doc.setMime(mime);
        doc.setNomeArquivo(("anexo-"+tipo.toLowerCase()+(mime.equals("application/pdf")?".pdf":mime.equals("image/png")?".png":".jpg")));
        doc.setConteudo(dados);
        return ArquivoResumo.of(documentos.save(doc));
    }

    private DocumentoUsuario obter(Long id,Authentication auth,boolean alterar){
        DocumentoUsuario doc=documentos.findById(id)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        autorizado(doc.getUsuario().getId(),auth,alterar);
        return doc;
    }

    @GetMapping("/{id}/download")
    @Transactional(readOnly=true)
    public ResponseEntity<byte[]> baixar(@PathVariable Long id,Authentication auth){
        DocumentoUsuario doc=obter(id,auth,false);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(doc.getMime()))
                .header(HttpHeaders.CACHE_CONTROL,"no-store")
                .header("X-Content-Type-Options","nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\""+doc.getNomeArquivo()+"\"")
                .body(doc.getConteudo());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void excluir(@PathVariable Long id,Authentication auth){
        documentos.delete(obter(id,auth,true));
    }
}
