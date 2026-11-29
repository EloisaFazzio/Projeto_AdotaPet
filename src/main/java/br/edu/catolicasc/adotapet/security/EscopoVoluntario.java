package br.edu.catolicasc.adotapet.security;

import br.edu.catolicasc.adotapet.model.Animal;
import br.edu.catolicasc.adotapet.model.Usuario;
import br.edu.catolicasc.adotapet.model.enums.Perfil;
import br.edu.catolicasc.adotapet.repository.AbrigoRepository;
import br.edu.catolicasc.adotapet.repository.UsuarioRepository;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Restringe acesso operacional de voluntários aos abrigos a que foram vinculados. */
@Component
public class EscopoVoluntario {
    private final AbrigoRepository abrigos;
    private final UsuarioRepository usuarios;

    public EscopoVoluntario(AbrigoRepository abrigos, UsuarioRepository usuarios) {
        this.abrigos = abrigos;
        this.usuarios = usuarios;
    }

    public boolean ehVoluntario(Authentication auth) {
        return auth != null && auth.isAuthenticated() && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_VOLUNTARIO".equals(a.getAuthority()));
    }

    public Set<Long> abrigosPermitidos(Authentication auth) {
        if (!ehVoluntario(auth)) return Set.of();
        Usuario usuario = usuarios.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
        if (!usuario.isAtivo() || usuario.getPerfil() != Perfil.VOLUNTARIO)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return abrigos.findByVoluntariosId(usuario.getId()).stream()
                .map(a -> a.getId()).collect(Collectors.toSet());
    }

    public boolean autorizado(Authentication auth, Animal animal) {
        return !ehVoluntario(auth) || abrigosPermitidos(auth).contains(animal.getAbrigo().getId());
    }

    public void exigir(Authentication auth, Animal animal) {
        if (!autorizado(auth, animal))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Este animal pertence a uma organização diferente da sua.");
    }
}
