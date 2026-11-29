"use strict";
/* Painel AdotaPet. Todos os dados vêm da API; nunca armazene senhas. */
const $ = id => document.getElementById(id);
const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nomes = {
  CAO:"Cachorro",GATO:"Gato",OUTRA:"Outro",FEMEA:"Fêmea",MACHO:"Macho",
  PEQUENO:"Pequeno",MEDIO:"Médio",GRANDE:"Grande",
  DISPONIVEL:"Disponível",EM_TRATAMENTO:"Em tratamento",
  EM_PROCESSO_ADOCAO:"Em processo de adoção",ADOTADO:"Adotado",
  PENDENTE:"Pendente",EM_ANALISE:"Em análise",APROVADA:"Aprovada",
  REJEITADA:"Rejeitada",CANCELADA:"Cancelada"
};
const label = x => nomes[x] || String(x ?? "—");
const admin = () => !!sessao && sessao.usuario.perfil === "ADMIN";
const equipe = () => !!sessao && ["ADMIN","VOLUNTARIO"].includes(sessao.usuario.perfil);
const btn = (txt,action,id,extra="") =>
  '<button type="button" class="action-button ' + extra + '" data-action="' + esc(action) +
  '" data-id="' + Number(id) + '">' + esc(txt) + '</button>';
const badge = status => '<span class="pill ' +
  (["REJEITADA","CANCELADA"].includes(status) ? "pill-alert" :
    ["PENDENTE","EM_ANALISE"].includes(status) ? "pill-pending" : "pill-neutral") +
  '">' + esc(label(status)) + '</span>';
// Rótulos por campo permitem apresentar cada linha como cartão no celular.
const table = (heads,rows) => {
  const rotuladas=rows.map(html=>{
    let coluna=0;
    return html.replace(/<td(?![^>]*colspan)([^>]*)>/g,(tag,attrs)=>{
      const rotulo=heads[coluna++] || "";
      return '<td'+attrs+' data-label="'+esc(rotulo)+'">';
    });
  });
  return '<div class="panel-card"><div class="panel-table-wrap"><table class="panel-table"><thead><tr>' +
    heads.map(h=>'<th scope="col">' + esc(h) + '</th>').join("") +
    '</tr></thead><tbody>' + (rotuladas.length ? rotuladas.join("") :
    '<tr><td colspan="' + heads.length + '">Nenhum registro encontrado.</td></tr>') +
    '</tbody></table></div></div>';
};
const row = cells => '<tr>' + cells.map(c=>'<td>' + c + '</td>').join("") + '</tr>';
const field = (name,title,type="text",opts={}) =>
  '<div class="panel-field"><label for="f-'+esc(name)+'">'+esc(title)+'</label><input id="f-'+esc(name)+
  '" name="'+esc(name)+'" type="'+esc(type)+'" value="'+esc(opts.value || "")+'"'+
  (opts.required?' required':'')+(opts.min?' min="'+esc(opts.min)+'"':'')+
  (opts.maxlength?' maxlength="'+Number(opts.maxlength)+'"':'')+
  (opts.minlength?' minlength="'+Number(opts.minlength)+'"':'')+
  (opts.placeholder?' placeholder="'+esc(opts.placeholder)+'"':'')+'></div>';

/* Filtros de data: no celular usar seletores compactos; no computador manter date. */
function campoDataFiltro(nome,titulo,opts={}) {
  const inicial=String(opts.value||"");
  const partes=/^\d{4}-\d{2}-\d{2}$/.test(inicial)?inicial.split("-"):[null,null,null];
  const anoAtual=new Date().getFullYear();
  const opcao=(val,text,selecionado)=>'<option value="'+esc(val)+'"'+(selecionado?' selected':'')+'>'+esc(text)+'</option>';
  const dias=Array.from({length:31},(_,i)=>opcao(String(i+1).padStart(2,"0"),i+1,partes[2]===String(i+1).padStart(2,"0"))).join("");
  const meses=Array.from({length:12},(_,i)=>opcao(String(i+1).padStart(2,"0"),i+1,partes[1]===String(i+1).padStart(2,"0"))).join("");
  const anos=Array.from({length:Math.max(anoAtual+6-1990,1)},(_,i)=>anoAtual+5-i)
    .map(ano=>opcao(ano,ano,partes[0]===String(ano))).join("");
  const atributos=opts.required?' required':'';
  return '<div class="panel-field data-filtro-responsiva" data-required="'+!!opts.required+'">'+
    '<label for="f-'+esc(nome)+'">'+esc(titulo)+'</label>'+
    '<input class="data-nativa" id="f-'+esc(nome)+'" type="date" name="'+esc(nome)+'" value="'+esc(inicial)+'"'+atributos+'>'+
    '<input class="data-valor-mobile" type="hidden" disabled value="'+esc(inicial)+'">'+
    '<div class="data-seletores" role="group" aria-label="'+esc(titulo)+'">'+
      '<label>Dia<select data-parte="dia" aria-label="'+esc(titulo)+' - dia">'+opcao("","Dia",!partes[2])+dias+'</select></label>'+
      '<label>Mês<select data-parte="mes" aria-label="'+esc(titulo)+' - mês">'+opcao("","Mês",!partes[1])+meses+'</select></label>'+
      '<label>Ano<select data-parte="ano" aria-label="'+esc(titulo)+' - ano">'+opcao("","Ano",!partes[0])+anos+'</select></label>'+
    '</div></div>';
}
function ativarFiltrosDeData(form) {
  if(!form)return;
  const media=window.matchMedia("(max-width: 800px)");
  const campos=[...form.querySelectorAll(".data-filtro-responsiva")];
  const sincronizar=()=>{
    const mobile=media.matches;
    for(const campo of campos){
      const nativa=campo.querySelector(".data-nativa"),oculta=campo.querySelector(".data-valor-mobile");
      const selects=[...campo.querySelectorAll(".data-seletores select")];
      nativa.disabled=mobile;
      oculta.disabled=!mobile;
      if(mobile){oculta.name=nativa.name;selects.forEach(el=>{el.required=campo.dataset.required==="true";});}
      else{oculta.removeAttribute("name");selects.forEach(el=>{el.required=false;});}
    }
  };
  for(const campo of campos){
    const nativa=campo.querySelector(".data-nativa"),oculta=campo.querySelector(".data-valor-mobile");
    const parte=n=>campo.querySelector('[data-parte="'+n+'"]');
    const preencher=()=>{
      const [ano,mes,dia]=(nativa.value||"").split("-");
      parte("dia").value=dia||"";parte("mes").value=mes||"";parte("ano").value=ano||"";
      oculta.value=nativa.value;
    };
    const atualizar=()=>{
      const dia=parte("dia").value,mes=parte("mes").value,ano=parte("ano").value;
      const candidato=ano&&mes&&dia?ano+"-"+mes+"-"+dia:"";
      const dt=candidato?new Date(candidato+"T12:00:00") : null;
      const valido=!candidato||(dt && !Number.isNaN(dt.getTime()) &&
        dt.getFullYear()===Number(ano) && dt.getMonth()+1===Number(mes) && dt.getDate()===Number(dia));
      oculta.value=valido?candidato:"";
      nativa.value=valido?candidato:"";
      parte("dia").setCustomValidity(valido?"":"Confira o dia selecionado.");
    };
    nativa.addEventListener("change",preencher);
    campo.querySelectorAll(".data-seletores select").forEach(el=>el.addEventListener("change",atualizar));
  }
  sincronizar();
  if(media.addEventListener)media.addEventListener("change",sincronizar);
  form.addEventListener("reset",()=>requestAnimationFrame(()=>{
    for(const campo of campos) {
      const native=campo.querySelector(".data-nativa");
      campo.querySelector(".data-valor-mobile").value=native.value;
      campo.querySelectorAll(".data-seletores select").forEach(sel=>sel.setCustomValidity(""));
    }
    sincronizar();
  }));
  form.addEventListener("submit",e=>{
    if(!media.matches)return;
    for(const campo of campos){
      const partes=[...campo.querySelectorAll(".data-seletores select")];
      const preenchidas=partes.filter(s=>!!s.value).length;
      if(preenchidas>0&&preenchidas<3){
        e.preventDefault();e.stopImmediatePropagation();
        partes.find(s=>!s.value)?.focus();
        error(new Error("Informe dia, mês e ano completos ou deixe a data vazia."));
        return;
      }
      if(partes.some(s=>!s.checkValidity())){
        e.preventDefault();e.stopImmediatePropagation();
        partes.find(s=>!s.checkValidity())?.reportValidity();
        return;
      }
    }
  },true);
}

const select = (name,title,values,value="",required=true) =>
  '<div class="panel-field"><label for="f-'+esc(name)+'">'+esc(title)+'</label><select id="f-'+esc(name)+
  '" name="'+esc(name)+'"'+(required?' required':'')+'>'+
  values.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(value)?' selected':'')+'>'+esc(t)+'</option>').join("")+
  '</select></div>';
const textArea = (name,title,value="") =>
  '<div class="panel-field"><label for="f-'+esc(name)+'">'+esc(title)+'</label><textarea id="f-'+esc(name)+
  '" name="'+esc(name)+'" maxlength="1000" required>'+esc(value)+'</textarea></div>';
