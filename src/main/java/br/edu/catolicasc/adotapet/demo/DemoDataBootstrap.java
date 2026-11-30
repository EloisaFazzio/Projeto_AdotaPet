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
            // Catálogo reproduz os 16 animais do site publicado em 29/11/2026.
            // Nomes, espécies, descrições, abrigos e fotografias são preservados.
            String[][] pets = {
                {"Butterfly Paraguaia","CAO","FEMEA","PEQUENO","0","","A Butterfly tem nome de artista internacional, mas o maior talento é encontrar farelos num raio de três cômodos. Sua agenda é simples: café da manhã, reunião com a bolinha e aplausos antes do cochilo.","butterfly-paraguaia","true"},
                {"Zé do Caixão","CAO","MACHO","GRANDE","1","","O Zé tem nome de quem mora num casarão misterioso, mas tem medo de aspirador de pó. Quando a máquina aparece, ele pede demissão do cargo de corajoso e se esconde atrás da primeira almofada.","ze-do-caixao","true"},
                {"Nazaré","GATO","FEMEA","PEQUENO","2","","Nazaré não deixa passar uma novidade na vizinhança: observa tudo pela janela, registra mentalmente cada pombo e ainda olha para você como quem pergunta por que o almoço está cinco minutos atrasado.","nazare","true"},
                {"Botox","GATO","MACHO","MEDIO","3","","Botox nasceu para a fotografia: sempre aparece com expressão de quem não aprovou a iluminação. Em casa, porém, abandona a pose de modelo por um carinho atrás da orelha e um cantinho quente.","botox","true"},
                {"Credosvaldo","CAO","MACHO","PEQUENO","0","","Credosvaldo tem nome de contador que declara imposto de renda adiantado. Sua especialidade, no entanto, é auditar o estoque de petiscos e emitir um latido quando a despensa está abaixo da meta.","credosvaldo","true"},
                {"Zeca Padoguinho","CAO","MACHO","PEQUENO","1","","Zeca Padoguinho não sabe fazer pão, mas conhece de longe o som de um pacote abrindo. Todos os dias ele faz inspeção na cozinha e cobra sua comissão em carinho, nunca em dinheiro.","zeca-padoguinho","true"},
                {"Fiapo","CAO","FEMEA","PEQUENO","2","","Fiapo é cachorro, mas acredita ter tamanho de caminhão. Faz patrulhas muito sérias pelo quintal até encontrar uma folha seca; aí a investigação vira brincadeira e termina em um cochilo estratégico.","fiapo","true"},
                {"Pinga","CAO","FEMEA","PEQUENO","3","","Pinga tem três hobbies: procurar o melhor lugar no sofá, vigiar a hora do lanche e fingir que não ouviu quando chamam para o banho. Para carinho, porém, sua audição funciona perfeitamente.","pinga","true"},
                {"Vendida","CAO","FEMEA","MEDIO","0","","Vendida tem nome de promoção imperdível, mas ninguém leva esse amor sem assinar o contrato do carinho. Sua cláusula favorita: cafuné obrigatório e direito a acompanhar os humanos pela casa.","vendida","true"},
                {"Batmiau","GATO","MACHO","MEDIO","1","","Batmiau trabalha no turno da noite como fiscal de barulhos suspeitos. Já investigou uma sacola, três sombras e o próprio rabo. Todos os casos foram encerrados por falta de provas e excesso de sono.","batmiau","true"},
                {"Ximico e Ximiquinho","CAO","MACHO","MEDIO","2","","Ximico e Ximiquinho são especialistas em reuniões que poderiam ser um e-mail: um corre atrás da bolinha e o outro convoca a torcida. No fim, ambos votam por mais petiscos.","ximico-e-ximquinho","true"},
                {"Sol","OUTRA","MACHO","PEQUENO","3","Porquinho-da-índia","Sol é um porquinho-da-índia com gosto refinado: considera uma folha de alface uma ocasião especial e recebe cada verdura como se fosse um banquete. O único problema é que a festa acaba rápido.","sol","false"},
                {"Chiquinha","OUTRA","FEMEA","PEQUENO","0","Calopsita","Chiquinha é uma calopsita que leva a comunicação muito a sério. Faz anúncios importantes sobre a chegada do café, comenta a movimentação da casa e ainda exige que respeitem seu horário de descanso.","chiquinha","false"},
                {"Viagra","GATO","MACHO","PEQUENO","1","","Viagra tem nome que faz a veterinária conferir a ficha duas vezes. Ele prefere ignorar a fama e se dedicar ao que realmente importa: dominar a almofada macia e ser o primeiro a notar uma caixa vazia.","viagra","true"},
                {"Banguela","CAO","FEMEA","MEDIO","2","","Banguela tem cara de quem sabe guardar segredo, mas entrega tudo com o rabo abanando. Se você trouxer um brinquedo novo, ele organiza uma cerimônia de inauguração que dura até a hora do jantar.","banguela","true"},
                {"Piolho Negão","GATO","MACHO","PEQUENO","3","","Piolho Negão se considera gerente do sol da tarde. Muda de cadeira conforme a luz caminha pela sala e avalia cada lugar com extrema exigência. Seu relatório diário sempre termina em ronronadas.","piolho-negao","true"}
            };
            Animal[] lista = new Animal[pets.length];
            for (int i = 0; i < pets.length; i++) {
                String[] p = pets[i]; Animal a = new Animal();
                a.setNome(p[0]); a.setEspecie(Especie.valueOf(p[1]));
                a.setSexo(Sexo.valueOf(p[2])); a.setPorte(Porte.valueOf(p[3]));
                a.setAbrigo(rede[Integer.parseInt(p[4])]); a.setRaca(p[5].isBlank() ? null : p[5]);
                a.setDescricao(p[6]);
                a.setDataNascimento(LocalDate.of(2024, 3, 1));
                a.setDataResgate(LocalDate.of(2026, 11, 29));
                a.setCastrado(Boolean.parseBoolean(p[8]));
                a.setStatus(StatusAnimal.DISPONIVEL);
                // Foto original já está versionada no repositório e empacotada no JAR.
                String recurso = "static/imagens-pets/" + p[7] + ".webp";
                try (var entrada = DemoDataBootstrap.class.getClassLoader().getResourceAsStream(recurso)) {
                    if (entrada == null) throw new IllegalStateException("Foto não encontrada: " + recurso);
                    a.setImagemDados(entrada.readAllBytes());
                    a.setImagemMime("image/webp");
                } catch (java.io.IOException ex) {
                    throw new IllegalStateException("Falha ao carregar a foto: " + recurso, ex);
                }
                lista[i] = animais.save(a);
            }
            // Catálogo de vacinas do site publicado, sem registros inventados.
            String[][] nomesVacinas = {
                {"Vacina antirrábica canina","CAO"},
                {"Vacina polivalente canina (V8)","CAO"},
                {"Vacina polivalente felina (V4)","GATO"}
            };
            Vacina[] catalogo = new Vacina[nomesVacinas.length];
            for (int i = 0; i < nomesVacinas.length; i++) {
                Vacina vacina = new Vacina(); vacina.setNome(nomesVacinas[i][0]);
                vacina.setEspecieAlvo(Especie.valueOf(nomesVacinas[i][1]));
                catalogo[i] = vacinas.save(vacina);
            }
            VacinacaoAnimal dose = new VacinacaoAnimal();
            dose.setAnimal(lista[7]); // Pinga: vacinação demonstrativa presente no site.
            dose.setVacina(catalogo[0]);
            dose.setDataAplicacao(LocalDate.of(2026, 11, 29));
            dose.setVeterinario("Registro demonstrativo — sem comprovação veterinária");
            aplicacoes.save(dose);
            // Voluntário fictício vinculado a um abrigo; senha aleatória não divulgada.
            Usuario voluntario = new Usuario();
            voluntario.setNome("Voluntário demonstrativo");
            voluntario.setEmail("voluntario-demo@example.invalid");
            voluntario.setSenhaHash(encoder.encode(UUID.randomUUID().toString()));
            voluntario.setPerfil(Perfil.VOLUNTARIO); voluntario.setAtivo(true);
            voluntario.setCidade("Jaraguá do Sul");
            voluntario.getAbrigos().add(rede[0]);
            usuarios.save(voluntario);
            // Solicitações demonstrativas compatíveis com os status exibidos no site.
            // Sem copiar nomes, e-mails ou informações de contato de pessoas.
            Usuario tutorRejeitado = novoTutor(usuarios, encoder, "tutor-demo-1@example.invalid");
            SolicitacaoAdocao rejeitada = new SolicitacaoAdocao();
            rejeitada.setAdotante(tutorRejeitado); rejeitada.setAnimal(lista[11]); // Sol
            rejeitada.setJustificativa("Solicitação fictícia para demonstração do processo.");
            rejeitada.iniciarAnalise(voluntario);
            rejeitada.rejeitar(voluntario, "Perfil não adequado");
            pedidos.save(rejeitada);

            Usuario tutorAnalise = novoTutor(usuarios, encoder, "tutor-demo-2@example.invalid");
            SolicitacaoAdocao emAnalise = new SolicitacaoAdocao();
            emAnalise.setAdotante(tutorAnalise); emAnalise.setAnimal(lista[1]); // Zé do Caixão
            emAnalise.setJustificativa("Solicitação fictícia de adoção responsável.");
            emAnalise.iniciarAnalise(voluntario);
            pedidos.save(emAnalise);
        });
    }
    private static Usuario novoTutor(UsuarioRepository usuarios, PasswordEncoder encoder, String email) {
        Usuario tutor = new Usuario();
        tutor.setNome("Adotante demonstrativo");
        tutor.setEmail(email);
        tutor.setSenhaHash(encoder.encode(UUID.randomUUID().toString()));
        tutor.setPerfil(Perfil.ADOTANTE);
        tutor.setAtivo(true);
        return usuarios.save(tutor);
    }

}
