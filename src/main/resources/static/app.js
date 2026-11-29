"use strict";
/* AdotaPet — frontend sem dados fictícios: todos os perfis vêm da API REST. */
const $ = id => document.getElementById(id);
const labels = {
  CAO:"Cachorro",GATO:"Gato",OUTRA:"Outro",
  MACHO:"Macho",FEMEA:"Fêmea",
  PEQUENO:"Pequeno",MEDIO:"Médio",GRANDE:"Grande",
  PENDENTE:"Pendente",EM_ANALISE:"Em análise",APROVADA:"Aprovada",
  REJEITADA:"Rejeitada",CANCELADA:"Cancelada",DISPONIVEL:"Disponível"
};
const animalIcon = {CAO:"dog",GATO:"cat",OUTRA:"paw"};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const capitalize = value => labels[value] || value || "—";

let sessao = null;
try { sessao = JSON.parse(sessionStorage.getItem("adotapet-sessao") || "null"); }
catch { sessionStorage.removeItem("adotapet-sessao"); }
let paginaAtual = 0;
let totalPaginas = 0;
let animaisVisiveis = [];
let catalogoRequisicaoAtual = 0;
let abrigosCache = [];
let petPendente = null;
let avisoTimer = null;

async function api(url, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type","application/json");
  if (sessao && sessao.token) headers.set("Authorization","Bearer " + sessao.token);
  let resposta;
  try { resposta = await fetch(url, Object.assign({}, options, {headers})); }
  catch { throw new Error("Sem conexão com o servidor. Verifique se o backend está em execução."); }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    if (resposta.status === 401 && sessao) {
      sessao = null;
      sessionStorage.removeItem("adotapet-sessao");
      atualizarSessao();
    }
    throw new Error(dados.erro || (resposta.status === 403
      ? "Você não tem permissão para realizar esta ação."
      : "Não foi possível concluir a operação (HTTP " + resposta.status + ")."));
  }
  return dados;
}

function avisar(texto) {
  const toast = $("toast");
  toast.textContent = texto;
  toast.classList.add("visible");
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => toast.classList.remove("visible"), 5500);
}

function atualizarSessao() {
  const usuario = sessao && sessao.usuario;
  const equipe = usuario && ["ADMIN","VOLUNTARIO"].includes(usuario.perfil);
  $("btn-account").hidden = !!usuario;
  $("btn-logout").hidden = !usuario;
  $("account-name").hidden = !usuario;
  $("account-name").textContent = usuario ? "Olá, " + usuario.nome.split(" ")[0] : "";
  $("btn-requests").hidden = !usuario || usuario.perfil !== "ADOTANTE";
  $("btn-staff").hidden = !equipe;
}

function fecharModal() {
  if ($("app-dialog").open) $("app-dialog").close();
  $("dialog-content").innerHTML = "";
}
function abrirModal(html) {
  $("dialog-content").innerHTML = html;
  if (!$("app-dialog").open) $("app-dialog").showModal();
  const primeiro = $("dialog-content").querySelector("input,textarea,select,button");
  if (primeiro) primeiro.focus();
}
function mensagemForm(texto) {
  const alvo = $("dialog-content").querySelector(".form-response");
  if (alvo) { alvo.hidden = false; alvo.textContent = texto; }
  else avisar(texto);
}
function cabecalhoModal(titulo, descricao = "") {
  return '<div class="dialog-header"><span class="eyebrow">ADOTAPET</span><h2 id="dialog-title">' +
    escapeHtml(titulo) + '</h2>' + (descricao ? '<p>' + escapeHtml(descricao) + '</p>' : "") + '</div>';
}

async function carregarAbrigos() {
  try {
    abrigosCache = await api("/api/abrigos");
    $("count-shelters").textContent = abrigosCache.length;
  } catch {
    $("count-shelters").textContent = "—";
  }
}

function idadeAnimal(dataNascimento) {
  if (!dataNascimento) return "Idade não informada";
  const nascimento = new Date(dataNascimento + "T12:00:00");
  const hoje = new Date();
  if (!Number.isFinite(nascimento.getTime()) || nascimento > hoje) return "Idade não informada";
  let anos = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();
  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) anos--;
  if (anos < 1) return "Menos de 1 ano";
  return anos + (anos === 1 ? " ano" : " anos");
}