const sec = (title,inner) => '<section class="panel-card"><h2>'+esc(title)+'</h2>'+inner+'</section>';
const panelIcon = (id="paw") => '<svg class="icon" aria-hidden="true" focusable="false"><use href="#'+id+'"></use></svg>';
const stat = (number,text,icon="paw") =>
  '<div class="metric"><div class="metric-icon" aria-hidden="true">'+panelIcon(icon)+'</div><strong>'+esc(number)+'</strong><span>'+esc(text)+'</span></div>';
const f = path => "/api/" + path;
const hojeISO = () => {
  const h = new Date();
  return h.getFullYear()+"-"+String(h.getMonth()+1).padStart(2,"0")+"-"+String(h.getDate()).padStart(2,"0");
};
let sessao=null;
let visao="resumo";
let avisoTimer=null;
try { sessao=JSON.parse(sessionStorage.getItem("adotapet-sessao")||"null"); }
catch { sessionStorage.removeItem("adotapet-sessao"); }

async function api(url,options={}) {
  const headers = new Headers(options.headers||{});
  if(options.body) headers.set("Content-Type","application/json");
  if(sessao?.token) headers.set("Authorization","Bearer "+sessao.token);
  let response;
  try { response=await fetch(url,{...options,headers}); }
  catch { throw Error("Não foi possível conectar à API. Inicie o servidor Spring Boot."); }
  const data = response.status===204?{}:await response.json().catch(()=>({}));
  if(!response.ok) {
    if(response.status===401) {
      sessionStorage.removeItem("adotapet-sessao");
      sessao=null;
      $("panel-alert").hidden=false;
      $("panel-alert").textContent="Sua sessão expirou. Entre novamente pelo site.";
    }
    throw Error(data.erro||(response.status===403?"Você não tem permissão para esta operação.":"Erro HTTP "+response.status));
  }
  return data;
}
function toast(texto) {
  const el=$("panel-toast");
  el.textContent=texto;
  el.classList.add("visible");
  clearTimeout(avisoTimer);
  avisoTimer=setTimeout(()=>el.classList.remove("visible"),5000);
}
function error(err) {
  $("panel-alert").hidden=false;
  $("panel-alert").textContent=err.message || String(err);
}
function clearError() { $("panel-alert").hidden=true; $("panel-alert").textContent=""; }
const titles={
  resumo:["Visão geral","Seu espaço para acompanhar os cuidados e as atividades de proteção animal."],
  animais:["Animais","Organize os cadastros e acompanhe cada animal sob seus cuidados."],
  solicitacoes:["Solicitações","Analise pedidos e formalize adoções com responsabilidade."],
  adocoes:["Adoções","Consulte os processos formalizados e o acompanhamento pós-adoção."],
  vacinas:["Vacinas","Gerencie o catálogo de vacinas conforme a espécie."],
  aplicacoes:["Vacinações","Registre aplicações, consulte o histórico e acompanhe doses vencidas."],
  abrigos:["Abrigos","Conheça e acompanhe as organizações da rede AdotaPet."],
  usuarios:["Usuários","Administre perfis e desative contas mantendo o histórico."],
  relatorios:["Relatórios","Consulte os resultados reais de adoção e saúde animal."]
};
const views={resumo,animais,solicitacoes,adocoes,vacinas,aplicacoes,abrigos,usuarios,relatorios};
async function render() {
  if(!equipe()) {
    $("panel-content").innerHTML=sec("Acesso restrito",
      '<p>Entre no site como administrador ou voluntário para usar o painel.</p><a class="btn btn-deep" href="/">Voltar ao site</a>');
    $("view-actions").innerHTML="";
    return;
  }
  if(!admin() && ["usuarios","relatorios"].includes(visao)) visao="resumo";
  $("view-title").textContent=titles[visao][0];
  $("view-description").textContent=titles[visao][1];
  $("panel-nav").querySelectorAll("[data-view]").forEach(b=>{
    b.classList.toggle("active",b.dataset.view===visao);
    b.setAttribute("aria-current",b.dataset.view===visao?"page":"false");
  });
  $("view-actions").innerHTML="";
  $("panel-content").innerHTML='<p class="panel-placeholder">Carregando informações...</p>';
  clearError();
  try { await views[visao](); }
  catch(err) { error(err); $("panel-content").innerHTML='<div class="panel-placeholder">Falha ao carregar esta seção. Tente novamente.</div>'; }
}
function action(titulo,callback) {
  $("view-actions").innerHTML='<button class="btn btn-deep btn-small" type="button" id="view-main-action">'+esc(titulo)+'</button>';
  $("view-main-action").addEventListener("click",callback);
}
function openForm(title,markup,submit,submitLabel="Salvar alterações") {
  $("form-container").innerHTML='<span class="eyebrow">GESTÃO ADOTAPET</span><h2 id="form-title">'+esc(title)+'</h2>'+
    '<form id="operation-form" class="panel-form">'+markup+
    '<p class="panel-alert" id="form-error" role="alert" hidden></p>'+
    '<button class="btn btn-deep" type="submit">'+esc(submitLabel)+' <svg class="ui-arrow ui-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M8 5h11v11"/></svg></button></form>';
  $("form-dialog").showModal();
  $("operation-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const botao=form.querySelector('button[type="submit"]');
    const dados=Object.fromEntries(new FormData(form).entries());
    botao.disabled=true;
    try {
      const resultado=await submit(dados,form);
      $("form-dialog").close();
      toast(resultado && resultado.message ? resultado.message : "Operação concluída com sucesso.");
      // Mostrar imediatamente a comunicação da aprovação; uma falha ao
      // atualizar a lista por trás não pode ocultar o contato no WhatsApp.
      if(resultado && typeof resultado.afterSuccess==="function") resultado.afterSuccess();
      if(!resultado || !resultado.skipRender) await render();
    } catch(err) {
      const el=$("form-error");el.textContent=err.message;el.hidden=false;
    } finally {botao.disabled=false;}
  });
}
function closeDialog() { if($("form-dialog").open) $("form-dialog").close(); }
async function resumo() {
  const [abrigos,pedidos,pendentes,vencidas] = await Promise.all([
    api(f(admin()?"abrigos":"abrigos?minhas=true")),api(f("solicitacoes")),
    api(f("animais?size=1&status=DISPONIVEL")),api(f("vacinacoes/vencidas"))
  ]);
  const aguardando=pedidos.filter(p=>["PENDENTE","EM_ANALISE"].includes(p.status));
  $("panel-content").innerHTML=
    '<div class="metric-grid">'+stat(pendentes.totalElements||0,"Animais disponíveis","paw")+
    stat(abrigos.length,admin()?"Abrigos cadastrados":"Meus abrigos","home")+
    stat(aguardando.length,"Solicitações em andamento","heart")+
    stat(vencidas.length,"Doses com data vencida","vaccine")+'</div>'+
    sec("Prioridades do dia",'<p class="panel-muted">Informações atualizadas diretamente pelo sistema.</p>'+
      (aguardando.length?'<p><strong>'+aguardando.length+'</strong> pedido(s) aguardam análise ou conclusão.</p>':
      '<p>Não há solicitações ativas no momento.</p>')+
      (vencidas.length?'<p class="panel-banner warning">Há '+vencidas.length+' dose(s) vencidas para acompanhamento.</p>':
      '<p class="panel-banner">Nenhuma dose vencida registrada.</p>'))+
    sec("Acesso rápido",'<div class="table-actions">'+
      '<button class="btn btn-outline" data-go="solicitacoes">Ver solicitações</button>'+
      '<button class="btn btn-outline" data-go="aplicacoes">Vacinações vencidas</button>'+
      '<button class="btn btn-outline" data-go="animais">Consultar animais</button></div>');
}
async function todosAnimais() {
  const statuses=["DISPONIVEL","EM_TRATAMENTO","EM_PROCESSO_ADOCAO","ADOTADO"];
  const respostas=await Promise.all(statuses.map(status=>
    api(f("animais?status="+status+"&size=36&page=0"))));
  const animais=[];
  const excedidos=[];
  respostas.forEach((r,i)=>{
    animais.push(...(r.content||[]));
    if(r.totalPages>1) excedidos.push(statuses[i]);
  });
  return {animais,excedidos};
}
async function animais() {
  const [dados,resumoVacinas]=await Promise.all([todosAnimais(),api(f("vacinacoes/resumo"))]);
  const vacinados=new Map(resumoVacinas.map(v=>[Number(v.animalId),Number(v.dosesRegistradas)]));
  const meusAbrigos=admin()?null:await api(f("abrigos?minhas=true"));
  const idsMeus=new Set((meusAbrigos||[]).map(a=>Number(a.id)));
  if(dados.excedidos.length) toast("Exibidos até 36 animais por status. Use os filtros para encontrar outros.");
  action("+ Cadastrar animal",()=>formAnimal());
  const cards=dados.animais.map(a=>{
    const proprio=admin()||idsMeus.has(Number(a.abrigoId));
    const disponivel=a.status==="DISPONIVEL";
    const nome=esc(a.nome),ong=esc(a.abrigo),cidade=esc(a.cidade||"");
    const tipo=a.especie==="OUTRA"?(a.raca||"Outro animal"):label(a.especie);
    const foto='<img class="rede-animal-foto" loading="lazy" alt="Foto de '+nome+'" data-rede-id="'+Number(a.id)+'" data-rede-nome="'+nome+'">';
    return '<article class="rede-animal-card"><div class="rede-animal-imagem">'+foto+'</div>'+
      '<div class="rede-animal-info"><span class="rede-animal-selo">ONG responsável: '+ong+'</span>'+
      '<h3>'+nome+'</h3><p>'+esc(tipo)+' · '+esc(label(a.porte))+(a.castrado?' · Castrado':'')+'</p>'+
      '<p><strong>'+ong+'</strong> · '+cidade+'</p><div>'+badge(a.status)+
      (vacinados.has(Number(a.id))?'<span class="badge-vacinacao">Vacinação registrada ('+vacinados.get(Number(a.id))+' dose(s))</span>':'')+'</div>'+
      '<div class="rede-animal-acoes">'+(proprio?
        btn("Editar","editar-animal",a.id)+btn("Vacinar","vacinar",a.id)+btn("Excluir","excluir-animal",a.id,"action-danger"):
        '<span class="rede-encaminhar">'+(disponivel?'Outra ONG pode receber a indicação.':'Consulte a ONG antes de indicar.')+'</span>'+ (disponivel?btn("Copiar indicação","indicar-animal",a.id):""))+
      '</div></div></article>';
  }).join("");
  $("panel-content").innerHTML=sec("Animais cadastrados",
    '<p class="panel-muted">Consulte os animais de todas as ONGs, acompanhe a disponibilidade e compartilhe indicações. A gestão de cada cadastro permanece com a organização responsável.</p>'+
    '<div class="rede-animal-grid">'+(cards||'<p>Nenhum animal encontrado.</p>')+'</div>');
  document.querySelectorAll(".rede-animal-foto").forEach(img=>{
    const reserva=window.AdotaPetRetratos?.arquivo(img.dataset.redeNome);
    img.onerror=()=>{if(reserva&&img.src!==new URL(reserva,location.origin).href){img.onerror=()=>img.hidden=true;img.src=reserva;}else img.hidden=true;};
    img.src=f("animais/"+encodeURIComponent(img.dataset.redeId)+"/imagem");
  });
}
async function formAnimal(id) {
  const [abrigos,a] = await Promise.all([
    api(f(admin()?"abrigos":"abrigos?minhas=true")),
    id ? api(f("animais/"+id)) : Promise.resolve(null)
  ]);
  if(!abrigos.length){toast(admin()?"Cadastre um abrigo antes de cadastrar um animal.":"Sua conta ainda não está vinculada a uma organização. Solicite o vínculo ao administrador.");return;}
  openForm(id ? "Editar animal" : "Cadastrar animal",
    '<div class="panel-form-row">'+field("nome","Nome", "text",{required:true,maxlength:80,value:a?.nome})+
    select("abrigoId","Abrigo",abrigos.map(b=>[b.id,b.nome+" — "+b.cidade]),a?.abrigoId)+'</div>'+
    '<div class="panel-form-row">'+select("especie","Espécie",[["CAO","Cachorro"],["GATO","Gato"],["OUTRA","Outro"]],a?.especie)+
    select("sexo","Sexo",[["FEMEA","Fêmea"],["MACHO","Macho"]],a?.sexo)+'</div>'+
    '<div class="panel-form-row">'+select("porte","Porte",[["PEQUENO","Pequeno"],["MEDIO","Médio"],["GRANDE","Grande"]],a?.porte)+
    field("dataNascimento","Data de nascimento","date",{value:a?.dataNascimento})+'</div>'+
    field("raca","Raça (opcional)","text",{maxlength:80,value:a?.raca})+
    '<label><input type="checkbox" name="castrado" value="true"'+(a?.castrado?' checked':'')+'> Castrado</label>'+
    '<div class="panel-field"><label for="f-descricao">Descrição (opcional)</label><textarea name="descricao" id="f-descricao" maxlength="1000">'+
    esc(a?.descricao||"")+'</textarea></div>',
    d=>api(f("animais"+(id?"/"+id:"")),{method:id?"PUT":"POST",body:JSON.stringify({
      nome:d.nome,abrigoId:Number(d.abrigoId),especie:d.especie,sexo:d.sexo,
      porte:d.porte,dataNascimento:d.dataNascimento||null,raca:d.raca||null,
      castrado:d.castrado==="true",descricao:d.descricao||null
    })}));
}
let nomesAdotantesSolicitacoes = new Map();
async function solicitacoes() {
  const pedidos=await api(f("solicitacoes"));
  nomesAdotantesSolicitacoes = new Map(pedidos.map(p => [Number(p.adotanteId), p.adotante]));
  const meusAbrigosSolicitacoes=admin()?[]:await api(f("abrigos?minhas=true"));
  const idsMeusSolicitacoes=new Set(meusAbrigosSolicitacoes.map(a=>Number(a.id)));
  const cards=pedidos.length ? pedidos.map(p=>{
    const status=badge(p.status);
    const statusLabel=p.status==="PENDENTE"?"Aguardando análise":p.status==="EM_ANALISE"?"Em avaliação":label(p.status);
    const numeroWhats=p.telefoneContato?String(p.telefoneContato).replace(/\D/g,""):"";
    const contatoWhats=numeroWhats?(numeroWhats.length===11?"55"+numeroWhats:numeroWhats):"";
    const telefone=p.telefoneContato?'<span>'+esc(p.telefoneContato)+'</span> <a class="pedido-whatsapp" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+esc(contatoWhats)+'">Conversar no WhatsApp</a>':'Contato ainda não informado';
    const moradia=({CASA:"Casa",APARTAMENTO:"Apartamento",OUTRO:"Outro tipo de moradia"})[p.tipoMoradia]||"Não informado";
    const foto='<img class="pedido-foto" loading="lazy" alt="Foto de '+esc(p.animal)+'" data-pedido-foto="'+Number(p.animalId)+'" data-pedido-nome="'+esc(p.animal)+'">';
    const propriaOng=admin()||idsMeusSolicitacoes.has(Number(p.abrigoId));
    const chamadaWhatsapp=propriaOng && contatoWhatsApp(p.telefoneContato)
      ? '<a class="btn btn-outline pedido-chamar-whatsapp" target="_blank" rel="noopener noreferrer" href="'+
        esc("https://wa.me/"+contatoWhatsApp(p.telefoneContato)+"?text="+encodeURIComponent(mensagemContatoAdotante(p)))+
        '">Chamar no WhatsApp</a>' : "";
    const acoes='<div class="pedido-acoes">'+
        chamadaWhatsapp+
        (propriaOng && p.adotanteId ? btn("Ver documentos","documentos-usuario",p.adotanteId) : "")+
        (propriaOng && p.status==="PENDENTE"?btn("Iniciar avaliação","analisar",p.id):"")+
        (propriaOng && p.status==="EM_ANALISE"?btn("Checklist e visita","triagem",p.id)+btn("Aprovar","aprovar",p.id):"")+
        (propriaOng && ["PENDENTE","EM_ANALISE"].includes(p.status)?btn("Rejeitar","rejeitar",p.id,"action-danger"):"")+
        (propriaOng && p.status==="APROVADA"?btn("Formalizar adoção","formalizar",p.id):"")+
        '</div>';
    return '<article class="pedido-card"><div class="pedido-top">'+foto+
      '<div class="pedido-identidade"><span class="pedido-eyebrow">SOLICITAÇÃO #'+Number(p.id)+'</span>'+
      '<h3>'+esc(p.animal)+'</h3><p><strong>ONG:</strong> '+esc(p.ong||"Não informada")+'</p><p><strong>Adotante:</strong> '+esc(p.adotante)+'</p>'+
      '<div class="pedido-status">'+status+' <small>'+esc(statusLabel)+'</small></div></div></div>'+
      (propriaOng?'<div class="pedido-informacoes">'+
       '<div class="pedido-dado"><span>Telefone / WhatsApp</span><strong>'+telefone+'</strong></div>'+
       '<div class="pedido-dado"><span>Moradia</span><strong>'+esc(moradia)+'</strong></div>'+
       '<div class="pedido-dado"><span>Documentação</span><strong>'+(p.aceitaDocumentacao?'Disponível para apresentar':'Pendente de confirmação')+'</strong></div>'+
      '</div>'+
      '<div class="pedido-texto"><h4>Motivo da adoção</h4><p>'+esc(p.justificativa)+'</p></div>'+
      (p.disponibilidade?'<div class="pedido-texto"><h4>Rotina e cuidados</h4><p>'+esc(p.disponibilidade)+'</p></div>':'')+
      (p.experienciaAnimais?'<div class="pedido-texto"><h4>Experiência com animais</h4><p>'+esc(p.experienciaAnimais)+'</p></div>':'')+
      (p.visitaAgendadaEm?'<div class="pedido-texto"><h4>Visita agendada</h4><p>'+esc(new Date(p.visitaAgendadaEm).toLocaleString("pt-BR"))+'</p></div>':'')+
      (p.observacoesTriagem?'<div class="pedido-texto"><h4>Acompanhamento da avaliação</h4><p>'+esc(p.observacoesTriagem)+'</p></div>':'')+
      (p.parecer?'<div class="pedido-texto"><h4>Parecer da equipe</h4><p>'+esc(p.parecer)+'</p></div>':'') : '<p class="pedido-resumo-rede">Solicitação registrada por outra ONG. Para conhecer os detalhes, entre em contato com a organização responsável.</p>')+
      acoes+'</article>';
  }).join(""):'<div class="pedido-vazio"><h3>Nenhuma solicitação no momento</h3><p>Novos pedidos de adoção aparecerão aqui para avaliação.</p></div>';
  $("panel-content").innerHTML='<section class="pedido-area"><div class="pedido-cabecalho">'+
    '<div><span class="eyebrow">ADOÇÃO RESPONSÁVEL</span><h2>Solicitações de adoção</h2><p>Avalie cada história, entre em contato e acompanhe todas as etapas com cuidado.</p></div>'+
    '<span class="pedido-contador">'+pedidos.length+' solicitações</span></div>'+
    '<div class="pedido-lista">'+cards+'</div></section>'+
    sec("Acompanhamento pós-adoção",
      '<p class="panel-muted">Após formalizar uma adoção, você pode acompanhar as visitas e os cuidados com o animal.</p>'+
      '<div class="table-actions">'+
      (admin() ? '' : '<button type="button" class="btn btn-outline" data-open="visita">Registrar visita</button>')+
      '<button type="button" class="btn btn-outline" data-open="historico-visitas">Consultar visitas</button></div>');
  document.querySelectorAll(".pedido-foto").forEach(img=>{
    const nome=img.dataset.pedidoNome;
    const reserva=window.AdotaPetRetratos?.arquivo(nome);
    img.onerror=()=>{
      if(reserva&&img.getAttribute("src")!==reserva){img.onerror=()=>{img.style.display="none"};img.src=reserva;}
      else img.style.display="none";
    };
    img.src=f("animais/"+encodeURIComponent(img.dataset.pedidoFoto)+"/imagem");
  });
}
async function adocoes() {
  const lista=await api(f("adocoes"));
  function cards(itens) {
    return table(["ID","Animal","Data da adoção","Termo","Ações"],
      itens.map(a=>row([
        "<b>#"+Number(a.id)+"</b><span class='sub'>Solicitação #"+Number(a.solicitacaoId)+"</span>",
        esc(a.animal),
        esc(a.dataAdocao),
        badge(a.termoAssinado?"ASSINADO":"NÃO ASSINADO"),
        '<div class="table-actions">'+
        btn("Visitas","visitas-adocao",a.id)+
        (admin()?"":btn("Registrar visita","visitar-adocao",a.id))+'</div>'
      ])));
  }
  $("panel-content").innerHTML=sec("Consultar adoções",
    '<p class="panel-muted">Somente adoções formalizadas aparecem nesta lista. Filtre por intervalo, quando necessário.</p>'+
    '<form class="inline-filters" id="adoption-period">'+
    campoDataFiltro("de","Data inicial")+campoDataFiltro("ate","Data final")+
    '<button class="btn btn-outline" type="submit">Filtrar</button>'+
    '<button class="btn btn-outline" type="reset" id="adoption-reset">Limpar</button></form>')+
    '<div id="adoption-results">'+cards(lista)+'</div>';
  ativarFiltrosDeData($("adoption-period"));
  $("adoption-period").addEventListener("submit",async e=>{
    e.preventDefault();
    const d=new FormData(e.target);
    if((!!d.get("de")) !== (!!d.get("ate"))) {
      error(new Error("Informe a data inicial e a final, ou deixe ambas vazias."));
      return;
    }
    clearError();
    try {
      const params=new URLSearchParams();
      if(d.get("de")) {params.set("de",d.get("de"));params.set("ate",d.get("ate"));}
      const resultado=await api(f("adocoes")+(params.size?"?"+params.toString():""));
      $("adoption-results").innerHTML=cards(resultado);
    } catch(err) {error(err);}
  });
  $("adoption-reset").addEventListener("click",()=>{$("adoption-results").innerHTML=cards(lista);clearError();});
}
async function vacinas() {
  const dados=await api(f("vacinas"));
  if(admin()) action("+ Cadastrar vacina",()=>formVacina());
  $("panel-content").innerHTML=sec("Catálogo de vacinas",
    '<p class="panel-muted">O intervalo entre doses é opcional para vacinas de dose única.</p>')+
    table(["Nome","Espécie-alvo","Intervalo de doses","Ações"],dados.map(v=>row([
      "<b>"+esc(v.nome)+"</b>",esc(label(v.especieAlvo)),
      v.intervaloDias!=null?esc(v.intervaloDias)+" dias":"Dose única",
      admin()?'<div class="table-actions">'+btn("Editar","editar-vacina",v.id)+
        btn("Excluir","excluir-vacina",v.id,"action-danger")+'</div>':"—"
    ])));
}
async function formVacina(id) {
  const v=id?await api(f("vacinas/"+id)):null;
  openForm(id?"Editar vacina":"Cadastrar vacina",
    field("nome","Nome da vacina","text",{required:true,maxlength:100,value:v?.nome})+
    select("especieAlvo","Espécie-alvo",[["CAO","Cachorro"],["GATO","Gato"],["OUTRA","Outro"]],v?.especieAlvo)+
    field("intervaloDias","Intervalo entre doses (dias, opcional)","number",{min:1,value:v?.intervaloDias}),
    d=>api(f("vacinas"+(id?"/"+id:"")),{
      method:id?"PUT":"POST",
      body:JSON.stringify({
        nome:d.nome.trim(),especieAlvo:d.especieAlvo,
        intervaloDias:d.intervaloDias?Number(d.intervaloDias):null
      })
    }));
}
async function buscarVacinacoesRegistradas() {
  try {
    return await api(f("vacinacoes/registradas"));
  } catch(erro) {
    // Compatibilidade enquanto o servidor Render ainda estiver na versão
    // anterior à rota agregada. Consultar apenas animais que possuem doses.
    if(!/404/.test(String(erro.message))) throw erro;
    const resumo=await api(f("vacinacoes/resumo"));
    const encontrados=await Promise.allSettled(resumo.map(async item=>{
      const id=Number(item.animalId);
      const [historico,animal]=await Promise.all([
        api(f("animais/"+id+"/vacinacoes")),
        api(f("animais/"+id))
      ]);
      return historico.map(v=>({
        animalId:id,animal:v.animal||animal.nome,
        vacina:v.vacina,dataAplicacao:v.dataAplicacao,
        proximaDose:v.proximaDose,statusAnimal:animal.status,
        demonstracao:!!v.veterinario && v.veterinario.includes("Registro demonstrativo")
      }));
    }));
    return encontrados.filter(r=>r.status==="fulfilled")
      .flatMap(r=>r.value)
      .sort((a,b)=>String(b.dataAplicacao).localeCompare(String(a.dataAplicacao)));
  }
}
async function aplicacoes() {
  const [vencidas,registros]=await Promise.all([
    api(f("vacinacoes/vencidas")),buscarVacinacoesRegistradas()
  ]);
  action("+ Registrar vacinação",()=>formAplicacao());
  $("panel-content").innerHTML=sec("Vacinações registradas",
    '<p class="panel-muted">Acompanhe os registros de vacinação dos animais sem alterar sua disponibilidade para adoção.</p>')+
    table(["Animal","Vacina","Data","Disponibilidade / Registro"],registros.map(v=>row([
      '<div class="vacina-animal-cell">'+
        '<img class="vacina-foto-mini" loading="lazy" alt="Foto de '+esc(v.animal)+'"'+
        ' data-vacinacao-id="'+Number(v.animalId)+'" data-vacinacao-nome="'+esc(v.animal)+'">'+
        '<div class="vacina-animal-nome"><b>'+esc(v.animal)+'</b>'+
        '<span class="sub">Animal #'+Number(v.animalId)+'</span></div></div>',
      esc(v.vacina),
      esc(v.dataAplicacao),
      '<div class="vacinacao-estados">'+badge(v.statusAnimal)+
        '<span class="pill pill-neutral">Registro cadastrado</span></div>'
    ])))+
    sec("Doses vencidas",
    '<p class="panel-muted">Consulte os reforços pendentes conforme os registros de aplicação.</p>')+
    table(["Animal","Vacina","Aplicação","Próxima dose"],
      vencidas.map(v=>row([
        "<b>"+esc(v.animal)+"</b><span class='sub'>ID "+Number(v.animalId)+"</span>",
        esc(v.vacina),esc(v.dataAplicacao),badge("VENCIDA")+" "+esc(v.proximaDose)
      ])))+
    sec("Consultar histórico de vacinação",'<form class="inline-filters" id="history-form">'+
      field("animalId","ID do animal","number",{required:true,min:1})+
      '<button type="submit" class="btn btn-outline">Consultar</button></form>'+
      '<div id="history-result" aria-live="polite"></div>');
  // A foto é obtida pelo mesmo endpoint dos animais e cartões de solicitações.
  // Caso não exista imagem no banco, usar a galeria de retratos existente.
  document.querySelectorAll(".vacina-foto-mini[data-vacinacao-id]").forEach(img=>{
    const reserva=window.AdotaPetRetratos?.arquivo(img.dataset.vacinacaoNome);
    img.onerror=()=>{
      if(reserva && !img.dataset.fotoAlternativa){
        img.dataset.fotoAlternativa="1";
        img.onerror=()=>{img.hidden=true;};
        img.src=reserva;
      }else{
        img.hidden=true;
      }
    };
    img.src=f("animais/"+encodeURIComponent(img.dataset.vacinacaoId)+"/imagem");
  });
  $("history-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const id=Number(new FormData(e.target).get("animalId"));
    try {
      const registros=await api(f("animais/"+id+"/vacinacoes"));
      $("history-result").innerHTML=table(["Vacina","Aplicação","Próxima dose","Veterinário"],
        registros.map(v=>row([esc(v.vacina),esc(v.dataAplicacao),esc(v.proximaDose||"—"),esc(v.veterinario||"—")])));
    } catch(err){error(err);}
  });
}
async function formAplicacao(animalId) {
  const vacinas=await api(f("vacinas"));
  if(!vacinas.length) {toast("O administrador precisa cadastrar uma vacina primeiro.");return;}
  openForm("Registrar aplicação",
    field("animalId","ID do animal","number",{required:true,min:1,value:animalId||""})+
    select("vacinaId","Vacina",vacinas.map(v=>[v.id,v.nome+" ("+label(v.especieAlvo)+")"]))+
    '<div class="panel-form-row">'+field("dataAplicacao","Data da aplicação","date",{required:true,value:hojeISO()})+
    field("proximaDose","Próxima dose (opcional)","date")+'</div>'+
    field("veterinario","Veterinário responsável (opcional)","text",{maxlength:120}),
    d=>api(f("animais/"+Number(d.animalId)+"/vacinacoes"),{
      method:"POST",body:JSON.stringify({
        vacinaId:Number(d.vacinaId),dataAplicacao:d.dataAplicacao,
        proximaDose:d.proximaDose||null,veterinario:d.veterinario||null
      })
    }));
}
async function abrigos() {
  const dados=await api(f("abrigos"));
  if(admin()) action("+ Cadastrar abrigo",()=>formAbrigo());
  const acoes=a=>admin()?'<div class="ong-painel-acoes">'+
    btn("Editar","editar-abrigo",a.id)+
    btn("Voluntários","voluntarios",a.id)+
    btn("Excluir","excluir-abrigo",a.id,"action-danger")+
    '</div>':"";
  const tabela=table(["Abrigo","Cidade","UF","Capacidade","Ações"],dados.map(a=>row([
    "<b>"+esc(a.nome)+"</b>",esc(a.cidade),esc(a.uf),esc(a.capacidade),
    acoes(a)||"—"
  ])));
  const cartoes=dados.map(a=>
    '<article class="ong-painel-card">'+
    '<div class="ong-painel-card-cabecalho"><span class="ong-painel-marcador" aria-hidden="true">'+panelIcon("home")+'</span>'+
    '<div class="ong-painel-titulo"><span class="ong-painel-legenda">ORGANIZAÇÃO PARCEIRA</span>'+
    '<h3>'+esc(a.nome)+'</h3></div></div>'+
    '<dl class="ong-painel-dados">'+
    '<div><dt>Cidade</dt><dd>'+esc(a.cidade)+'</dd></div>'+
    '<div><dt>UF</dt><dd>'+esc(a.uf)+'</dd></div>'+
    '<div><dt>Capacidade</dt><dd>'+esc(a.capacidade)+' animais</dd></div>'+
    '</dl>'+
    (admin()?'<div class="ong-painel-card-rodape">'+acoes(a)+'</div>':'')+
    '</article>'
  ).join("");
  $("panel-content").innerHTML=sec("ONGs parceiras do AdotaPet",
    '<p class="panel-muted">Organizações que fazem parte da nossa rede de cuidado e acolhimento.</p>')+
    '<div class="ong-painel-desktop">'+tabela+'</div>'+
    '<div class="ong-painel-mobile">'+(cartoes||'<p class="panel-muted">Nenhuma organização cadastrada.</p>')+'</div>';
}
async function formAbrigo(id) {
  const a=id?await api(f("abrigos/"+id)):null;
  openForm(id?"Editar abrigo":"Cadastrar abrigo",
    field("nome","Nome do abrigo","text",{required:true,maxlength:120,value:a?.nome})+
    field("endereco","Endereço","text",{required:true,maxlength:200,value:a?.endereco})+
    '<div class="panel-form-row">'+field("cidade","Cidade","text",{required:true,maxlength:80,value:a?.cidade})+
    field("uf","UF","text",{required:true,maxlength:2,minlength:2,value:a?.uf,placeholder:"SC"})+'</div>'+
    '<div class="panel-form-row">'+field("telefone","Telefone (opcional)","text",{maxlength:20,value:a?.telefone})+
    field("capacidade","Capacidade","number",{required:true,min:1,value:a?.capacidade})+'</div>',
    d=>api(f("abrigos"+(id?"/"+id:"")),{
      method:id?"PUT":"POST",body:JSON.stringify({
        nome:d.nome,endereco:d.endereco,cidade:d.cidade,uf:d.uf,
        telefone:d.telefone||null,capacidade:Number(d.capacidade)
      })
    }));
}
async function gerenciarVoluntarios(abrigoId) {
  const [vinculados,usuarios]=await Promise.all([
    api(f("abrigos/"+abrigoId+"/voluntarios")),api(f("usuarios?perfil=VOLUNTARIO"))
  ]);
  const disponiveis=usuarios.filter(u=>u.ativo&&!vinculados.some(v=>v.id===u.id));
  openForm("Voluntários do abrigo",
    '<div class="panel-banner">Vinculados: '+(vinculados.length?vinculados.map(v=>esc(v.nome)).join(", "):"nenhum")+'</div>'+
    (disponiveis.length?select("usuarioId","Vincular voluntário ativo",
      disponiveis.map(u=>[u.id,u.nome+" — "+u.email])):
      '<p>Não há voluntários ativos disponíveis para novo vínculo.</p>')+
    '<div class="panel-banner warning">Para desvincular um voluntário, use o botão abaixo.</div>'+
    '<div class="table-actions">'+vinculados.map(v=>btn("Desvincular "+v.nome,"desvincular",v.id,"action-danger")).join("")+'</div>',
    d=>{if(!d.usuarioId)throw Error("Selecione um voluntário disponível.");
      return api(f("abrigos/"+abrigoId+"/voluntarios"),{
        method:"POST",body:JSON.stringify({usuarioId:Number(d.usuarioId)})
      });});
  // Botões internos são processados aqui porque o modal também recebe eventos.
  $("form-container").querySelectorAll("[data-action=desvincular]").forEach(b=>b.addEventListener("click",async()=>{
    if(!confirm("Desvincular este voluntário do abrigo?"))return;
    try {
      await api(f("abrigos/"+abrigoId+"/voluntarios/"+b.dataset.id),{method:"DELETE"});
      closeDialog();toast("Voluntário desvinculado.");await render();
    }catch(err){error(err);}
  }));
}
async function usuarios() {
  const dados=await api(f("usuarios"));
  action("+ Cadastrar usuário",()=>formUsuario());
  $("panel-content").innerHTML=sec("Contas da plataforma",
    '<p class="panel-muted">Somente administradores acessam dados pessoais. Excluir uma conta significa desativá-la sem apagar o histórico.</p>')+
    table(["Nome","E-mail","Perfil","Situação","Ações"],dados.map(u=>row([
      "<b>"+esc(u.nome)+"</b><span class='sub'>"+esc(u.cidade||"")+"</span>",
      esc(u.email),esc(u.perfil),
      badge(u.ativo?"ATIVO":"INATIVO"),
      '<div class="table-actions">'+btn("Editar","editar-usuario",u.id)+
      (u.perfil==="ADOTANTE"?btn("Documentos","documentos-usuario",u.id):"")+
      (u.ativo?btn("Desativar","desativar-usuario",u.id,"action-danger"):
      btn("Reativar","reativar-usuario",u.id))+'</div>'
    ])));
}
async function documentosUsuario(id) {
  if(!equipe()) return;
  // Voluntários não acessam a API administrativa de usuários.
  // O nome do adotante é obtido de solicitações autorizadas a este perfil.
  const u=admin()?await api(f("usuarios/"+id)):{nome:nomesAdotantesSolicitacoes.get(Number(id)) || "adotante"};
  const docs=await api(f("documentos-usuarios/usuario/"+id));
  const tipos=[["IDENTIFICACAO","Documento de identificação"],["RESIDENCIA","Comprovante de residência"],["FOTO_AMBIENTE","Foto do ambiente (opcional)"]];
  const checklist=tipos.map(([tipo,nome])=>{
    const achados=docs.filter(x=>x.tipo===tipo);
    return '<div class="doc-check-row"><span class="doc-status '+(achados.length?'doc-ok':'')+'">'+(achados.length?'✓':'○')+'</span>'+
      '<div><strong>'+esc(nome)+'</strong><small>'+(achados.length?'Arquivo recebido':'Aguardando envio')+'</small></div></div>';
  }).join("");
  const lista=docs.map(d=>'<div class="doc-arquivo"><span>'+esc(d.nomeArquivo)+'</span>'+
    '<button type="button" class="action-button" data-doc-download="'+Number(d.id)+'">Baixar</button>'+
    (admin()?'<button type="button" class="action-button action-danger" data-doc-excluir="'+Number(d.id)+'">Excluir</button>':"")+'</div>').join("");
  $("form-container").innerHTML='<span class="eyebrow">AVALIAÇÃO DE ADOÇÃO</span><h2 id="form-title">Documentação de '+esc(u.nome)+'</h2>'+
    '<p class="panel-muted">Confira os documentos recebidos e as pendências para a avaliação responsável da solicitação. Os arquivos são de acesso restrito.</p>'+
    '<div class="doc-checklist">'+checklist+'</div>'+
    '<div class="doc-arquivos">'+(lista||'<p class="panel-muted">Nenhum arquivo anexado.</p>')+'</div>'+
    (admin()?'<form id="doc-upload-form" class="panel-form">'+
    '<div class="panel-field"><label for="doc-tipo">Documento</label><select id="doc-tipo" required><option value="IDENTIFICACAO">Documento de identificação</option><option value="RESIDENCIA">Comprovante de residência</option><option value="FOTO_AMBIENTE">Foto do ambiente</option></select></div>'+
    '<div class="panel-field"><label for="doc-arquivo">Adicionar documento ou foto (PDF, JPG ou PNG, até 2 MB)</label><input id="doc-arquivo" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required></div>'+
    '<p class="panel-muted">Os arquivos são privados e ficam disponíveis apenas para o adotante e a equipe autorizada a analisar a solicitação.</p>'+
    '<p id="doc-erro" class="panel-alert" hidden></p><button type="submit" class="btn btn-deep">Adicionar arquivo</button></form>':'<p class="panel-muted">Você pode visualizar os documentos relacionados às solicitações da sua organização. O envio e a exclusão são realizados pelo adotante ou administrador.</p>');
  $("form-dialog").showModal();
  if(admin()) $("doc-upload-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const file=$("doc-arquivo").files[0],tipo=$("doc-tipo").value;
    if(!file||file.size>2*1024*1024){$("doc-erro").hidden=false;$("doc-erro").textContent="O arquivo deve ter até 2 MB.";return;}
    const form=new FormData();form.append("tipo",tipo);form.append("arquivo",file);
    const btn=e.currentTarget.querySelector('button[type="submit"]');btn.disabled=true;
    try{
      const resp=await fetch(f("documentos-usuarios/usuario/"+id),{method:"POST",headers:{"Authorization":"Bearer "+sessao.token},body:form});
      if(!resp.ok)throw Error("Não foi possível enviar o arquivo (HTTP "+resp.status+").");
      $("form-dialog").close();toast("Documento anexado com segurança.");await documentosUsuario(id);
    }catch(err){$("doc-erro").hidden=false;$("doc-erro").textContent=err.message;}
    finally{btn.disabled=false;}
  });
  $("form-container").querySelectorAll("[data-doc-download]").forEach(btn=>btn.addEventListener("click",async()=>{
    const docId=Number(btn.dataset.docDownload);
    const resp=await fetch(f("documentos-usuarios/"+docId+"/download"),{headers:{"Authorization":"Bearer "+sessao.token}});
    if(!resp.ok){toast("Não foi possível baixar o arquivo.");return;}
    const blob=await resp.blob(),url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="documento-adotapet-"+docId;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }));
  $("form-container").querySelectorAll("[data-doc-excluir]").forEach(btn=>btn.addEventListener("click",async()=>{
    if(!confirm("Excluir definitivamente este anexo?"))return;
    const docId=Number(btn.dataset.docExcluir);
    const resp=await fetch(f("documentos-usuarios/"+docId),{method:"DELETE",headers:{"Authorization":"Bearer "+sessao.token}});
    if(!resp.ok){toast("Não foi possível excluir o anexo.");return;}
    $("form-dialog").close();await documentosUsuario(id);
  }));
}
async function formUsuario(id) {
  const [u,ongs]=await Promise.all([id?api(f("usuarios/"+id)):Promise.resolve(null),api(f("abrigos"))]);
  const p=[["ADOTANTE","Adotante"],["VOLUNTARIO","Voluntário"],["ADMIN","Administrador"]];
  openForm(id?"Editar usuário":"Cadastrar usuário",
    field("nome","Nome completo","text",{required:true,maxlength:120,value:u?.nome})+
    field("email","E-mail","email",{required:true,maxlength:160,value:u?.email})+
    '<div class="panel-form-row">'+select("perfil","Perfil",p,u?.perfil||"ADOTANTE")+
    field("senha",id?"Nova senha":"Senha (mínimo de 8 caracteres)","password",{required:!id,minlength:8,maxlength:72})+'</div>'+
    '<div class="panel-form-row">'+field("telefone","Telefone (opcional)","text",{maxlength:20,value:u?.telefone})+
    field("cidade","Cidade (opcional)","text",{maxlength:80,value:u?.cidade})+'</div>'+
    '<div id="volunteer-ong-field" class="panel-field">'+
      select("abrigoId","ONG do voluntário",[[ "","Selecione a ONG"],...ongs.map(a=>[a.id,a.nome+" — "+a.cidade])],u?.abrigoId||"",false)+'</div>',
    d=>{
      if(d.perfil==="VOLUNTARIO"&&!d.abrigoId) throw Error("Selecione a ONG à qual o voluntário pertence.");
      return api(f("usuarios"+(id?"/"+id:"")),{
      method:id?"PUT":"POST",
      body:JSON.stringify(id?{
        nome:d.nome,email:d.email,novaSenha:d.senha||null,
        telefone:d.telefone||null,cidade:d.cidade||null,perfil:d.perfil,
        abrigoId:d.perfil==="VOLUNTARIO"?Number(d.abrigoId):null
      }:{
        nome:d.nome,email:d.email,senha:d.senha,
        telefone:d.telefone||null,cidade:d.cidade||null,perfil:d.perfil,
        abrigoId:d.perfil==="VOLUNTARIO"?Number(d.abrigoId):null
      })
    });}
  );
  const perfil=$("f-perfil"),container=$("volunteer-ong-field");
  const ajustar=()=>{container.hidden=perfil.value!=="VOLUNTARIO";$("f-abrigoId").required=perfil.value==="VOLUNTARIO";};
  perfil.addEventListener("change",ajustar);ajustar();
}
async function relatorios() {
  const [statuses,vencidas] = await Promise.all([
    api(f("relatorios/animais-por-status")),api(f("vacinacoes/vencidas"))
  ]);
  const total=Object.values(statuses).reduce((x,y)=>x+Number(y),0);
  const barras=Object.entries(statuses).map(([status,count])=>{
    const pct=total?Math.round(100*count/total):0;
    return '<div class="fact"><strong>'+esc(count)+'</strong><span>'+esc(label(status))+'</span>'+
      '<div style="height:9px;border-radius:9px;background:#d1e1ca;margin-top:12px">'+
      '<div style="width:'+pct+'%;height:100%;background:var(--green);border-radius:9px"></div></div></div>';
  }).join("");
  const hoje=hojeISO();
  const primeiro=hoje.substring(0,7)+"-01";
  $("panel-content").innerHTML=
    '<div class="metric-grid">'+stat(total,"Animais no sistema","paw")+
    stat(statuses.ADOTADO||0,"Animais adotados","heart")+
    stat(vencidas.length,"Doses vencidas","vaccine")+'</div>'+
    sec("Distribuição dos animais por status",'<div class="panel-facts">'+barras+'</div>')+
    sec("Adoções por período",'<form id="period-form" class="inline-filters">'+
      campoDataFiltro("de","Data inicial",{required:true,value:primeiro})+
      campoDataFiltro("ate","Data final",{required:true,value:hoje})+
      '<button class="btn btn-outline" type="submit">Consultar</button></form>'+
      '<div id="period-result" aria-live="polite"><p class="panel-muted">Selecione o período e consulte as adoções formalizadas.</p></div>')+
    sec("Vacinações vencidas",'<p>'+vencidas.length+' registro(s) possuem a próxima dose anterior à data atual.</p>');
  ativarFiltrosDeData($("period-form"));
  $("period-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const dados=new FormData(e.target);
    try{
      const resposta=await api(f("relatorios/adocoes-por-periodo?de="+
        encodeURIComponent(dados.get("de"))+"&ate="+encodeURIComponent(dados.get("ate"))));
      $("period-result").innerHTML='<div class="metric metric-green"><strong>'+esc(resposta.total)+
        '</strong><span>Adoção(ões) formalizada(s) de '+esc(resposta.de)+' a '+esc(resposta.ate)+'</span></div>';
    } catch(err){error(err);}
  });
}
async function formTriagem(id) {
  const p=await api(f("solicitacoes/"+id));
  const check=(nome,rotulo,valor)=>'<label class="triagem-check"><input type="checkbox" name="'+nome+'" value="true"'+(valor?' checked':'')+'><span>'+rotulo+'</span></label>';
  openForm("Visita e checklist de adoção",
    '<p class="panel-muted">Acompanhe as etapas da avaliação. O registro pertence à ONG responsável pela solicitação.</p>'+
    field("visitaAgendadaEm","Data e horário da visita (opcional)","datetime-local",{value:p.visitaAgendadaEm?String(p.visitaAgendadaEm).slice(0,16):""})+
    '<div class="triagem-checklist">'+
    check("contato","Contato com adotante realizado",p.triagemContato)+
    check("documentos","Documentos conferidos",p.triagemDocumentos)+
    check("entrevista","Entrevista realizada",p.triagemEntrevista)+
    check("ambiente","Condições do ambiente verificadas",p.triagemAmbiente)+
    check("orientacoes","Orientações sobre cuidados repassadas",p.triagemOrientacoes)+
    '</div>'+
    '<div class="panel-field"><label for="f-observacoes">Observações da avaliação</label><textarea name="observacoes" id="f-observacoes" maxlength="1000">'+esc(p.observacoesTriagem||"")+'</textarea></div>'+
    '<p class="panel-muted">A aprovação permanece uma decisão da equipe responsável, após a análise dos critérios e dos documentos.</p>',
    d=>api(f("solicitacoes/"+id+"/triagem"),{method:"PATCH",body:JSON.stringify({
      visitaAgendadaEm:d.visitaAgendadaEm||null,contato:!!d.contato,
      documentos:!!d.documentos,entrevista:!!d.entrevista,ambiente:!!d.ambiente,
      orientacoes:!!d.orientacoes,observacoes:d.observacoes||null
    })}));
}
// Canal de contato somente para a ONG responsável. O WhatsApp exige envio manual.
function contatoWhatsApp(telefone) {
  let numero=String(telefone||"").replace(/\D/g,"");
  if(numero.startsWith("00")) numero=numero.slice(2);
  if(numero.length===10||numero.length===11) numero="55"+numero;
  return numero.length>=12 && numero.length<=15 ? numero : null;
}
function mensagemContatoAdotante(p) {
  if(p.status==="APROVADA") return mensagemAprovacao(p);
  const nome=String(p.adotante||"").trim().split(/\s+/)[0]||"tudo bem";
  const ong=String(p.ong||"AdotaPet").trim();
  const animal=String(p.animal||"o animal");
  const abertura="Olá, "+nome+"! Aqui é a equipe da "+ong+".\n\n";
  const contexto="Estamos entrando em contato sobre sua solicitação de adoção de "+animal+". ";
  const etapa=p.status==="PENDENTE"
    ? "Recebemos seu interesse e gostaríamos de confirmar algumas informações para iniciar a avaliação."
    :p.status==="EM_ANALISE"
    ? "Seu pedido está em avaliação e gostaríamos de conversar sobre as próximas etapas e, se necessário, agendar uma visita."
    :p.status==="REJEITADA"
    ? "Gostaríamos de conversar de forma reservada sobre o resultado da avaliação e esclarecer suas dúvidas."
    : "Gostaríamos de conversar sobre o andamento do seu processo de adoção.";
  return abertura+contexto+etapa+"\n\nVocê teria disponibilidade para conversar por aqui?\n\nAtenciosamente,\nEquipe "+ong;
}
function mensagemAprovacao(p) {
  const nome=String(p.adotante||"").trim().split(/\s+/)[0]||"Olá";
  const ong=String(p.ong||"equipe AdotaPet").trim();
  return "Olá, "+nome+"! Aqui é a equipe da "+ong+".\n\n"+
    "Temos uma ótima notícia: sua solicitação de adoção de "+p.animal+
    " foi aprovada após nossa avaliação!\n\n"+
    "O próximo passo é alinharmos os detalhes da entrega responsável, "+
    "a assinatura do termo de adoção e as orientações sobre os cuidados com o animal. "+
    "A adoção será concluída após essa formalização.\n\n"+
    "Podemos conversar por aqui para combinar os próximos passos?\n\n"+
    "Agradecemos seu carinho e interesse em oferecer um lar!\nEquipe "+ong;
}
function abrirAvisoAprovacao(p) {
  if(!p || p.status!=="APROVADA") {
    toast("A comunicação de aprovação só fica disponível após a decisão registrada.");
    return;
  }
  const numero=contatoWhatsApp(p.telefoneContato);
  const texto=mensagemAprovacao(p);
  const url=numero?"https://wa.me/"+numero+"?text="+encodeURIComponent(texto):null;
  $("form-container").innerHTML=
    '<span class="eyebrow">CONTATO COM O ADOTANTE</span>'+
    '<div class="aprovacao-etapas"><strong>Etapa 2 de 2 — Comunicar o adotante</strong></div>'+
    '<h2 id="form-title">Solicitação aprovada</h2>'+
    '<p class="panel-muted">A aprovação de <strong>'+esc(p.animal)+'</strong> foi registrada. '+
    'Confira a mensagem antes de encaminhá-la ao adotante.</p>'+
    '<div class="aprovacao-resumo"><div><span>Adotante</span><strong>'+esc(p.adotante)+'</strong></div>'+
    '<div><span>ONG responsável</span><strong>'+esc(p.ong||"AdotaPet")+'</strong></div>'+
    '<div><span>Contato</span><strong>'+esc(p.telefoneContato||"Não informado")+'</strong></div></div>'+
    '<div class="panel-field"><label for="mensagem-aprovacao">Mensagem de comunicação</label>'+
    '<textarea id="mensagem-aprovacao" rows="11" readonly>'+esc(texto)+'</textarea></div>'+
    '<p class="panel-muted">O WhatsApp será aberto com a mensagem preparada. '+
    'Revise e pressione Enviar no aplicativo. Nenhuma mensagem é enviada automaticamente.</p>'+
    (!url?'<p class="panel-alert" role="alert">O telefone não está disponível ou precisa ser corrigido no cadastro.</p>':'')+
    '<div class="aprovacao-acoes">'+
    (url?'<a class="btn btn-deep" id="abrir-whatsapp-aprovacao" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>':'')+
    '<button type="button" class="btn btn-outline" id="copiar-aprovacao">Copiar mensagem</button>'+
    '<button type="button" class="btn btn-outline" id="fechar-aprovacao">Concluir</button></div>'+
    '<p class="panel-muted">Próxima etapa: formalização do termo de responsabilidade e organização da entrega.</p>';
  if(!$("form-dialog").open) $("form-dialog").showModal();
  $("copiar-aprovacao").addEventListener("click",async ()=>{
    try {await navigator.clipboard.writeText(texto);toast("Mensagem copiada.");}
    catch {window.prompt("Copie a mensagem:",texto);}
  });
  $("fechar-aprovacao").addEventListener("click",closeDialog);
}
async function avisoAprovacaoExistente(id) {
  const p=await api(f("solicitacoes/"+id));
  abrirAvisoAprovacao(p);
}
async function formParecer(id,operacao) {
  const aprovar=operacao==="aprovar";
  openForm(aprovar?"Aprovar solicitação":"Rejeitar solicitação",
    (aprovar?
      '<div class="aprovacao-etapas"><strong>Etapa 1 de 2 — Registrar aprovação</strong>'+
      '<p>Preencha o parecer e confirme os critérios. Ao salvar, a próxima tela exibirá o botão <strong>Abrir WhatsApp</strong> e a mensagem pronta para o adotante.</p></div>'+
      '<p class="panel-muted">A aprovação autoriza a próxima etapa, mas não formaliza a adoção.</p>':
      '<p class="panel-muted">Registre a justificativa da decisão, com linguagem objetiva e respeitosa.</p>')+
    textArea("parecer",aprovar?"Parecer da avaliação":"Justificativa da decisão")+
    (aprovar?'<label class="triagem-check"><input type="checkbox" name="confirmacao" value="sim" required>'+
    '<span>Confirmo que revisei os critérios de avaliação e autorizo a aprovação desta solicitação.</span></label>':''),
    async d=>{
      if(!d.parecer?.trim()) throw new Error("Informe o parecer da equipe.");
      if(aprovar && d.confirmacao!=="sim") throw new Error("Confirme a revisão dos critérios.");
      const resultado=await api(f("solicitacoes/"+id+"/"+operacao),{
        method:"PATCH",body:JSON.stringify({parecer:d.parecer.trim()})
      });
      return aprovar ? {
        message:"Solicitação aprovada. Prepare o contato com o adotante.",
        afterSuccess:()=>abrirAvisoAprovacao(resultado)
      } : {message:"Decisão registrada com sucesso."};
    },aprovar?"Aprovar e preparar WhatsApp":"Registrar decisão");
}
function formFormalizar(id) {
  openForm("Formalizar adoção",
    '<p>Adoções só podem ser formalizadas depois da aprovação da solicitação e assinatura do termo.</p>'+
    '<label><input type="checkbox" name="termoAssinado" required value="true"> Confirmo que o termo de responsabilidade foi assinado.</label>'+
    field("observacoes","Observações (opcional)","text",{maxlength:500}),
    async d=>{
      const resultado=await api(f("adocoes"),{
        method:"POST",body:JSON.stringify({solicitacaoId:id,
          termoAssinado:d.termoAssinado==="true",observacoes:d.observacoes||null})
      });
      return {message:"Adoção #"+resultado.id+" formalizada. Guarde esse ID para registrar visitas."};
    });
}
function formVisita(adocaoId) {
  openForm("Registrar visita pós-adoção",
    field("adocaoId","ID da adoção","number",{required:true,min:1,value:adocaoId||""})+
    field("dataVisita","Data da visita","date",{required:true,value:hojeISO()})+
    textArea("observacoes","Observações da visita")+
    '<label><input type="checkbox" name="animalBemCuidado" checked value="true"> O animal está bem cuidado.</label>',
    d=>api(f("adocoes/"+Number(d.adocaoId)+"/visitas"),{
      method:"POST",body:JSON.stringify({dataVisita:d.dataVisita,
        observacoes:d.observacoes.trim(),animalBemCuidado:d.animalBemCuidado==="true"})
    }));
}
function formHistoricoVisitas(adocaoId) {
  openForm("Consultar visitas",
    field("adocaoId","ID da adoção","number",{required:true,min:1,value:adocaoId||""}),
    async d=>{
      const dados=await api(f("adocoes/"+Number(d.adocaoId)+"/visitas"));
      $("panel-content").insertAdjacentHTML("afterbegin",sec("Histórico da adoção #"+Number(d.adocaoId),
        table(["Data","Bem-estar","Observações"],dados.map(v=>row([
          esc(v.dataVisita),badge(v.animalBemCuidado?"BEM CUIDADO":"ATENÇÃO"),esc(v.observacoes)
        ])))));
      return {skipRender:true,message:"Histórico carregado."};
    });
}
async function deletar(recurso,id,mensagem) {
  if(!confirm(mensagem))return;
  try {await api(f(recurso+"/"+id),{method:"DELETE"});toast("Operação realizada.");await render();}
  catch(err){error(err);}
}

