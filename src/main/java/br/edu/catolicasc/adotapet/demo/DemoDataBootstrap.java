package br.edu.catolicasc.adotapet.demo;

import br.edu.catolicasc.adotapet.model.*;
import br.edu.catolicasc.adotapet.model.enums.*;
import br.edu.catolicasc.adotapet.repository.*;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** Registros explicitamente fictícios para homologação local; nunca habilite em produção. */
@Configuration
@Profile("dev")
@ConditionalOnProperty(name = "adotapet.demo.seed", havingValue = "true")
public class DemoDataBootstrap {
    @Bean
    ApplicationRunner dadosDemonstracao(AbrigoRepository abrigos, AnimalRepository animais,
            VacinaRepository vacinas, VacinacaoAnimalRepository aplicacoes,
            UsuarioRepository usuarios, SolicitacaoAdocaoRepository pedidos,
            AdocaoRepository adocoes, VisitaAcompanhamentoRepository visitas,
            PasswordEncoder encoder, TransactionTemplate tx) {
        return args -> tx.executeWithoutResult(status -> {
            // Apenas um banco novo e vazio recebe o cenário fictício.
            // Não misturar demonstração com cadastros locais já existentes.
            if (abrigos.count() > 0 || animais.count() > 0 || pedidos.count() > 0) return;
            String[][] locais = {
                {"DEMO — Lar Amigo Jaraguá", "Jaraguá do Sul"},
                {"DEMO — Patas de Schroeder", "Schroeder"},
                {"DEMO — Rede Animal Guaramirim", "Guaramirim"},
                {"DEMO — Cuidado em Corupá", "Corupá"}
            };
            Abrigo[] rede = new Abrigo[locais.length];
            for (int i = 0; i < locais.length; i++) {
                Abrigo a = new Abrigo();
                a.setNome(locais[i][0]); a.setEndereco("Endereço fictício — somente demonstração");
                a.setCidade(locais[i][1]); a.setUf("SC"); a.setCapacidade(30);
                rede[i] = abrigos.save(a);
            }
            String[][] pets = {
                {"Luna","CAO","FEMEA","PEQUENO","0","","Carinhosa e tranquila, gosta de companhia."},
                {"Thor","CAO","MACHO","GRANDE","1","","Brincalhão e cheio de energia."},
                {"Mimi","GATO","FEMEA","PEQUENO","2","","Curiosa e acostumada a ambientes internos."},
                {"Bento","GATO","MACHO","MEDIO","3","","Gosta de carinho e de lugares confortáveis."},
                {"Nina","CAO","FEMEA","MEDIO","1","","Adora caminhadas e brincadeiras."},
                {"Tobias","CAO","MACHO","PEQUENO","2","","Companheiro e sociável."},
                {"Amora","GATO","FEMEA","PEQUENO","3","","Gatinha dócil e curiosa."},
                {"Pipoca","OUTRA","FEMEA","PEQUENO","0","Coelho","Coelhinha calma, precisa de ambiente seguro."},
                {"Mel","CAO","FEMEA","GRANDE","2","","Muito afetuosa e ativa."},
                {"Batmiau","GATO","MACHO","MEDIO","0","","Sociável e atento ao ambiente."},
                {"Fred","CAO","MACHO","MEDIO","3","","Amigável e curioso."},
                {"Sol","OUTRA","MACHO","PEQUENO","1","Porquinho-da-índia","Pequeno e delicado, requer cuidados específicos."},
                {"Bela","CAO","FEMEA","PEQUENO","0","","Gosta de colo e carinho."},
                {"Chico","GATO","MACHO","PEQUENO","1","","Brinca bastante e gosta de explorar."},
                {"Dora","CAO","FEMEA","MEDIO","2","","Esperta e muito companheira."},
                {"Oliver","GATO","MACHO","PEQUENO","3","","Tranquilo, procura um lar acolhedor."}
            };
            Animal[] lista = new Animal[pets.length];
            for (int i = 0; i < pets.length; i++) {
                String[] p = pets[i]; Animal a = new Animal();
                a.setNome(p[0]); a.setEspecie(Especie.valueOf(p[1]));
                a.setSexo(Sexo.valueOf(p[2])); a.setPorte(Porte.valueOf(p[3]));
                a.setAbrigo(rede[Integer.parseInt(p[4])]); a.setRaca(p[5].isBlank()?null:p[5]);
                a.setDescricao(p[6]);
                a.setDataNascimento(LocalDate.now().minusMonths(10 + i * 3L));
                a.setCastrado(i % 3 == 0);
                lista[i] = animais.save(a);
            }
            String[][] nomesVacinas = {{"Antirrábica canina","CAO"}, {"V8 canina","CAO"},
                {"Antirrábica felina","GATO"}, {"V4 felina","GATO"}};
            Vacina[] catalogo = new Vacina[nomesVacinas.length];
            for (int i = 0; i < nomesVacinas.length; i++) {
                Vacina vacina = new Vacina(); vacina.setNome(nomesVacinas[i][0]);
                vacina.setEspecieAlvo(Especie.valueOf(nomesVacinas[i][1])); vacina.setIntervaloDias(365);
                catalogo[i] = vacinas.save(vacina);
            }
            for (int i = 0; i < 8; i++) {
                Animal a = lista[i];
                Vacina v = a.getEspecie() == Especie.CAO ? catalogo[i % 2] :
                           a.getEspecie() == Especie.GATO ? catalogo[2 + (i % 2)] : null;
                if (v == null) continue;
                VacinacaoAnimal dose = new VacinacaoAnimal(); dose.setAnimal(a); dose.setVacina(v);
                dose.setDataAplicacao(LocalDate.now().minusDays(35 + i * 12));
                dose.setProximaDose(dose.getDataAplicacao().plusDays(365));
                dose.setVeterinario("Profissional fictício — demonstração");
                aplicacoes.save(dose);
            }
            // Voluntário fictício vinculado a um abrigo; senha aleatória não divulgada.
            Usuario voluntario = new Usuario();
            voluntario.setNome("Voluntário demonstrativo");
            voluntario.setEmail("voluntario-demo@example.invalid");
            voluntario.setSenhaHash(encoder.encode(UUID.randomUUID().toString()));
            voluntario.setPerfil(Perfil.VOLUNTARIO); voluntario.setAtivo(true);
            voluntario.setCidade("Jaraguá do Sul");
            voluntario.getAbrigos().add(rede[0]);
            usuarios.save(voluntario);
            // Diferentes situações do processo para demonstração das telas e relatórios.
            lista[4].setStatus(StatusAnimal.EM_TRATAMENTO);
            animais.save(lista[4]);
            // Tutores fictícios não recebem senha pública ou compartilhada.
            for (int i = 0; i < 4; i++) {
                Usuario tutor = new Usuario();
                tutor.setNome("Tutor demonstrativo " + (i + 1));
                tutor.setEmail("tutor-demo-" + (i+1) + "@example.invalid");
                tutor.setSenhaHash(encoder.encode(UUID.randomUUID().toString()));
                tutor.setPerfil(Perfil.ADOTANTE); tutor.setAtivo(true);
                tutor.setCidade(locais[i][1]); usuarios.save(tutor);
                SolicitacaoAdocao pedido = new SolicitacaoAdocao();
                pedido.setAdotante(tutor); pedido.setAnimal(lista[i]);
                pedido.setJustificativa("Tenho interesse em conhecer o animal e seguir todas as etapas da adoção responsável.");
                if (i < 3) {
                    pedido.iniciarAnalise(voluntario);
                    pedido.setTriagemContato(true);
                    pedido.setTriagemEntrevista(true);
                    pedido.setObservacoesTriagem("Triagem fictícia para demonstração acadêmica.");
                    if (i == 0) pedido.aprovar(voluntario, "Aprovada para demonstração.");
                    if (i == 2) pedido.rejeitar(voluntario, "Não aprovada para demonstração.");
                }
                pedidos.save(pedido);
                if (i == 0) {
                    Adocao adocao = Adocao.formalizar(pedido, true,
                            "Termo fictício assinado para a apresentação acadêmica.");
                    adocao.setDataAdocao(LocalDate.now().minusDays(7));
                    adocoes.save(adocao);
                    VisitaAcompanhamento visita = adocao.registrarVisita(voluntario,
                            LocalDate.now().minusDays(2),
                            "Acompanhamento fictício: animal bem cuidado.", true);
                    visitas.save(visita);
                }
            }
        });
    }
}