function cartaoPet(p) {
  return '<article class="pet-card" data-abrigo="' + escapeHtml(p.abrigo || "") + '">' +
    '<div class="pet-portrait"><span class="pet-badge"><svg class="icon" aria-hidden="true" focusable="false"><use href="#heart"></use></svg> Disponível</span><span class="pet-emoji" aria-hidden="true">' +
    ("<svg class=\"icon\" aria-hidden=\"true\"><use href=\"#" + (animalIcon[p.especie] || "paw") + "\"></use></svg>") + '</span></div>' +
    '<div class="pet-content"><h3>' + escapeHtml(p.nome) + '</h3>' +
    '<div class="small-line">' + escapeHtml(idadeAnimal(p.dataNascimento)) + ' · ' + escapeHtml(capitalize(p.sexo)) + '</div>' +
    '<div class="row"><span class="chip">' + escapeHtml(p.especie === "OUTRA" && p.raca ? p.raca : capitalize(p.especie) + (p.raca ? " · " + p.raca : "")) +
    '</span><span class="chip">' + escapeHtml(capitalize(p.porte)) + '</span>' +
    (p.castrado ? '<span class="chip">Castrado</span>' : '') + '</div>' +
    '<p class="desc">' + escapeHtml(p.descricao || "Conheça a história deste animal e converse com a equipe da ONG.") + '</p>' +
    '<div class="pet-footer"><span class="location">⌖ ' + escapeHtml(p.cidade || "Cidade não informada") +
    '</span><button class="btn btn-deep" type="button" data-adopt="' + p.id + '">Conhecer <svg class="ui-arrow ui-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M8 5h11v11"/></svg></button></div></div></article>';
}

async function carregarCatalogo() {
  const numeroRequisicao = ++catalogoRequisicaoAtual;
  const feedback = $("catalog-feedback");
  feedback.hidden = false;
  feedback.innerHTML = "<strong>Estamos preparando tudo para você conhecer seu novo amigo.</strong><p>O catálogo será carregado assim que o sistema estiver disponível.</p>";
  $("pet-grid").innerHTML = "";
  $("pagination").hidden = true;
  const params = new URLSearchParams({page:String(paginaAtual),size:"8"});
  const campos = [
    ["especie",$("filter-species").value],
    ["porte",$("filter-size").value],
    ["sexo",$("filter-sex").value],
    ["cidade",$("filter-city").value.trim()]
  ];
  campos.forEach(([chave,valor]) => { if (valor) params.set(chave,valor); });
  try {
    const dados = await api("/api/animais?" + params.toString());
    if (numeroRequisicao !== catalogoRequisicaoAtual) return; // resposta de filtro anterior
    animaisVisiveis = dados.content || [];
    totalPaginas = dados.totalPages || 0;
    $("count-animals").textContent = dados.totalElements ?? 0;
    if (animaisVisiveis.length === 0) {
      feedback.innerHTML = '<strong>Nenhum animal disponível com estes filtros.</strong><p>Experimente mudar a busca ou volte mais tarde.</p>';
      return;
    }
    feedback.hidden = true;
    $("pet-grid").innerHTML = animaisVisiveis.map(cartaoPet).join("");
    if (totalPaginas > 1) {
      $("pagination").hidden = false;
      /* adotapet-paginacao-numerada-v1 */
      $("page-label").innerHTML = Array.from({length:totalPaginas}, (_, i) =>
        '<button type="button" class="adotapet-numero-pagina" data-pagina="' + i + '" aria-label="Ir para a página ' + (i+1) + '"' +
        (i===paginaAtual?' aria-current="page"':'') + '>'+(i+1)+'</button>').join('');
      $("prev-page").disabled = paginaAtual <= 0;
      $("next-page").disabled = paginaAtual >= totalPaginas - 1;
    }
  } catch (erro) {
    if (numeroRequisicao !== catalogoRequisicaoAtual) return;
    feedback.innerHTML = '<strong>O catálogo está temporariamente indisponível.</strong><p>O site está disponível. Estamos reconectando os dados dos animais.</p><button type="button" class="btn btn-outline btn-small" id="reload-pets">Tentar novamente</button>';
    $("reload-pets")?.addEventListener("click",carregarCatalogo);
    $("count-animals").textContent = "—";
  }
}