$("panel-nav").addEventListener("click",e=>{
  const b=e.target.closest("[data-view]");
  if(!b) return;
  visao=b.dataset.view;
  render();
});
$("panel-content").addEventListener("click",async e=>{
  const go=e.target.closest("[data-go]");
  if(go){visao=go.dataset.go;await render();return;}
  const open=e.target.closest("[data-open]");
  if(open){if(open.dataset.open==="visita")formVisita();if(open.dataset.open==="historico-visitas")formHistoricoVisitas();return;}
  const b=e.target.closest("[data-action]");
  if(!b) return;
  const id=Number(b.dataset.id);
  try {
    switch(b.dataset.action) {
      case "indicar-animal": {
        const animal=await api(f("animais/"+id));
        const mensagem="Conheça "+animal.nome+", disponível na "+animal.abrigo+" ("+animal.cidade+"). Veja o AdotaPet: https://adotapet-site.onrender.com/#animais";
        if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(mensagem);toast("Indicação copiada! Compartilhe com a pessoa interessada.");}
        else{prompt("Copie a indicação para compartilhar:",mensagem);}
        return;
      }
      case "editar-animal": return formAnimal(id);
      case "excluir-animal": return deletar("animais",id,"Excluir este animal? Se houver vacinação ou solicitações, o backend impedirá a exclusão.");
      case "visitas-adocao": return formHistoricoVisitas(id);
      case "visitar-adocao": return formVisita(id);
      case "vacinar": return formAplicacao(id);
      case "triagem": return formTriagem(id);
      case "analisar":
        await api(f("solicitacoes/"+id+"/analisar"),{method:"PATCH"});
        toast("Avaliação iniciada. Registre a visita e o checklist.");
        await render();
        return formTriagem(id);
      case "aprovar": return formParecer(id,"aprovar");
      case "rejeitar": return formParecer(id,"rejeitar");
      case "avisar-aprovacao": return avisoAprovacaoExistente(id);
      case "formalizar": return formFormalizar(id);
      case "editar-vacina": return formVacina(id);
      case "excluir-vacina": return deletar("vacinas",id,"Excluir esta vacina? Registros de doses já aplicadas devem ser preservados.");
      case "editar-abrigo": return formAbrigo(id);
      case "voluntarios": return gerenciarVoluntarios(id);
      case "excluir-abrigo": return deletar("abrigos",id,"Excluir este abrigo? A exclusão é bloqueada quando há animais associados.");
      case "documentos-usuario": return documentosUsuario(id);
      case "editar-usuario": return formUsuario(id);
      case "desativar-usuario": return deletar("usuarios",id,"Desativar este usuário? O histórico será preservado.");
      case "reativar-usuario":
        await api(f("usuarios/"+id+"/reativar"),{method:"PATCH"});toast("Conta reativada.");return render();
    }
  } catch(err){error(err);}
});
$("close-dialog").addEventListener("click",closeDialog);
$("form-dialog").addEventListener("click",e=>{if(e.target===$("form-dialog"))closeDialog();});
$("logout").addEventListener("click",()=>{
  sessionStorage.removeItem("adotapet-sessao");
  window.location.href="/";
});
$("year").textContent=new Date().getFullYear();
(async function iniciar(){
  if(!sessao?.token){
    $("current-user").textContent="Sem sessão";
    await render();
    return;
  }
  try{
    const usuario=await api("/api/auth/me");
    if(!["ADMIN","VOLUNTARIO"].includes(usuario.perfil)) {
      sessao=null;
      sessionStorage.removeItem("adotapet-sessao");
      $("current-user").textContent="Acesso não autorizado";
      await render();
      return;
    }
    sessao.usuario=usuario;
    
    sessionStorage.setItem("adotapet-sessao",JSON.stringify(sessao));
    $("current-user").textContent=usuario.nome+" · "+usuario.perfil;
    $("panel-nav").querySelectorAll("[data-admin-only]").forEach(e=>e.hidden=usuario.perfil!=="ADMIN");
    await render();
  }catch(err){error(err);await render();}
})();


