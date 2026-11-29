package br.edu.catolicasc.adotapet.repository;

import br.edu.catolicasc.adotapet.model.DocumentoUsuario;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentoUsuarioRepository extends JpaRepository<DocumentoUsuario,Long> {
    List<DocumentoUsuario> findByUsuarioIdOrderByCriadoEmDesc(Long id);
}