function modalAutenticacao(modo = "login") {
  const cadastro = modo === "cadastro";
  abrirModal(cabecalhoModal(cadastro ? "Crie sua conta" : "Bem-vindo de volta!",
    cadastro ? "Cadastre-se como adotante para solicitar um novo amigo." : "Entre para acompanhar suas solicitações.") +
    '<form id="auth-form">' +
    (cadastro ? '<div class="form-field"><label for="auth-name">Nome completo</label><input id="auth-name" autocomplete="name" maxlength="120" required></div>' : "") +
    '<div class="form-field"><label for="auth-email">E-mail</label><input id="auth-email" type="email" autocomplete="email" required maxlength="160"></div>' +
    '<div class="form-field"><label for="auth-password">Senha</label><input id="auth-password" type="password" autocomplete="' +
    (cadastro ? "new-password" : "current-password") + '" required minlength="' + (cadastro ? 8 : 1) + '"></div>' +
    (cadastro ? '<div class="form-grid"><div class="form-field"><label for="auth-city">Cidade (opcional)</label><input id="auth-city" maxlength="80"></div><div class="form-field"><label for="auth-phone">Telefone (opcional)</label><input id="auth-phone" maxlength="20"></div></div>' : "") +
    '<p class="dialog-msg">Nunca informe sua senha a outras pessoas. Somente contas criadas pela equipe podem administrar o sistema.</p>' +
    '<div class="form-actions"><button class="btn btn-deep" type="submit">' +
    (cadastro ? "Criar conta" : "Entrar") + ' <svg class="ui-arrow ui-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M8 5h11v11"/></svg></button><button class="text-button" type="button" id="switch-auth">' +
    (cadastro ? "Já tenho uma conta" : "Ainda não tenho conta") + '</button></div>' +
    '<p class="form-response dialog-msg" role="alert" hidden></p></form>');
  $("switch-auth").addEventListener("click", () => modalAutenticacao(cadastro ? "login" : "cadastro"));
  $("auth-form").addEventListener("submit", async event => {
    event.preventDefault();
    const botao = event.target.querySelector('button[type="submit"]');
    botao.disabled = true;
    const dados = {email:$("auth-email").value.trim(),senha:$("auth-password").value};
    if (cadastro) {
      dados.nome = $("auth-name").value.trim();
      dados.cidade = $("auth-city").value.trim();
      dados.telefone = $("auth-phone").value.trim();
    }
    try {
      const resultado = await api("/api/auth/" + (cadastro ? "registrar" : "login"),
        {method:"POST",body:JSON.stringify(dados)});
      sessao = resultado;
      sessionStorage.setItem("adotapet-sessao",JSON.stringify(sessao));
      atualizarSessao();
      fecharModal();
      avisar("Olá, " + resultado.usuario.nome.split(" ")[0] + "! Sua conta está conectada.");
      if (petPendente && resultado.usuario.perfil === "ADOTANTE") {
        const pet = petPendente;
        petPendente = null;
        modalAdocao(pet);
      } else petPendente = null;
    } catch (erro) {
      mensagemForm(erro.message);
    } finally { botao.disabled = false; }
  });
}