// ADOTAPET_ONG_VACINA_GATO_V1: aprimoramentos administrativos.
// A imagem é armazenada na vacina do PostgreSQL e não somente exibida no navegador.
formVacina = async function(id) {
  const vacinaAtual=id?await api(f("vacinas/"+id)):null;
  openForm(id?"Editar vacina":"Cadastrar vacina",
    field("nome","Nome da vacina","text",{required:true,maxlength:100,value:vacinaAtual?.nome})+
    select("especieAlvo","Espécie-alvo",[["CAO","Cachorro"],["GATO","Gato"],["OUTRA","Outro"]],vacinaAtual?.especieAlvo)+
    field("intervaloDias","Intervalo entre doses (dias, opcional)","number",{min:1,value:vacinaAtual?.intervaloDias})+
    '<div class="panel-anexo-imagem"><label for="vacina-foto-arquivo">Anexar imagem da vacina (opcional)</label>'+
    '<input type="file" id="vacina-foto-arquivo" name="foto" accept="image/png,image/jpeg,image/webp">'+
    '<small>PNG, JPEG ou WebP, até 2 MB. Uma nova imagem substitui a anterior.</small></div>',
    async d=>{
      const arquivo=d.foto;
      if(arquivo && arquivo.size>0){
        if(arquivo.size>2*1024*1024) throw Error("A imagem deve ter até 2 MB.");
        if(!["image/png","image/jpeg","image/webp"].includes(arquivo.type))
          throw Error("Escolha uma imagem PNG, JPEG ou WebP.");
      }
      const salvo=await api(f("vacinas"+(id?"/"+id:"")),{
        method:id?"PUT":"POST",body:JSON.stringify({
          nome:d.nome.trim(),especieAlvo:d.especieAlvo,
          intervaloDias:d.intervaloDias?Number(d.intervaloDias):null
        })
      });
      if(arquivo && arquivo.size>0){
        const fd=new FormData();fd.append("arquivo",arquivo,arquivo.name);
        const resposta=await fetch(f("vacinas/"+salvo.id+"/imagem"),{
          method:"PUT",headers:{Authorization:"Bearer "+sessao.token},body:fd
        });
        if(!resposta.ok){
          const erro=await resposta.json().catch(()=>({}));
          throw Error((erro.erro||"Falha ao anexar imagem")+". Os demais dados da vacina foram salvos.");
        }
      }
      return salvo;
    });
};

