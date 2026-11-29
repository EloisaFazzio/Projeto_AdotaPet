package br.edu.catolicasc.adotapet;

import br.edu.catolicasc.adotapet.model.Abrigo;
import br.edu.catolicasc.adotapet.model.Animal;
import br.edu.catolicasc.adotapet.model.Usuario;
import br.edu.catolicasc.adotapet.model.enums.*;
import br.edu.catolicasc.adotapet.repository.*;
import br.edu.catolicasc.adotapet.security.JwtService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class EscopoOrganizacaoIntegracaoTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UsuarioRepository usuarios;
    @Autowired AbrigoRepository abrigos;
    @Autowired AnimalRepository animais;
    @Autowired JwtService jwt;

    private Usuario usuario(Perfil perfil) {
        Usuario u = new Usuario();
        u.setNome("Pessoa teste");
        u.setEmail("escopo-" + UUID.randomUUID() + "@example.com");
        u.setSenhaHash("hash-de-teste");
        u.setPerfil(perfil);
        u.setAtivo(true);
        return usuarios.saveAndFlush(u);
    }
    private Abrigo abrigo(String nome) {
        Abrigo a = new Abrigo();
        a.setNome(nome);
        a.setEndereco("Rua Exemplo, 1");
        a.setCidade("Jaraguá do Sul");
        a.setUf("SC");
        a.setCapacidade(10);
        return abrigos.saveAndFlush(a);
    }
    private Animal animal(Abrigo abrigo, String nome) {
        Animal a = new Animal();
        a.setNome(nome);
        a.setEspecie(Especie.CAO);
        a.setSexo(Sexo.FEMEA);
        a.setPorte(Porte.MEDIO);
        a.setAbrigo(abrigo);
        return animais.saveAndFlush(a);
    }
    private String token(Usuario u) { return "Bearer " + jwt.gerar(u.getEmail()); }

    @Test
    @Transactional
    void voluntarioVeESoPodeGerenciarAnimaisDosSeusAbrigos() throws Exception {
        Usuario voluntario = usuario(Perfil.VOLUNTARIO);
        Usuario admin = usuario(Perfil.ADMIN);
        Abrigo proprio = abrigo("ONG vinculada");
        Abrigo outro = abrigo("ONG sem vínculo");
        proprio.adicionarVoluntario(voluntario);
        usuarios.saveAndFlush(voluntario);
        Animal autorizado = animal(proprio, "Animal autorizado");
        Animal restrito = animal(outro, "Animal restrito");

        String lista = mvc.perform(get("/api/animais?status=DISPONIVEL&size=36")
                .header("Authorization", token(voluntario)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode itens = mapper.readTree(lista).get("content");
        assertTrue(itens.isArray());
        assertTrue(itens.findValuesAsText("nome").contains(autorizado.getNome()));
        assertFalse(itens.findValuesAsText("nome").contains(restrito.getNome()));

        mvc.perform(get("/api/animais/{id}", restrito.getId())
                .header("Authorization", token(voluntario))).andExpect(status().isForbidden());
        mvc.perform(get("/api/abrigos?minhas=true")
                .header("Authorization", token(voluntario)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("ONG vinculada"))
                .andExpect(jsonPath("$.length()").value(1));

        String entrada = mapper.writeValueAsString(Map.of(
                "nome", "Outro animal", "especie", "CAO", "sexo", "FEMEA",
                "porte", "MEDIO", "abrigoId", outro.getId(), "castrado", false));
        mvc.perform(post("/api/animais").header("Authorization", token(voluntario))
                .contentType(MediaType.APPLICATION_JSON).content(entrada))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/animais/{id}", restrito.getId())
                .header("Authorization", token(voluntario)))
                .andExpect(status().isForbidden());

        String listaAdmin = mvc.perform(get("/api/animais?status=DISPONIVEL&size=36")
                .header("Authorization", token(admin)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertTrue(mapper.readTree(listaAdmin).get("content").findValuesAsText("nome").contains(restrito.getNome()));
    }
}