function modalAdocao(pet) {
  if (!sessao) {
    petPendente = pet;
    avisar("Entre ou crie uma conta para enviar uma solicitação.");
    modalAutenticacao("login");
    return;
  }
  if (sessao.usuario.perfil !== "ADOTANTE") {
    avisar("Somente adotantes podem enviar solicitações.");
    return;
  }
  abrirModal(cabecalhoModal("Solicitar adoção de " + pet.nome,
    "Conte um pouco sobre você para que a organização possa avaliar o melhor acolhimento para este animal.") +
    '<form id="adoption-form" class="adoption-form">' +
      '<div class="adoption-step"><span>01</span><strong>Contato e perfil</strong></div>' +
      '<div class="form-grid">' +
        '<div class="form-field"><label for="adoption-phone">Telefone ou WhatsApp *</label>' +
          '<input id="adoption-phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="(47) 99999-9999" minlength="10" maxlength="24" required></div>' +
        '<div class="form-field"><label for="adoption-home">Onde o animal irá morar? *</label>' +
          '<select id="adoption-home" required><option value="">Selecione</option><option value="CASA">Casa</option><option value="APARTAMENTO">Apartamento</option><option value="OUTRO">Outro tipo de moradia</option></select></div></div>' +
      '<div class="adoption-step"><span>02</span><strong>Sua motivação e rotina</strong></div>' +
      '<div class="form-field"><label for="adoption-reason">Por que você deseja adotar ' + escapeHtml(pet.nome) + '? *</label>' +
        '<textarea id="adoption-reason" maxlength="1000" minlength="15" required placeholder="Conte por que escolheu este animal e como pretende cuidar dele."></textarea></div>' +
      '<div class="form-field"><label for="adoption-routine">Como será sua rotina de cuidados? *</label>' +
        '<textarea id="adoption-routine" maxlength="600" minlength="10" required placeholder="Tempo disponível, espaço, alimentação, cuidados veterinários e passeios, quando aplicável."></textarea></div>' +
      '<div class="form-field"><label for="adoption-experience">Experiência com animais (opcional)</label>' +
        '<textarea id="adoption-experience" maxlength="600" placeholder="Conte se já cuidou de animais ou se será sua primeira adoção."></textarea></div>' +
      '<div class="adoption-step"><span>03</span><strong>Documentação e próximos passos</strong></div>' +
      '<div class="adoption-docs"><strong>Documentos para a etapa de avaliação</strong><p>A equipe poderá solicitar um documento de identificação e um comprovante de residência por um canal privado e seguro, além de conversar sobre os cuidados necessários. Não envie fotos de documentos neste formulário.</p></div>' +
      '<label class="adoption-consent"><input type="checkbox" id="adoption-docs-consent" required><span>Estou disponível para apresentar os documentos solicitados diretamente à organização e autorizo o uso destas informações para analisar minha solicitação. *</span></label>' +
      '<p class="dialog-msg">O envio inicia uma análise e não garante a aprovação. A equipe entrará em contato pelo número informado.</p>' +
      '<button class="btn btn-deep" type="submit">Enviar solicitação</button>' +
      '<p class="form-response dialog-msg" role="alert" hidden></p>' +
    '</form>');
  $("adoption-form").addEventListener("submit", async event => {
    event.preventDefault();
    const botao = event.target.querySelector('button[type="submit"]');
    botao.disabled = true;
    try {
      await api("/api/solicitacoes", {
        method: "POST",
        body: JSON.stringify({
          animalId:pet.id,
          justificativa:$("adoption-reason").value.trim(),
          telefoneContato:$("adoption-phone").value.trim(),
          tipoMoradia:$("adoption-home").value,
          disponibilidade:$("adoption-routine").value.trim(),
          experienciaAnimais:$("adoption-experience").value.trim(),
          aceitaDocumentacao:$("adoption-docs-consent").checked
        })
      });
      fecharModal();
      avisar("Solicitação enviada! A organização entrará em contato para as próximas etapas.");
    } catch (erro) { mensagemForm(erro.message); }
    finally { botao.disabled = false; }
  });
}