const __vacinasAntesDaFoto=views.vacinas;
views.vacinas=async function(){
  await __vacinasAntesDaFoto();
  const tabela=$("panel-content").querySelector(".panel-table");
  if(!tabela || !sessao?.token) return;
  const lista=await api(f("vacinas"));
  const coluna=document.createElement("th");coluna.scope="col";coluna.textContent="Imagem";
  tabela.querySelector("thead tr")?.prepend(coluna);
  const linhas=Array.from(tabela.querySelectorAll("tbody tr"));
  lista.forEach(async (v,i)=>{
    const linha=linhas[i];if(!linha)return;
    const celula=linha.insertCell(0);
    const estado=document.createElement("span");estado.className="vacina-foto-falta";estado.textContent="Sem imagem";
    celula.append(estado);
    try{
      const resposta=await fetch(f("vacinas/"+v.id+"/imagem"),{
        headers:{Authorization:"Bearer "+sessao.token}
      });
      if(!resposta.ok) return;
      const blob=await resposta.blob();const url=URL.createObjectURL(blob);
      const img=document.createElement("img");img.className="vacina-foto-mini";
      img.alt="Imagem anexada a "+v.nome;img.onload=()=>URL.revokeObjectURL(url);
      img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
      celula.replaceChildren(img);
    }catch{}
  });
};