async function modalMeusPedidos() {
  if (!sessao || sessao.usuario.perfil !== "ADOTANTE") return;
  abrirModal(cabecalhoModal("Meus pedidos", "Acompanhe o andamento das suas solicitações.") +
    '<div class="dialog-msg">Carregando...</div>');
  try {
    const pedidos = await api("/api/usuarios/me/solicitacoes");
    // A falha da API de documentos não deve impedir a consulta dos pedidos.
    let idUsuario=Number(sessao.usuario.id);
    let docs=[];
    let erroDocumentos="";
    try {
      if (!Number.isSafeInteger(idUsuario) || idUsuario < 1) {
        const perfil=await api("/api/auth/me");
        idUsuario=Number(perfil.id);
      }
      if (!Number.isSafeInteger(idUsuario) || idUsuario < 1) {
        throw new Error("Não foi possível identificar sua conta.");
      }
      docs=await api("/api/documentos-usuarios/usuario/"+idUsuario);
      if (!Array.isArray(docs)) throw new Error("Resposta inválida ao consultar documentos.");
    } catch (erro) {
      erroDocumentos=erro.message || "Não foi possível carregar seus documentos.";
      docs=[];
    }
    const tiposDocumento=[["IDENTIFICACAO","Documento de identificação"],["RESIDENCIA","Comprovante de residência"],["FOTO_AMBIENTE","Foto do ambiente (opcional)"]];
    const pendentes=tiposDocumento.map(([tipo,nome])=>{
      const ok=docs.some(d=>d.tipo===tipo);
      return '<div class="doc-check-row"><span class="doc-status '+(ok?'doc-ok':'')+'">'+(ok?'✓':'○')+'</span>'+
        '<span>'+escapeHtml(nome)+' — '+(ok?'Recebido':'Pendente')+'</span></div>';
    }).join("");
    const listaDocs=docs.map(d=>'<div class="doc-arquivo"><span>'+escapeHtml(d.nomeArquivo)+'</span>'+
      '<button type="button" data-user-doc-download="'+Number(d.id)+'" class="text-button">Baixar</button>'+
      '<button type="button" data-user-doc-delete="'+Number(d.id)+'" class="text-button">Excluir</button></div>').join("");
    const docsHtml='<details class="request-item" open><summary><strong>Minha documentação de adoção</strong></summary>'+
      '<p class="dialog-msg">Acompanhe os documentos solicitados e envie os arquivos necessários para a análise da sua adoção.</p>'+
      (erroDocumentos?'<div class="dialog-msg" role="alert">Não foi possível consultar os documentos neste momento. Seus pedidos continuam disponíveis. <button type="button" class="btn btn-outline btn-small" id="retry-my-documents">Tentar novamente</button></div>':'')+
      '<div class="doc-checklist">'+(erroDocumentos?'<p class="dialog-msg">Situação dos documentos temporariamente indisponível.</p>':pendentes)+'</div><div>'+listaDocs+'</div>'+
      '<form id="adopter-doc-form" class="adoption-form"><div class="form-field"><label for="adopter-doc-tipo">Tipo de documento</label>'+
      '<select id="adopter-doc-tipo"><option value="IDENTIFICACAO">Documento de identificação</option>'+
      '<option value="RESIDENCIA">Comprovante de residência</option>'+
      '<option value="FOTO_AMBIENTE">Foto do ambiente</option></select></div>'+
      '<div class="form-field"><label for="adopter-doc-arquivo">Adicionar documento ou foto</label>'+
      '<input type="file" id="adopter-doc-arquivo" accept=".pdf,.jpg,.jpeg,.png" required></div>'+
      '<button type="submit" class="btn btn-deep btn-small">Enviar arquivo</button></form></details>';
    $("dialog-content").innerHTML = cabecalhoModal("Meus pedidos", "Acompanhe o andamento das suas solicitações.") + docsHtml +
      (pedidos.length ? pedidos.map(p =>
        '<article class="request-item"><h3>' + escapeHtml(p.animal) + '</h3><span class="status">' +
        escapeHtml(capitalize(p.status)) + '</span><p>Solicitado em: ' +
        escapeHtml(new Date(p.solicitadaEm).toLocaleDateString("pt-BR")) + '</p>' +
        '<p><b>Justificativa:</b> ' + escapeHtml(p.justificativa) + '</p>' +
        (p.parecer ? '<p><b>Parecer:</b> ' + escapeHtml(p.parecer) + '</p>' : "") +
        (p.status === "PENDENTE" ? '<button type="button" class="btn btn-outline btn-small" data-cancel="' +
          p.id + '">Cancelar pedido</button>' : "") + '</article>').join("") :
        '<p class="dialog-msg">Você ainda não possui solicitações. Conheça os animais disponíveis!</p>');
    $("retry-my-documents")?.addEventListener("click",()=>modalMeusPedidos());
    $("adopter-doc-form").addEventListener("submit",async event=>{
      event.preventDefault();
      if (!Number.isSafeInteger(idUsuario) || idUsuario < 1) {
        avisar("Faça login novamente para enviar seus documentos.");
        return;
      }
      const arquivo=$("adopter-doc-arquivo").files[0];
      if(!arquivo||arquivo.size>2*1024*1024){avisar("O arquivo deve ter até 2 MB.");return;}
      const dados=new FormData();
      dados.append("tipo",$("adopter-doc-tipo").value);
      dados.append("arquivo",arquivo);
      const botao=event.currentTarget.querySelector('button[type="submit"]');botao.disabled=true;
      try{
        const resposta=await fetch("/api/documentos-usuarios/usuario/"+idUsuario,{
          method:"POST",headers:{"Authorization":"Bearer "+sessao.token},body:dados
        });
        if(!resposta.ok)throw Error("O arquivo não pôde ser enviado. Confira o formato PDF, JPG ou PNG.");
        avisar("Arquivo recebido com segurança.");
        await modalMeusPedidos();
      }catch(erro){avisar(erro.message);}finally{botao.disabled=false;}
    });
    $("dialog-content").querySelectorAll("[data-user-doc-download]").forEach(botao=>botao.addEventListener("click",async()=>{
      const id=Number(botao.dataset.userDocDownload);
      const resp=await fetch("/api/documentos-usuarios/"+id+"/download",{headers:{"Authorization":"Bearer "+sessao.token}});
      if(!resp.ok){avisar("Não foi possível baixar o documento.");return;}
      const url=URL.createObjectURL(await resp.blob()),a=document.createElement("a");
      a.href=url;a.download="documento-adotapet-"+id;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }));
    $("dialog-content").querySelectorAll("[data-user-doc-delete]").forEach(botao=>botao.addEventListener("click",async()=>{
      if(!confirm("Excluir definitivamente este documento?"))return;
      const resp=await fetch("/api/documentos-usuarios/"+Number(botao.dataset.userDocDelete),{
        method:"DELETE",headers:{"Authorization":"Bearer "+sessao.token}
      });
      if(!resp.ok){avisar("Não foi possível excluir o arquivo.");return;}
      await modalMeusPedidos();
    }));
    $("dialog-content").querySelectorAll("[data-cancel]").forEach(botao => botao.addEventListener("click", async () => {
      if (!confirm("Deseja cancelar este pedido pendente?")) return;
      try {
        await api("/api/solicitacoes/" + botao.dataset.cancel + "/cancelar",{method:"PATCH"});
        avisar("Pedido cancelado.");
        await modalMeusPedidos();
        await carregarCatalogo();
      } catch (erro) { avisar(erro.message); }
    }));
  } catch (erro) {
    // Não deixar o modal eternamente em "Carregando..." quando a API falhar.
    if ($("app-dialog").open) {
      $("dialog-content").innerHTML = cabecalhoModal("Meus pedidos",
        "Acompanhe o andamento das suas solicitações.") +
        '<div class="dialog-msg" role="alert"><strong>Não foi possível carregar seus pedidos.</strong>'+
        '<p>Verifique sua conexão ou tente novamente. Nenhum pedido foi alterado.</p>'+
        '<button type="button" class="btn btn-outline btn-small" id="retry-my-requests">Tentar novamente</button></div>';
      $("retry-my-requests")?.addEventListener("click",()=>modalMeusPedidos());
    } else { avisar(erro.message || "Não foi possível carregar seus pedidos."); }
  }
}