const __aplicacoesAntesDoGato=views.aplicacoes;
views.aplicacoes=async function(){
  await __aplicacoesAntesDoGato();
  const raiz=$("panel-content");
  raiz.insertAdjacentHTML("afterbegin",
    '<div class="panel-gato-destaque">'+
    '<img src="/imagens-pets/nazare.webp" alt="Retrato da gata Nazaré">'+
    '<div class="panel-gato-texto"><h2>Acompanhamento de vacinação felina</h2>'+
    '<p>Consulte o histórico de um gato cadastrado ou registre uma nova dose com a vacina apropriada.</p>'+
    '<button id="atalho-gato-vacina" class="btn btn-outline btn-small" type="button" hidden>Vacinar gato cadastrado</button>'+
    '</div></div>');
  try{
    const pagina=await api(f("animais?especie=GATO&size=36"));
    const gato=(pagina.content||[]).find(a=>a.nome==="Nazaré") || (pagina.content||[])[0];
    const botao=$("atalho-gato-vacina");
    if(gato && botao){botao.hidden=false;botao.addEventListener("click",()=>formAplicacao(gato.id));}
  }catch{}
};

const __adocoesAntesDoGato=views.adocoes;
views.adocoes=async function(){
  await __adocoesAntesDoGato();
  $("panel-content").insertAdjacentHTML("afterbegin",
    '<div class="panel-gato-destaque">'+
    '<img src="/imagens-pets/batmiau.webp" alt="Retrato do gato Batmiau">'+
    '<div class="panel-gato-texto"><h2>Adoção responsável de gatos</h2>'+
    '<p>Consulte processos formalizados e acompanhe solicitações para os gatos cadastrados.</p>'+
    '<button class="btn btn-outline btn-small" type="button" data-go="solicitacoes">Ver solicitações de adoção</button>'+
    '</div></div>');
};