function selectAbrigos() {
  return abrigosCache.map(a => '<option value="' + a.id + '">' + escapeHtml(a.nome) +
    ' — ' + escapeHtml(a.cidade) + '</option>').join("");
}
async function modalEquipe() {
  if (!sessao || !["ADMIN","VOLUNTARIO"].includes(sessao.usuario.perfil)) return;
  await carregarAbrigos();
  abrirModal(cabecalhoModal("Administrador", "Cadastre animais e gerencie solicitações de adoção.") +
    (sessao.usuario.perfil === "ADMIN" ?
      '<details class="request-item"><summary><b>+ Cadastrar novo abrigo</b></summary><form id="shelter-form">' +
      '<div class="form-grid"><div class="form-field"><label for="s-name">Nome</label><input id="s-name" required maxlength="120"></div>' +
      '<div class="form-field"><label for="s-city">Cidade</label><input id="s-city" required maxlength="80"></div></div>' +
      '<div class="form-field"><label for="s-address">Endereço</label><input id="s-address" required maxlength="200"></div>' +
      '<div class="form-grid"><div class="form-field"><label for="s-uf">UF</label><input id="s-uf" required minlength="2" maxlength="2" placeholder="SC"></div>' +
      '<div class="form-field"><label for="s-capacity">Capacidade</label><input id="s-capacity" type="number" min="1" required></div></div>' +
      '<button class="btn btn-deep" type="submit">Cadastrar abrigo</button></form></details>' : "") +
    '<details class="request-item"><summary><b>+ Cadastrar animal</b></summary><form id="pet-form">' +
    '<div class="form-grid"><div class="form-field"><label for="p-name">Nome</label><input id="p-name" required maxlength="80"></div>' +
    '<div class="form-field"><label for="p-shelter">Abrigo</label><select id="p-shelter" required><option value="">Selecione...</option>' +
    selectAbrigos() + '</select></div></div>' +
    '<div class="form-grid"><div class="form-field"><label for="p-species">Espécie</label><select id="p-species"><option value="CAO">Cachorro</option><option value="GATO">Gato</option><option value="OUTRA">Outro</option></select></div>' +
    '<div class="form-field"><label for="p-size">Porte</label><select id="p-size"><option value="PEQUENO">Pequeno</option><option value="MEDIO">Médio</option><option value="GRANDE">Grande</option></select></div></div>' +
    '<div class="form-grid"><div class="form-field"><label for="p-sex">Sexo</label><select id="p-sex"><option value="FEMEA">Fêmea</option><option value="MACHO">Macho</option></select></div>' +
    '<div class="form-field"><label for="p-birth">Nascimento (opcional)</label><input id="p-birth" type="date"></div></div>' +
    '<div class="form-field"><label for="p-description">Descrição (opcional)</label><textarea id="p-description" maxlength="1000"></textarea></div>' +
    '<label><input type="checkbox" id="p-neutered"> Animal castrado</label><div class="form-actions"><button class="btn btn-deep" type="submit">Cadastrar animal</button></div></form></details>' +
    '<h3 style="margin:25px 0 12px">Solicitações recebidas</h3><div id="staff-requests"><p class="dialog-msg">Carregando pedidos...</p></div>' +
    '<p class="form-response dialog-msg" role="alert" hidden></p>');
  if ($("shelter-form")) $("shelter-form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      await api("/api/abrigos",{method:"POST",body:JSON.stringify({
        nome:$("s-name").value.trim(),endereco:$("s-address").value.trim(),
        cidade:$("s-city").value.trim(),uf:$("s-uf").value.trim().toUpperCase(),
        capacidade:Number($("s-capacity").value)
      })});
      avisar("Abrigo cadastrado.");
      await modalEquipe();
    } catch (erro) { mensagemForm(erro.message); }
  });
  $("pet-form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      await api("/api/animais",{method:"POST",body:JSON.stringify({
        nome:$("p-name").value.trim(),abrigoId:Number($("p-shelter").value),
        especie:$("p-species").value,porte:$("p-size").value,sexo:$("p-sex").value,
        dataNascimento:$("p-birth").value || null,descricao:$("p-description").value.trim(),
        castrado:$("p-neutered").checked
      })});
      avisar("Animal cadastrado!");
      await modalEquipe();
      await carregarCatalogo();
    } catch (erro) { mensagemForm(erro.message); }
  });
  try {
    const pedidos = await api("/api/solicitacoes");
    $("staff-requests").innerHTML = pedidos.length ? pedidos.map(p =>
      '<article class="request-item"><h3>' + escapeHtml(p.animal) + ' · ' + escapeHtml(p.adotante) +
      '</h3><span class="status">' + escapeHtml(capitalize(p.status)) + '</span>' +
      '<p>' + escapeHtml(p.justificativa) + '</p><div class="actions">' +
      (p.status === "PENDENTE" ? '<button class="btn btn-outline" data-action="analisar" data-id="' + p.id + '">Iniciar análise</button>' : "") +
      (p.status === "EM_ANALISE" ? '<button class="btn btn-deep" data-action="aprovar" data-id="' + p.id + '">Aprovar</button>' : "") +
      (["PENDENTE","EM_ANALISE"].includes(p.status) ?
        '<button class="btn btn-outline" data-action="rejeitar" data-id="' + p.id + '">Rejeitar</button>' : "") +
      '</div></article>').join("") : '<p class="dialog-msg">Nenhuma solicitação recebida por enquanto.</p>';
    $("staff-requests").querySelectorAll("[data-action]").forEach(botao => botao.addEventListener("click", async () => {
      const acao = botao.dataset.action;
      const parecer = acao === "analisar" ? null : prompt("Informe o parecer da análise:");
      if (acao !== "analisar" && (!parecer || !parecer.trim())) return;
      botao.disabled = true;
      try {
        const options = {method:"PATCH"};
        if (parecer !== null) options.body = JSON.stringify({parecer:parecer.trim()});
        await api("/api/solicitacoes/" + botao.dataset.id + "/" + acao, options);
        avisar("Solicitação atualizada.");
        await modalEquipe();
        await carregarCatalogo();
      } catch (erro) { avisar(erro.message); botao.disabled = false; }
    }));
  } catch (erro) { $("staff-requests").textContent = erro.message; }
}

// Navegação e interações.
$("pet-grid").addEventListener("click", async event => {
  const botao = event.target.closest("[data-adopt]");
  if (!botao || botao.disabled) return;
  const id = Number(botao.dataset.adopt);
  if (!Number.isSafeInteger(id) || id <= 0) return;
  botao.disabled = true;
  try {
    // O animal pode ter sido adotado enquanto os filtros atualizavam o catálogo.
    // Sempre consultamos o registro atual antes de abrir a solicitação.
    const animal = await api("/api/animais/" + id);
    modalAdocao(animal);
  } catch (erro) {
    avisar(erro.message);
    await carregarCatalogo();
  } finally { botao.disabled = false; }
});
$("filter-form").addEventListener("change", event => {
  // Campo Cidade já usa debounce no evento input. Ao perder o foco, o evento change
  // não deve recriar os cartões durante o clique em "Conhecer".
  if (event.target.id === "filter-city") return;
  paginaAtual = 0;
  carregarCatalogo();
});
let filtroTimer;
$("filter-city").addEventListener("input", () => {
  clearTimeout(filtroTimer);
  filtroTimer = setTimeout(() => {paginaAtual = 0; carregarCatalogo();}, 300);
});
$("btn-clear").addEventListener("click", () => {
  $("filter-form").reset();
  paginaAtual = 0;
  carregarCatalogo();
});
// A paginação deve apresentar imediatamente o começo dos novos cartões,
// sem manter a posição da página perto dos botões no rodapé.
async function navegarPagina(numero) {
  if (!Number.isInteger(numero) || numero < 0 || numero >= totalPaginas || numero === paginaAtual) return;
  paginaAtual = numero;
  await carregarCatalogo();
  // Após o novo conteúdo ser desenhado, posicionar o início da galeria sob o cabeçalho.
  requestAnimationFrame(() => {
    const galeria = $("pet-grid");
    if (galeria && galeria.children.length) {
      const topo = galeria.getBoundingClientRect().top + window.scrollY - 105;
      window.scrollTo({top: Math.max(0, topo), behavior:"smooth"});
    }
  });
}
$("page-label").addEventListener("click", event => {
  const botao = event.target.closest("button[data-pagina]");
  if (botao) navegarPagina(Number(botao.dataset.pagina));
});
$("prev-page").addEventListener("click", () => navegarPagina(paginaAtual - 1));
$("next-page").addEventListener("click", () => navegarPagina(paginaAtual + 1));
$("btn-account").addEventListener("click", () => modalAutenticacao("login"));
$("btn-requests").addEventListener("click", modalMeusPedidos);
$("btn-staff").addEventListener("click", () => { window.location.href = "/painel.html"; });
$("btn-logout").addEventListener("click", () => {
  sessao = null;
  sessionStorage.removeItem("adotapet-sessao");
  atualizarSessao(); carregarCatalogo(); avisar("Você saiu da sua conta.");
});
$("dialog-close").addEventListener("click", fecharModal);
$("app-dialog").addEventListener("click", event => { if (event.target === $("app-dialog")) fecharModal(); });
$("menu-toggle").addEventListener("click", () => {
  const aberto = $("main-menu").classList.toggle("open");
  $("menu-toggle").setAttribute("aria-expanded", String(aberto));
  $("menu-toggle").innerHTML = aberto ? '<svg class="icon" aria-hidden="true" focusable="false"><use href="#close"></use></svg>' : '<svg class="icon" aria-hidden="true" focusable="false"><use href="#menu"></use></svg>';
});
$("main-menu").addEventListener("click", event => {
  if (event.target.closest("a")) {
    $("main-menu").classList.remove("open");
    $("menu-toggle").setAttribute("aria-expanded","false");
    $("menu-toggle").innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#menu"></use></svg>';
  }
});
$("year").textContent = new Date().getFullYear();
atualizarSessao();
carregarAbrigos();
carregarCatalogo();
if (sessao) api("/api/auth/me").then(usuario => {
  sessao.usuario = usuario;
  sessionStorage.setItem("adotapet-sessao", JSON.stringify(sessao));
  atualizarSessao();
}).catch(() => {});
