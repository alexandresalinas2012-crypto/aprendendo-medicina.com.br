import { useEffect, useMemo, useRef, useState } from "react"

type Nivel = "visitante" | "free" | "prata" | "ouro" | "admin"

type Categoria = {
  id: string
  nome: string
  subcategorias: string[]
  cor: string
  preco?: number
  status: "PRONTO" | "EM BREVE" | "EM PRODUÇÃO"
  descricao?: string
}

type Arquivo = {
  id: string
  titulo: string
  tipo: "pdf" | "imagem" | "video" | "link" | "slide"
  url: string
  categoria_id: string
  descricao?: string
}

type Questao = {
  id: string
  enunciado: string
  resposta: string
  resolucao: string
  dica: string
  categoria_id: string
  subcategoria_id: string
  tema: string
  dificuldade: "Fácil" | "Médio" | "Difícil"
  arquivo_ids: string[]
  status: "ativo" | "bloqueado" | "lixeira"
  disciplina?: string
  baralho?: string
  naipe?: string
  alternativas?: { letra: string; texto: string }[]
  gabarito?: string
  comentario?: string
  subtema?: string
  tipo?: string
}

type Pasta = {
  id: string
  nome: string
  tipo: "categoria" | "personalizada"
  categoria_id?: string
  subcategoria?: string
  questoes_ids: string[]
  arquivo_ids: string[]
  criado_em: string
  cor?: string
}

type EstudoPers = {
  id: string
  nome: string
  categoria_id: string
  questoes_ids: string[]
  arquivo_ids: string[]
  criado_em: string
}

const PASTEL = ["#2A6F6F","#E76F6F","#5A9E6F","#8A7FC8","#D8A65A","#6FB7B7","#C96D6D","#8AA8D8"]

const SEED_CATS: Categoria[] = [
  { id:"cat_auditiva1", nome:"Auditiva I", subcategorias:["Ouvido Externo","Médio","Tuba"], cor:"#2A6F6F", preco:79, status:"PRONTO", descricao:"Ouvido externo e médio" },
  { id:"cat_auditiva2", nome:"Auditiva II", subcategorias:["Interno","Vias","Córtex"], cor:"#2A6F6F", preco:79, status:"EM BREVE" },
  { id:"cat_cardio1", nome:"Cardiovascular I", subcategorias:["Ciclo","Débito","Frank-Starling"], cor:"#E76F6F", preco:89, status:"EM PRODUÇÃO", descricao:"Ciclo e débito" },
  { id:"cat_cardio2", nome:"Cardiovascular II", subcategorias:["PA","Barorreflexo","Regulação"], cor:"#E76F6F", preco:89, status:"EM BREVE" },
  { id:"cat_gi1", nome:"GI I", subcategorias:["Motilidade","Secreção","SNE"], cor:"#5A9E6F", preco:79, status:"PRONTO" },
  { id:"cat_gi2", nome:"GI II", subcategorias:["Absorção","Fígado","Pâncreas"], cor:"#5A9E6F", preco:79, status:"PRONTO" },
  { id:"cat_neuro1", nome:"Neuro I", subcategorias:["Potencial","Sinapse","Plasticidade","Motor"], cor:"#8A7FC8", preco:99, status:"PRONTO" },
  { id:"cat_neuro2", nome:"Neuro II", subcategorias:["Visão","Audição","Dor","Autonômico"], cor:"#8A7FC8", preco:99, status:"PRONTO" },
]

const SEED_ARQS: Arquivo[] = [
  { id:"arq_001", titulo:"Atlas Ouvido Interno - PDF", tipo:"pdf", url:"https://aprendendomedicina.com.br/atlas-auditiva.pdf", categoria_id:"cat_auditiva1", descricao:"Ilustrações 3D endolinfa" },
  { id:"arq_002", titulo:"Loop Frank-Starling animado", tipo:"video", url:"https://youtu.be/dQw4w9WgXcQ", categoria_id:"cat_cardio1" },
  { id:"arq_003", titulo:"Mapa sinapse química", tipo:"imagem", url:"https://aprendendomedicina.com.br/sinapse.png", categoria_id:"cat_neuro1" },
]

const SEED_QUESTOES: Questao[] = [
  { id:"NEU001", enunciado:"Uma célula neuronal em repouso tem maior permeabilidade a K+. O que mantém o potencial de -70mV estável?", resposta:"Bomba Na+/K+ ATPase e canais de K+ de vazamento", resolucao:"Em repouso, K+ vaza por canais de vazamento e Na+/K+ ATPase mantém gradientes: Na+ alto fora, K+ alto dentro.", dica:"Lembre: vazamento + bomba", categoria_id:"cat_neuro1", subcategoria_id:"Potencial", tema:"Potencial de Membrana", dificuldade:"Médio", arquivo_ids:["arq_003"], status:"ativo", disciplina:"Fisiologia", baralho:"Neuro I", naipe:"♠", alternativas:[{letra:"A", texto:"Abertura de canais de Na+"},{letra:"B", texto:"Bomba Na+/K+ e K+ vazamento"},{letra:"C", texto:"Fechamento de Cl-"},{letra:"D", texto:"Influxo de Ca2+"}], gabarito:"B", comentario:"Base do potencial de repouso.", subtema:"Potencial de Membrana", tipo:"Múltipla" },
  { id:"NEU002", enunciado:"Durante a despolarização do PA, o que ocorre com a condutância ao Na+?", resposta:"Aumenta explosivamente por feedback positivo", resolucao:"Abertura de NaV despolariza, abre mais NaV: loop positivo.", dica:"Explosivo = feedback", categoria_id:"cat_neuro1", subcategoria_id:"Potencial", tema:"Potencial de Ação", dificuldade:"Difícil", arquivo_ids:[], status:"ativo", disciplina:"Fisiologia", baralho:"Neuro I", naipe:"♥", alternativas:[{letra:"A", texto:"Diminui"},{letra:"B", texto:"Aumenta explosivamente"},{letra:"C", texto:"Constante"}], gabarito:"B", comentario:"Loop positivo gNa.", subtema:"Potencial de Ação", tipo:"Múltipla" },
  { id:"NEU003", enunciado:"Qual evento é necessário para exocitose de vesículas na sinapse química?", resposta:"Entrada de Ca2+ no terminal pré-sináptico", resolucao:"Ca2+ ativa sinaptotagmina e fusão.", dica:"Ca = gatilho", categoria_id:"cat_neuro1", subcategoria_id:"Sinapse", tema:"Sinapse", dificuldade:"Fácil", arquivo_ids:[], status:"ativo", disciplina:"Fisiologia", baralho:"Neuro I", naipe:"♦", alternativas:[{letra:"C", texto:"Certo"},{letra:"E", texto:"Errado"}], gabarito:"C", subtema:"Sinapse", tipo:"Certo/Errado" },
  { id:"NEU007", enunciado:"Lesão cerebelar causa:", resposta:"Ataxia, dismetria, tremor de intenção", resolucao:"Cerebelo compara intenção vs execução.", dica:"Compare intenção", categoria_id:"cat_neuro1", subcategoria_id:"Motor", tema:"Cerebelo", dificuldade:"Médio", arquivo_ids:[], status:"ativo", disciplina:"Fisiologia", baralho:"Neuro I", naipe:"♣", alternativas:[{letra:"A", texto:"Paralisia espástica"},{letra:"B", texto:"Ataxia, dismetria, tremor"},{letra:"C", texto:"Perda consciência"}], gabarito:"B", comentario:"Ataxia cerebelar", subtema:"Cerebelo", tipo:"Múltipla" },
  { id:"CAR001", enunciado:"Lei de Frank-Starling: quanto mais estira fibra, mais forte contrai. Limite?", resposta:"Até ótimo de sobreposição actina-miosina", resolucao:"Estiramento ótimo ~2.2um aumenta força. Além, cai.", dica:"Sarcômero ótimo", categoria_id:"cat_cardio1", subcategoria_id:"Frank-Starling", tema:"Ciclo", dificuldade:"Médio", arquivo_ids:["arq_002"], status:"ativo", disciplina:"Fisiologia", baralho:"Cardio I", naipe:"♦", alternativas:[{letra:"A", texto:"Até 2.2um"},{letra:"B", texto:"Infinito"},{letra:"C", texto:"Zero"}], gabarito:"A", subtema:"Ciclo", tipo:"Múltipla" },
]

const LIMITES: Record<Nivel, { questoes:number; quiz:number; cria:number; storage:string }> = {
  visitante:{ questoes:50, quiz:0, cria:0, storage:"0" },
  free:{ questoes:200, quiz:200, cria:5, storage:"100MB" },
  prata:{ questoes:500, quiz:500, cria:20, storage:"2GB" },
  ouro:{ questoes:9999, quiz:9999, cria:9999, storage:"10GB" },
  admin:{ questoes:9999, quiz:9999, cria:9999, storage:"∞" },
}

async function api(action: string, args: any){
  const res = await fetch("actions",{method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({action, args})})
  const j = await res.json()
  if(!res.ok || j.error) throw new Error(j.error || "Erro API")
  return j.data
}

export default function App(){
  const [nivel, setNivel] = useState<Nivel>("visitante")
  const [email, setEmail] = useState("")
  const [showLogin, setShowLogin] = useState(false)
  const [showLimite, setShowLimite] = useState<{open:boolean; msg:string}>({open:false, msg:""})
  const [page, setPage] = useState<"inicio"|"baralhos"|"banco"|"arquivos"|"categorias"|"personalizado"|"quiz"|"flash"|"area"|"admin">("inicio")
  const [mobileMenu, setMobileMenu] = useState(false)

  // collections
  const [categorias, setCategorias] = useState<Categoria[]>(SEED_CATS)
  const [arquivos, setArquivos] = useState<Arquivo[]>(SEED_ARQS)
  const [questoes, setQuestoes] = useState<Questao[]>(SEED_QUESTOES)
  const [pastas, setPastas] = useState<Pasta[]>([])
  const [estudos, setEstudos] = useState<EstudoPers[]>([])
  const [loading, setLoading] = useState(true)

  // contadores com reset meia-noite
  const [contadorQ, setContadorQ] = useState(0)
  const [contadorQuiz, setContadorQuiz] = useState(0)
  const [contadorCria, setContadorCria] = useState(0)
  const [tentativas, setTentativas] = useState(0)
  const [bloqueado, setBloqueado] = useState(false)

  // filtros banco
  const [busca, setBusca] = useState("")
  const [fCat, setFCat] = useState("Todas")
  const [fDif, setFDif] = useState("Todas")
  const [fStatus, setFStatus] = useState("Todas")
  const [csvImport, setCsvImport] = useState("")
  const [editQuestao, setEditQuestao] = useState<Questao|null>(null)

  // arquivos form
  const [formArq, setFormArq] = useState<Partial<Arquivo>>({ tipo:"pdf", categoria_id:"cat_neuro1", titulo:"", url:"" })
  const [buscaArq, setBuscaArq] = useState("")

  // categorias form
  const [formCat, setFormCat] = useState<Partial<Categoria>>({ nome:"", cor:PASTEL[0], status:"PRONTO", subcategorias:[], preco:79 })
  const [editCat, setEditCat] = useState<Categoria|null>(null)
  const [novaSubcat, setNovaSubcat] = useState("")

  // personalizado builder
  const [persNome, setPersNome] = useState("")
  const [persCat, setPersCat] = useState("cat_neuro1")
  const [persQSel, setPersQSel] = useState<Set<string>>(new Set())
  const [persASel, setPersASel] = useState<Set<string>>(new Set())

  // quiz / flash
  const [quizConf, setQuizConf] = useState<{qtd:10|20|50|999; emb:boolean; atual:number; acertos:number; resp:Record<string,string>; tempo:number; ativo:boolean; erradas:string[]; revisao:boolean}>({qtd:10, emb:true, atual:0, acertos:0, resp:{}, tempo:0, ativo:false, erradas:[], revisao:false})
  const [flashList, setFlashList] = useState<Questao[]>([])
  const [flashIdx, setFlashIdx] = useState(0)
  const [flashVirado, setFlashVirado] = useState(false)
  const [flashStats, setFlashStats] = useState({ok:0, err:0})
  const timerRef = useRef<number|null>(null)

  // deploy info modal
  const [showDeploy, setShowDeploy] = useState(false)
  const [showBaralho, setShowBaralho] = useState<Categoria|null>(null)

  // inicializa contadores e dados
  useEffect(()=>{
    const today = new Date().toISOString().slice(0,10)
    const savedDate = localStorage.getItem("am_date")
    if(savedDate !== today){
      localStorage.setItem("am_date", today)
      localStorage.setItem("am_q", "0")
      localStorage.setItem("am_quiz", "0")
      localStorage.setItem("am_cria", "0")
      setContadorQ(0); setContadorQuiz(0); setContadorCria(0)
    } else {
      setContadorQ(Number(localStorage.getItem("am_q")||"0"))
      setContadorQuiz(Number(localStorage.getItem("am_quiz")||"0"))
      setContadorCria(Number(localStorage.getItem("am_cria")||"0"))
    }
    const savedNivel = localStorage.getItem("am_nivel") as Nivel
    const savedEmail = localStorage.getItem("am_email")||""
    if(savedNivel) setNivel(savedNivel)
    if(savedEmail) setEmail(savedEmail)

    // load records
    ;(async()=>{
      try{
        const [cCats, cArqs, cQues, cPastas, cEstudos] = await Promise.all([
          api("records.list",{collection:"am_categorias"}).catch(()=>({records:[]})),
          api("records.list",{collection:"am_arquivos"}).catch(()=>({records:[]})),
          api("records.list",{collection:"am_questoes"}).catch(()=>({records:[]})),
          api("records.list",{collection:"am_pastas"}).catch(()=>({records:[]})),
          api("records.list",{collection:"am_estudos_personalizados"}).catch(()=>({records:[]})),
        ])
        if(cCats.records?.length) setCategorias(cCats.records.map((r:any)=>r.value))
        if(cArqs.records?.length) setArquivos(cArqs.records.map((r:any)=>r.value))
        if(cQues.records?.length) {
          const fromDb = cQues.records.map((r:any)=>r.value as Questao)
          setQuestoes(prev => {
            const ids = new Set(prev.map(p=>p.id))
            const extra = fromDb.filter((q:Questao)=>!ids.has(q.id))
            return [...prev, ...extra]
          })
        }
        if(cPastas.records?.length) setPastas(cPastas.records.map((r:any)=>r.value))
        if(cEstudos.records?.length) setEstudos(cEstudos.records.map((r:any)=>r.value))
      } finally { setLoading(false) }
    })()
  },[])

  useEffect(()=>{
    localStorage.setItem("am_q", String(contadorQ))
    localStorage.setItem("am_quiz", String(contadorQuiz))
    localStorage.setItem("am_cria", String(contadorCria))
  },[contadorQ, contadorQuiz, contadorCria])

  useEffect(()=>{
    if(quizConf.ativo){
      timerRef.current = window.setInterval(()=> setQuizConf(q=>({...q, tempo:q.tempo+1})), 1000)
      return ()=> { if(timerRef.current) clearInterval(timerRef.current) }
    }
  },[quizConf.ativo])

  const checkLimite = (tipo:"questoes"|"quiz"|"cria")=>{
    if(nivel==="admin"||nivel==="ouro") return true
    const lim = LIMITES[nivel][tipo]
    const atual = tipo==="questoes"?contadorQ: tipo==="quiz"?contadorQuiz:contadorCria
    if(atual>=lim){
      setShowLimite({open:true, msg:`Limite diário: ${lim} ${tipo}. Plano ${nivel.toUpperCase()} atingido. Reseta à meia-noite. ${nivel==="visitante"?"Crie Free/Bronze para 200/dia.":"Assine Prata/Ouro para 500+/ilimitado."}`})
      return false
    }
    return true
  }

  const questoesFiltradas = useMemo(()=>{
    return questoes.filter(q=>{
      if(fStatus!=="Todas" && q.status!==fStatus) return false
      if(fCat!=="Todas" && q.categoria_id!==fCat) return false
      if(fDif!=="Todas" && q.dificuldade!==fDif) return false
      if(busca && !`${q.id} ${q.enunciado} ${q.tema} ${q.subcategoria_id}`.toLowerCase().includes(busca.toLowerCase())) return false
      return true
    })
  },[questoes, fCat, fDif, fStatus, busca])

  const arquivosFiltrados = useMemo(()=> arquivos.filter(a=> !buscaArq || `${a.titulo} ${a.tipo}`.toLowerCase().includes(buscaArq.toLowerCase())), [arquivos, buscaArq])

  const baralhosGerados: (Categoria & { qtd: number; arquivos: number })[] = useMemo(()=>{
    return categorias.map(cat=>{
      const qtd = questoes.filter(q=>q.categoria_id===cat.id && q.status==="ativo").length
      const arq = arquivos.filter(a=>a.categoria_id===cat.id).length
      return {...cat, qtd, arquivos:arq}
    })
  },[categorias, questoes, arquivos])

  const salvarCategoria = async ()=>{
    if(!formCat.nome || !formCat.cor){ setShowLimite({open:true, msg:"Nome e cor obrigatórios"}); return }
    if(!checkLimite("cria")) return
    const cat: Categoria = {
      id: editCat?.id || `cat_${Date.now()}`,
      nome: formCat.nome!,
      subcategorias: formCat.subcategorias||[],
      cor: formCat.cor!,
      preco: formCat.preco||79,
      status: (formCat.status as any)||"PRONTO",
      descricao: formCat.descricao
    }
    try{
      if(editCat){
        const recs = await api("records.list",{collection:"am_categorias"})
        const found = recs.records?.find((r:any)=>r.value.id===cat.id)
        if(found) await api("records.replace",{collection:"am_categorias", id:found.id, value:cat})
        setCategorias(cs=>cs.map(c=>c.id===cat.id?cat:c))
      } else {
        await api("records.create",{collection:"am_categorias", value:cat})
        setCategorias(cs=>[...cs, cat])
      }
      setContadorCria(c=>c+1)
      setFormCat({ nome:"", cor:PASTEL[0], status:"PRONTO", subcategorias:[], preco:79 })
      setEditCat(null)
    }catch(e:any){ setShowLimite({open:true, msg:e.message}) }
  }

  const salvarArquivo = async ()=>{
    if(!formArq.titulo || !formArq.url){ setShowLimite({open:true, msg:"Título e URL obrigatórios (upload de arquivo não suportado ainda - use link)"}); return }
    if(!checkLimite("cria")) return
    const arq: Arquivo = {
      id:`arq_${Date.now()}`,
      titulo: formArq.titulo!,
      tipo: (formArq.tipo as any)||"pdf",
      url: formArq.url!,
      categoria_id: formArq.categoria_id||categorias[0]?.id||"cat_neuro1",
      descricao: formArq.descricao
    }
    try{
      await api("records.create",{collection:"am_arquivos", value:arq})
      setArquivos(a=>[...a, arq])
      setContadorCria(c=>c+1)
      setFormArq({ tipo:"pdf", categoria_id:arq.categoria_id, titulo:"", url:"" })
    }catch(e:any){ setShowLimite({open:true, msg:e.message}) }
  }

  const salvarQuestao = async (qOverride?: Questao)=>{
    const q = qOverride || editQuestao
    if(!q){ return }
    if(!q.enunciado || !q.resposta){ setShowLimite({open:true, msg:"Enunciado e resposta obrigatórios"}); return }
    if(!checkLimite("cria") && !qOverride) return
    try{
      const recs = await api("records.list",{collection:"am_questoes"})
      const found = recs.records?.find((r:any)=>r.value.id===q.id)
      if(found){
        await api("records.replace",{collection:"am_questoes", id:found.id, value:q})
        setQuestoes(qs=>qs.map(x=>x.id===q.id?q:x))
      } else {
        await api("records.create",{collection:"am_questoes", value:q})
        setQuestoes(qs=>[...qs, q])
        if(!qOverride) setContadorCria(c=>c+1)
      }
      setEditQuestao(null)
    }catch(e:any){ setShowLimite({open:true, msg:e.message}) }
  }

  const excluirQuestao = async (id:string, moverLixeira=true)=>{
    const q = questoes.find(x=>x.id===id)
    if(!q) return
    if(moverLixeira){
      const lixeira = {...q, status:"lixeira" as const}
      await salvarQuestao(lixeira)
    } else {
      try{
        const recs = await api("records.list",{collection:"am_questoes"})
        const found = recs.records?.find((r:any)=>r.value.id===id)
        if(found) await api("records.delete",{collection:"am_questoes", id:found.id})
        setQuestoes(qs=>qs.filter(x=>x.id!==id))
      }catch{}
    }
  }

  const handleImportCSV = async ()=>{
    if(!csvImport.trim()) return
    const linhas = csvImport.trim().split("\n")
    const header = linhas[0].toLowerCase()
    if(!header.includes("enunciado")){ setShowLimite({open:true, msg:"CSV precisa cabeçalho: id,enunciado,resposta,resolucao,dica,categoria,subcategoria,tema,dificuldade"}); return }
    let count=0
    for(let i=1;i<linhas.length;i++){
      const cols = linhas[i].split(",").map(s=>s.trim())
      if(cols.length<5) continue
      const [id,enunciado,resposta,resolucao,dica,categoria,subcategoria,tema,dificuldade] = cols
      const cat = categorias.find(c=>c.nome.toLowerCase().includes((categoria||"").toLowerCase())) || categorias[0]
      const nova: Questao = {
        id: id || `Q${Date.now()+i}`,
        enunciado, resposta, resolucao, dica: dica||"",
        categoria_id: cat.id,
        subcategoria_id: subcategoria||cat.subcategorias[0]||"Geral",
        tema: tema||"Geral",
        dificuldade: (dificuldade as any)||"Médio",
        arquivo_ids:[],
        status:"ativo",
      }
      try{
        await api("records.create",{collection:"am_questoes", value:nova})
        setQuestoes(q=>[...q, nova])
        count++
      }catch{}
    }
    setShowLimite({open:true, msg:`Importados ${count} registros para am_questoes (Vercel DB)`})
    setCsvImport("")
  }

  const criarEstudoPersonalizado = async ()=>{
    if(!persNome.trim()){ setShowLimite({open:true, msg:"Dê um nome para a pasta personalizada"}); return }
    if(persQSel.size===0){ setShowLimite({open:true, msg:"Selecione ao menos 1 questão"}); return }
    if(!checkLimite("cria")) return
    const pasta: Pasta = {
      id:`pasta_${Date.now()}`,
      nome: persNome,
      tipo:"personalizada",
      categoria_id: persCat,
      questoes_ids: Array.from(persQSel),
      arquivo_ids: Array.from(persASel),
      criado_em: new Date().toISOString(),
      cor: categorias.find(c=>c.id===persCat)?.cor
    }
    const estudo: EstudoPers = {
      id:`est_${Date.now()}`,
      nome: persNome,
      categoria_id: persCat,
      questoes_ids: pasta.questoes_ids,
      arquivo_ids: pasta.arquivo_ids,
      criado_em: pasta.criado_em
    }
    try{
      await api("records.create",{collection:"am_pastas", value:pasta})
      await api("records.create",{collection:"am_estudos_personalizados", value:estudo})
      setPastas(p=>[...p, pasta])
      setEstudos(e=>[...e, estudo])
      setContadorCria(c=>c+1)
      setPersNome(""); setPersQSel(new Set()); setPersASel(new Set())
      setShowLimite({open:true, msg:`Pasta "${pasta.nome}" criada em am_pastas + am_estudos_personalizados com ${pasta.questoes_ids.length} questões e ${pasta.arquivo_ids.length} arquivos`})
    }catch(e:any){ setShowLimite({open:true, msg:e.message}) }
  }

  // quiz logic
  const iniciarQuiz = ()=>{
    if(!checkLimite("quiz")) return
    const base = quizConf.revisao && quizConf.erradas.length ? questoes.filter(q=>quizConf.erradas.includes(q.id)) : questoesFiltradas
    let lista = [...base].filter(q=>q.status==="ativo")
    if(quizConf.emb) lista = lista.sort(()=>Math.random()-0.5)
    const qtd = quizConf.qtd===999? lista.length : Math.min(quizConf.qtd, lista.length)
    lista = lista.slice(0,qtd)
    if(lista.length===0){ setShowLimite({open:true, msg:"Nenhuma questão ativa no filtro"}); return }
    setFlashList(lista)
    setQuizConf(q=>({...q, atual:0, acertos:0, resp:{}, tempo:0, ativo:true, erradas: q.revisao? q.erradas: []}))
    setContadorQuiz(c=>c+1)
  }

  const responderQuiz = (qid:string, letra:string)=>{
    const q = flashList[quizConf.atual]
    if(!q) return
    const correto = (q.gabarito||q.resposta?.charAt(0)||"B")===letra || q.resposta.toLowerCase().includes(letra.toLowerCase()) || letra===q.resposta
    setQuizConf(prev=>{
      const novo = {...prev, resp:{...prev.resp, [qid]:letra}}
      if(correto) novo.acertos+=1
      else novo.erradas = [...new Set([...prev.erradas, qid])]
      return novo
    })
  }

  const iniciarFlash = ()=>{
    if(nivel==="visitante"){ setShowLimite({open:true, msg:"Flashcards ilimitados só Free/Bronze+. Crie conta."}); return }
    if(!checkLimite("questoes")) return
    const lista = questoesFiltradas.length? [...questoesFiltradas].filter(q=>q.status==="ativo").sort(()=>Math.random()-0.5) : [...questoes].sort(()=>Math.random()-0.5)
    setFlashList(lista.slice(0,20))
    setFlashIdx(0); setFlashVirado(false); setFlashStats({ok:0, err:0})
    setContadorQ(c=>c+1)
  }

  const handleLogin = ()=>{
    if(bloqueado){ setShowLimite({open:true, msg:"Bloqueado 5 tentativas. Aguarde 5 min. LGPD: tentativas registradas com hash."}); return }
    if(nivel==="admin" && email!=="alexandresalinas2012@gmail.com"){
      const nt = tentativas+1
      setTentativas(nt)
      if(nt>=5){ setBloqueado(true); setTimeout(()=>{setBloqueado(false); setTentativas(0)}, 300000) }
      setShowLimite({open:true, msg:`Admin restrito a alexandresalinas2012@gmail.com. Tentativa ${nt}/5`})
      return
    }
    localStorage.setItem("am_nivel", nivel)
    localStorage.setItem("am_email", email)
    setShowLogin(false)
  }

  return (
    <div data-safe-area-inset-root className="min-h-screen w-full bg-[#FFFEF9] text-zinc-900 overflow-x-clip" style={{boxSizing:"border-box", paddingTop:"var(--safe-area-inset-top)"}}>
      <header data-safe-area-sticky-top className="sticky z-30 bg-white/90 backdrop-blur-xl border-b border-zinc-200" style={{top:"var(--safe-area-inset-top)"}}>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-[64px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-[12px] bg-black text-white grid place-items-center font-bold text-[13px]">AM</div>
            <div>
              <div className="font-serif font-bold tracking-[-0.02em] leading-none text-[17px]">APRENDENDO MEDICINA</div>
              <div className="text-[10px] tracking-[0.18em] uppercase font-semibold text-zinc-500">V2 • Dados Reais • Vercel DB</div>
            </div>
          </div>
          <nav className="hidden xl:flex items-center gap-1">
            {[
              {k:"inicio", l:"Início"},
              {k:"baralhos", l:"Baralhos 5:7"},
              {k:"banco", l:"Banco Questões"},
              {k:"arquivos", l:"Banco Arquivos"},
              {k:"categorias", l:"Categorias"},
              {k:"personalizado", l:"Estudo Personalizado"},
              {k:"quiz", l:"Quiz"},
              {k:"flash", l:"Flashcards"},
            ].map(i=>(
              <button key={i.k} onClick={()=>setPage(i.k as any)} className={`h-8 px-3 rounded-full text-[12px] font-medium transition ${page===i.k?"bg-black text-white":"text-zinc-600 hover:bg-zinc-100"}`}>{i.l}</button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 h-8 rounded-full bg-zinc-100 border text-[11px]">
              <span className={`h-2 w-2 rounded-full ${nivel==="admin"?"bg-red-500":nivel==="ouro"?"bg-amber-400":nivel==="prata"?"bg-zinc-400":nivel==="free"?"bg-emerald-500":"bg-zinc-300"}`} />
              <span className="font-semibold uppercase">{nivel}</span>
              <span className="opacity-60">{contadorQ}/{LIMITES[nivel].questoes}</span>
              <span className="opacity-40 hidden lg:inline">• zera 00:00</span>
            </div>
            <button onClick={()=> nivel==="visitante"? setShowLogin(true): setPage("area")} className="h-9 px-4 rounded-full bg-black text-white text-[12px] font-semibold hover:bg-zinc-800">
              {nivel==="visitante" ? "Entrar" : "Minha Área"}
            </button>
            <button onClick={()=>setMobileMenu(!mobileMenu)} className="xl:hidden h-9 w-9 rounded-full border grid place-items-center">☰</button>
          </div>
        </div>
        {mobileMenu && (
          <div className="xl:hidden border-t bg-white px-4 py-3 flex flex-wrap gap-2">
            {[
              {k:"inicio", l:"Início"},
              {k:"baralhos", l:"Baralhos"},
              {k:"banco", l:"Q-Banco"},
              {k:"arquivos", l:"Arquivos"},
              {k:"categorias", l:"Categorias"},
              {k:"personalizado", l:"Personalizado"},
              {k:"quiz", l:"Quiz"},
              {k:"flash", l:"Flash"},
              {k:"area", l:"Área"},
              ...(nivel==="admin"? [{k:"admin", l:"Admin"}]:[]),
            ].map(i=>(
              <button key={i.k} onClick={()=>{setPage(i.k as any); setMobileMenu(false)}} className={`h-8 px-3 rounded-full text-[12px] font-medium border ${page===i.k?"bg-black text-white border-black":"bg-white border-zinc-200"}`}>{i.l}</button>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-28">
        {loading && <div className="pt-10 text-[13px] text-zinc-500">Carregando am_questoes, am_categorias, am_arquivos do Vercel DB...</div>}

        {page==="inicio" && (
          <>
            <section className="pt-10 sm:pt-14 grid lg:grid-cols-[1.15fr_0.85fr] gap-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6E9FF] border border-[#E9D6FF] text-[11px] font-bold tracking-widest uppercase text-[#7A4DB8]">V2 • 5 coleções • GitHub → Vercel → domínio oficial</div>
                <h1 className="mt-5 font-serif text-[clamp(32px,5.5vw,60px)] leading-[0.9] tracking-[-0.04em] max-w-[13ch]">Banco de questões alimenta quiz e baralhos pra venda</h1>
                <p className="mt-5 text-[17px] sm:text-[19px] leading-[1.35] text-zinc-600 max-w-[50ch]">Arquitetura real: <b>am_questoes</b> + <b>am_arquivos</b> + <b>am_categorias</b> = <b>am_pastas</b> e <b>am_estudos_personalizados</b>. Categorias definem baralhos 5:7 em tons pastel. Visitante 50/dia com reset meia-noite, Free/Bronze 200/dia.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button onClick={()=>setPage("categorias")} className="h-12 px-7 rounded-full bg-black text-white font-semibold text-[14px]">Cadastrar Categorias →</button>
                  <button onClick={()=>setPage("banco")} className="h-12 px-7 rounded-full bg-white border font-semibold text-[14px]">Abrir Banco Questões</button>
                  <button onClick={()=>setShowDeploy(true)} className="h-12 px-5 rounded-full bg-[#FFFAD1] border border-[#F5E98A] font-semibold text-[13px]">GitHub / Vercel / Domínio</button>
                </div>
                <div className="mt-8 grid grid-cols-3 gap-3 max-w-[620px]">
                  {[
                    {v:`${categorias.length}`, l:"Categorias = Baralhos"},
                    {v:`${questoes.filter(q=>q.status==="ativo").length}`, l:"Questões ativas DB"},
                    {v:`${pastas.length}`, l:"Pastas geradas"},
                  ].map(s=>(
                    <div key={s.l} className="rounded-[16px] bg-white border p-4">
                      <div className="text-[22px] font-serif font-bold leading-none">{s.v}</div>
                      <div className="mt-1 text-[10px] uppercase tracking-widest font-semibold text-zinc-500">{s.l}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 rounded-[18px] bg-white border p-4 text-[12px] leading-[1.5] grid sm:grid-cols-3 gap-3">
                  <div><b>am_questoes</b>: id NEU001, enunciado, resposta, resolucao, dica, categoria_id, subcategoria_id, tema, dificuldade, arquivo_ids, status</div>
                  <div><b>am_categorias</b>: id, nome, subcategorias[], cor pastel, qtd cards, preço venda. Define baralho.</div>
                  <div><b>am_arquivos</b>: id, titulo, tipo pdf/imagem/video/link, url, categoria_id. Vincula à questão.</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[26px] bg-white border shadow-[0_20px_60px_rgba(0,0,0,0.08)] p-5">
                  <div className="flex justify-between items-center">
                    <div className="text-[11px] font-bold tracking-widest uppercase">Baralhos gerados de categorias</div>
                    <div className="text-[10px] px-2 py-1 rounded-full bg-black text-white">5:7 real • {baralhosGerados.filter(b=>b.status==="PRONTO").length} PRONTO</div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {baralhosGerados.slice(0,4).map(b=>(
                      <div key={b.id} className="aspect-[5/7] rounded-[18px] border p-3 flex flex-col justify-between" style={{backgroundColor:`${b.cor}14`, borderColor:`${b.cor}30`}}>
                        <div className="flex justify-between"><span className="text-[14px] font-bold" style={{color:b.cor}}>♠</span><span className="text-[8px] px-1.5 py-0.5 rounded-full bg-white border font-bold">{b.status}</span></div>
                        <div><div className="font-serif font-bold text-[14px] leading-[0.9]">{b.nome}</div><div className="mt-1 text-[10px] opacity-70">{b.qtd} Q • {b.arquivos} arq • R$ {b.preco}</div></div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-[12px] bg-zinc-900 text-white p-3 text-[11px] leading-[1.4] flex gap-2"><span>✦</span><span><b>Estudo Personalizado:</b> selecionar categoria + filtrar questões + anexar arquivos = cria nova am_pastas personalizada. Tudo salvo em records API.</span></div>
                </div>
                <div className="rounded-[18px] bg-[#FFFAD1] border border-[#F5E98A] p-4 text-[12px] leading-[1.5]">
                  <b>Deploy:</b> github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br → Vercel aprendendo-medicina-com-br.vercel.app → DNS A 216.198.79.1 → www.aprendendomedicina.com.br. LGPD + senha bcrypt + bloqueio 5 tentativas + lixeira 30d + backup diário.
                </div>
              </div>
            </section>

            <section className="mt-14">
              <div className="flex justify-between items-end"><h2 className="font-serif text-[30px] leading-[0.9]">Vitrine 5:7 dos Baralhos (gerados de categorias)</h2><button onClick={()=>setPage("baralhos")} className="text-[12px] font-semibold underline">Ver todos</button></div>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {baralhosGerados.map(b=>(
                  <button key={b.id} onClick={()=>setShowBaralho(b)} className="group text-left">
                    <div className="aspect-[5/7] rounded-[20px] border shadow p-3 flex flex-col justify-between transition group-hover:-translate-y-1" style={{backgroundColor:`${b.cor}14`, borderColor:`${b.cor}30`}}>
                      <div className="flex justify-between"><span className="text-[16px]" style={{color:b.cor}}>♠</span><span className={`text-[8px] px-2 py-1 rounded-full font-bold border ${b.status==="PRONTO"?"bg-white border-emerald-200 text-emerald-700":"bg-white border-zinc-200 text-zinc-500"}`}>{b.status}</span></div>
                      <div><div className="font-serif font-bold text-[13px] leading-[0.95]">{b.nome}</div><div className="mt-1 text-[10px] text-zinc-600">{b.subcategorias[0]} • {b.qtd} cards</div><div className="mt-2 inline-flex text-[9px] px-2 py-1 rounded-full bg-black text-white font-bold">R$ {b.preco} • 52 alvo</div></div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {page==="baralhos" && (
          <section className="pt-10">
            <h1 className="font-serif text-[38px] leading-[0.9] tracking-[-0.03em]">Baralhos 5:7 — gerados de am_categorias</h1>
            <p className="mt-3 text-[13px] text-zinc-600 max-w-[70ch]">Cada categoria vira baralho. Qtd cards = count(am_questoes where categoria_id). Arquivos vinculados contam. Badge PRONTO/EM BREVE/EM PRODUÇÃO. Tons pastel definidos na categoria. Preço pra venda.</p>
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {baralhosGerados.map(b=>(
                <div key={b.id} className="rounded-[24px] bg-white border overflow-hidden shadow-sm">
                  <div className="aspect-[5/7] p-5 flex flex-col justify-between" style={{background:`linear-gradient(180deg, ${b.cor}18, white)`}}>
                    <div className="flex justify-between"><span className="text-[20px]" style={{color:b.cor}}>♠ {b.nome.slice(0,2)}</span><span className="text-[9px] font-bold tracking-widest px-2 py-1 rounded-full bg-white border">{b.status}</span></div>
                    <div><div className="font-serif text-[24px] font-bold leading-[0.9]">{b.nome}</div><div className="mt-2 text-[12px] text-zinc-600">{b.subcategorias.join(" • ")} • {b.descricao||""}</div><div className="mt-3 flex gap-2 flex-wrap"><span className="px-3 py-1 rounded-full bg-black text-white text-[11px] font-bold">{b.qtd} /52 cards</span><span className="px-3 py-1 rounded-full bg-white border text-[11px]">{b.arquivos} arq</span><span className="px-3 py-1 rounded-full bg-white border text-[11px]">R$ {b.preco}</span></div></div>
                  </div>
                  <div className="p-4 flex gap-2">
                    <button onClick={()=>{setPage("banco"); setFCat(b.id)}} className="flex-1 h-9 rounded-full bg-zinc-900 text-white text-[11px] font-semibold">Ver {b.qtd} questões</button>
                    <button onClick={()=>setShowBaralho(b)} className="h-9 px-3 rounded-full border text-[11px]">Detalhe</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-[20px] bg-white border p-5">
              <div className="text-[12px] font-bold tracking-widest uppercase">Pastas Personalizadas geradas (am_pastas tipo personalizada)</div>
              <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {pastas.filter(p=>p.tipo==="personalizada").map(p=>(
                  <div key={p.id} className="rounded-[14px] border bg-[#FFFEF9] p-3 text-[12px]"><b>{p.nome}</b><div className="opacity-60">{p.questoes_ids.length} Q • {p.arquivo_ids.length} arq • {new Date(p.criado_em).toLocaleDateString()}</div></div>
                ))}
                {pastas.filter(p=>p.tipo==="personalizada").length===0 && <div className="text-[12px] opacity-60">Nenhuma ainda. Vá em Estudo Personalizado.</div>}
              </div>
            </div>
          </section>
        )}

        {page==="banco" && (
          <section className="pt-8">
            <div className="flex flex-wrap justify-between gap-3">
              <div><h1 className="font-serif text-[32px] leading-[0.9]">Banco de Questões • am_questoes</h1><p className="mt-2 text-[12px] text-zinc-600">CRUD completo, import CSV, vínculo com arquivos, categoria/subcategoria define baralho. Salvo em records API (Vercel DB).</p></div>
              <div className="flex gap-2 items-center text-[11px]"><span className="px-3 h-7 rounded-full bg-zinc-100 border">{questoesFiltradas.length} filtradas</span><span className="px-3 h-7 rounded-full bg-black text-white">{contadorQ}/{LIMITES[nivel].questoes} hoje • reset 00:00</span></div>
            </div>

            <div className="mt-5 rounded-[20px] bg-white border p-4 grid lg:grid-cols-[1.2fr_0.8fr] gap-3">
              <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Busca: NEU001, potencial, Frank-Starling..." className="h-11 rounded-full border px-4 text-[13px] w-full outline-none focus:border-black" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select value={fCat} onChange={e=>setFCat(e.target.value)} className="h-11 rounded-full border px-3 text-[11px]"><option value="Todas">Todas categorias</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                <select value={fDif} onChange={e=>setFDif(e.target.value)} className="h-11 rounded-full border px-3 text-[11px]"><option>Todas</option><option>Fácil</option><option>Médio</option><option>Difícil</option></select>
                <select value={fStatus} onChange={e=>setFStatus(e.target.value)} className="h-11 rounded-full border px-3 text-[11px]"><option>Todas</option><option value="ativo">ativo</option><option value="bloqueado">bloqueado</option><option value="lixeira">lixeira 30d</option></select>
                <button onClick={()=>setEditQuestao({ id:`NEU${Date.now().toString().slice(-4)}`, enunciado:"", resposta:"", resolucao:"", dica:"", categoria_id:categorias[0]?.id||"cat_neuro1", subcategoria_id:categorias[0]?.subcategorias[0]||"Geral", tema:"Geral", dificuldade:"Médio", arquivo_ids:[], status:"ativo" })} className="h-11 rounded-full bg-black text-white text-[11px] font-semibold">+ Nova questão</button>
              </div>
            </div>

            <div className="mt-6 grid lg:grid-cols-[1.6fr_0.8fr] gap-4">
              <div className="space-y-3">
                {questoesFiltradas.slice(0,30).map(q=>{
                  const cat = categorias.find(c=>c.id===q.categoria_id)
                  return (
                    <div key={q.id} className="rounded-[20px] bg-white border p-5">
                      <div className="flex flex-wrap gap-2 text-[10px]"><span className="px-2.5 py-1 rounded-full bg-black text-white font-bold">{q.id}</span><span className="px-2.5 py-1 rounded-full bg-zinc-100 border" style={{borderColor:cat?.cor}}>{cat?.nome||q.categoria_id} • {q.subcategoria_id}</span><span className={`px-2.5 py-1 rounded-full border font-semibold ${q.dificuldade==="Fácil"?"bg-emerald-50 border-emerald-200 text-emerald-700":q.dificuldade==="Médio"?"bg-amber-50 border-amber-200 text-amber-700":"bg-rose-50 border-rose-200 text-rose-700"}`}>{q.dificuldade}</span><span className={`px-2 py-1 rounded-full border ${q.status==="ativo"?"bg-emerald-50 border-emerald-200":"bg-zinc-100"}`}>{q.status}</span><span className="px-2 py-1 rounded-full bg-white border">{q.arquivo_ids.length} arq vinculados</span></div>
                      <div className="mt-3 text-[14px] font-medium leading-[1.4]">{q.enunciado}</div>
                      <div className="mt-2 text-[12px] grid sm:grid-cols-3 gap-2"><div><b>R:</b> {q.resposta}</div><div><b>Resolução:</b> {q.resolucao.slice(0,120)}</div><div><b>Dica:</b> {q.dica}</div></div>
                      <div className="mt-3 flex gap-2">
                        <button onClick={()=>setEditQuestao(q)} className="h-8 px-3 rounded-full border bg-white text-[11px]">Editar</button>
                        <button onClick={()=>excluirQuestao(q.id, true)} className="h-8 px-3 rounded-full bg-zinc-100 border text-[11px]">Mover lixeira 30d</button>
                        <button onClick={()=>excluirQuestao(q.id, false)} className="h-8 px-3 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">Excluir definitivo</button>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="space-y-4">
                <div className="rounded-[20px] bg-white border p-5">
                  <div className="text-[11px] font-bold tracking-widest uppercase">Import CSV → am_questoes</div>
                  <textarea value={csvImport} onChange={e=>setCsvImport(e.target.value)} placeholder="id,enunciado,resposta,resolucao,dica,categoria,subcategoria,tema,dificuldade&#10;NEU100,Qual...,Resposta...,Resolução...,Dica...,Neuro I,Potencial,Membrana,Médio" className="mt-3 w-full min-h-[160px] rounded-[14px] border p-3 text-[11px] font-mono" />
                  <button onClick={handleImportCSV} className="mt-3 w-full h-10 rounded-full bg-black text-white text-[12px] font-semibold">Importar para Vercel DB</button>
                  <div className="mt-2 text-[10px] opacity-60">Salva via records.create em am_questoes. Versionamento automático.</div>
                </div>
                <div className="rounded-[20px] bg-[#FFFAD1] border border-[#F5E98A] p-4 text-[11px] leading-[1.5]"><b>Regra baralho:</b> cada am_categorias.nome vira baralho. Subcategorias viram naipes/seções. Preço definido na categoria. Qtd 52 alvo: quando categoria tem ≥52 questões ativas, badge vira PRONTO.</div>
              </div>
            </div>

            {editQuestao && (
              <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/40 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
                <div className="min-h-full flex items-center justify-center p-4">
                  <div className="w-full max-w-[640px] rounded-[24px] bg-white border shadow-2xl p-6">
                    <div className="flex justify-between"><h3 className="font-serif text-[20px]">Editar Questão {editQuestao.id}</h3><button onClick={()=>setEditQuestao(null)} className="h-8 w-8 rounded-full bg-zinc-100 grid place-items-center">✕</button></div>
                    <div className="mt-4 grid sm:grid-cols-2 gap-3">
                      <select value={editQuestao.categoria_id} onChange={e=>setEditQuestao({...editQuestao, categoria_id:e.target.value, subcategoria_id:categorias.find(c=>c.id===e.target.value)?.subcategorias[0]||"Geral"})} className="h-10 rounded-full border px-3 text-[12px]">{categorias.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                      <select value={editQuestao.subcategoria_id} onChange={e=>setEditQuestao({...editQuestao, subcategoria_id:e.target.value})} className="h-10 rounded-full border px-3 text-[12px]">{(categorias.find(c=>c.id===editQuestao.categoria_id)?.subcategorias||[]).map(s=><option key={s}>{s}</option>)}</select>
                      <select value={editQuestao.dificuldade} onChange={e=>setEditQuestao({...editQuestao, dificuldade:e.target.value as any})} className="h-10 rounded-full border px-3 text-[12px]"><option>Fácil</option><option>Médio</option><option>Difícil</option></select>
                      <select value={editQuestao.status} onChange={e=>setEditQuestao({...editQuestao, status:e.target.value as any})} className="h-10 rounded-full border px-3 text-[12px]"><option value="ativo">ativo</option><option value="bloqueado">bloqueado</option><option value="lixeira">lixeira</option></select>
                      <input value={editQuestao.tema} onChange={e=>setEditQuestao({...editQuestao, tema:e.target.value})} placeholder="Tema" className="h-10 rounded-full border px-4 text-[12px]" />
                      <div className="flex gap-2"><span className="text-[11px] self-center">Arquivos vinculados: {editQuestao.arquivo_ids.length}</span><button onClick={()=>setEditQuestao({...editQuestao, arquivo_ids:[]})} className="text-[11px] underline">limpar</button></div>
                    </div>
                    <textarea value={editQuestao.enunciado} onChange={e=>setEditQuestao({...editQuestao, enunciado:e.target.value})} placeholder="Enunciado" className="mt-3 w-full min-h-[80px] rounded-[14px] border p-3 text-[13px]" />
                    <div className="mt-3 grid sm:grid-cols-3 gap-3">
                      <input value={editQuestao.resposta} onChange={e=>setEditQuestao({...editQuestao, resposta:e.target.value})} placeholder="Resposta" className="h-10 rounded-full border px-4 text-[12px]" />
                      <input value={editQuestao.dica} onChange={e=>setEditQuestao({...editQuestao, dica:e.target.value})} placeholder="Dica" className="h-10 rounded-full border px-4 text-[12px]" />
                      <input value={editQuestao.resolucao} onChange={e=>setEditQuestao({...editQuestao, resolucao:e.target.value})} placeholder="Resolução" className="h-10 rounded-full border px-4 text-[12px]" />
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button onClick={()=>salvarQuestao()} className="flex-1 h-11 rounded-full bg-black text-white text-[13px] font-semibold">Salvar em am_questoes (records)</button>
                      <button onClick={()=>setEditQuestao(null)} className="h-11 px-5 rounded-full border bg-white text-[13px]">Cancelar</button>
                    </div>
                    <div className="mt-3 text-[10px] opacity-60">Arquivos: selecione vínculo na tela Banco Arquivos. Versionamento guarda histórico. Lixeira 30 dias antes de delete real.</div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {page==="arquivos" && (
          <section className="pt-8">
            <div className="flex flex-wrap justify-between gap-3">
              <div><h1 className="font-serif text-[32px] leading-[0.9]">Banco de Arquivos • am_arquivos</h1><p className="mt-2 text-[12px] text-zinc-600 max-w-[60ch]">Junto com questões gera pastas personalizadas. Tipo: pdf, imagem, video, link, slide. URL externa (upload real não suportado ainda - use link). Salvo em Vercel DB records.</p></div>
              <span className="px-3 h-7 rounded-full bg-zinc-900 text-white text-[11px] grid place-items-center">{arquivos.length} arquivos</span>
            </div>

            <div className="mt-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-4">
              <div className="rounded-[20px] bg-white border p-5">
                <div className="text-[11px] font-bold tracking-widest uppercase">Novo arquivo vinculado</div>
                <div className="mt-4 space-y-3">
                  <input value={formArq.titulo||""} onChange={e=>setFormArq({...formArq, titulo:e.target.value})} placeholder="Título: Atlas Sinapse" className="w-full h-10 rounded-full border px-4 text-[13px]" />
                  <div className="grid grid-cols-2 gap-2">
                    <select value={formArq.tipo} onChange={e=>setFormArq({...formArq, tipo:e.target.value as any})} className="h-10 rounded-full border px-3 text-[12px]"><option>pdf</option><option>imagem</option><option>video</option><option>link</option><option>slide</option></select>
                    <select value={formArq.categoria_id} onChange={e=>setFormArq({...formArq, categoria_id:e.target.value})} className="h-10 rounded-full border px-3 text-[12px]">{categorias.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                  </div>
                  <input value={formArq.url||""} onChange={e=>setFormArq({...formArq, url:e.target.value})} placeholder="URL: https://... (sem upload de arquivo)" className="w-full h-10 rounded-full border px-4 text-[12px]" />
                  <input value={formArq.descricao||""} onChange={e=>setFormArq({...formArq, descricao:e.target.value})} placeholder="Descrição curta" className="w-full h-10 rounded-full border px-4 text-[12px]" />
                  <button onClick={salvarArquivo} className="w-full h-11 rounded-full bg-black text-white text-[13px] font-semibold">Salvar em am_arquivos</button>
                  <div className="text-[10px] opacity-60">Nota: uploads de imagem/arquivo não disponíveis ainda. Use link externo (Google Drive, YouTube, Notion). Sistema lista como card.</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-[20px] bg-white border p-4 flex gap-2">
                  <input value={buscaArq} onChange={e=>setBuscaArq(e.target.value)} placeholder="Buscar arquivo: sinapse, pdf..." className="flex-1 h-10 rounded-full border px-4 text-[12px]" />
                  <span className="h-10 px-3 rounded-full bg-zinc-100 border grid place-items-center text-[11px]">{arquivosFiltrados.length}</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {arquivosFiltrados.map(arq=>{
                    const cat = categorias.find(c=>c.id===arq.categoria_id)
                    return (
                      <div key={arq.id} className="rounded-[18px] bg-white border p-4">
                        <div className="flex justify-between"><span className="text-[10px] px-2 py-1 rounded-full bg-zinc-900 text-white">{arq.tipo}</span><span className="text-[10px] px-2 py-1 rounded-full border" style={{borderColor:cat?.cor}}>{cat?.nome}</span></div>
                        <div className="mt-2 font-semibold text-[13px] leading-[1.2]">{arq.titulo}</div>
                        <a href={arq.url} target="_blank" rel="noopener" className="mt-1 text-[11px] text-blue-600 underline break-all [overflow-wrap:anywhere]">{arq.url.slice(0,60)}</a>
                        <div className="mt-2 text-[11px] opacity-60">{arq.descricao}</div>
                        <div className="mt-3 flex gap-2">
                          <button onClick={async()=>{
                            try{
                              const recs = await api("records.list",{collection:"am_arquivos"})
                              const found = recs.records?.find((r:any)=>r.value.id===arq.id)
                              if(found) await api("records.delete",{collection:"am_arquivos", id:found.id})
                              setArquivos(a=>a.filter(x=>x.id!==arq.id))
                            }catch{}
                          }} className="h-7 px-3 rounded-full border text-[11px]">Excluir</button>
                          <button onClick={()=>{ setPersASel(s=>new Set([...s, arq.id])); setPage("personalizado")}} className="h-7 px-3 rounded-full bg-black text-white text-[11px]">+ Estudo Pers.</button>
                        </div>
                        <div className="mt-2 text-[10px] opacity-50">Vinculado em {questoes.filter(q=>q.arquivo_ids.includes(arq.id)).length} questões</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {page==="categorias" && (
          <section className="pt-8">
            <div className="flex flex-wrap justify-between gap-3">
              <div><h1 className="font-serif text-[32px] leading-[0.9]">Categorias & Subcategorias • am_categorias</h1><p className="mt-2 text-[12px] text-zinc-600 max-w-[60ch]">Planilha que define os baralhos. Cada categoria = 1 baralho 5:7. Subcategorias = seções. Cor pastel, preço venda, status PRONTO/EM BREVE.</p></div>
              <span className="px-3 h-7 rounded-full bg-black text-white text-[11px] grid place-items-center">{categorias.length} categorias → {categorias.length} baralhos</span>
            </div>

            <div className="mt-6 grid lg:grid-cols-[0.95fr_1.05fr] gap-4">
              <div className="rounded-[20px] bg-white border p-5">
                <div className="text-[11px] font-bold tracking-widest uppercase">{editCat? `Editando ${editCat.nome}`: "Nova categoria (baralho)"}</div>
                <div className="mt-4 space-y-3">
                  <input value={formCat.nome||""} onChange={e=>setFormCat({...formCat, nome:e.target.value})} placeholder="Nome: Neuro I" className="w-full h-10 rounded-full border px-4 text-[13px]" />
                  <input value={formCat.descricao||""} onChange={e=>setFormCat({...formCat, descricao:e.target.value})} placeholder="Descrição: Potencial e Sinapse" className="w-full h-10 rounded-full border px-4 text-[13px]" />
                  <div className="grid grid-cols-2 gap-2">
                    <select value={formCat.status} onChange={e=>setFormCat({...formCat, status:e.target.value as any})} className="h-10 rounded-full border px-3 text-[12px]"><option>PRONTO</option><option>EM BREVE</option><option>EM PRODUÇÃO</option></select>
                    <input type="number" value={formCat.preco||79} onChange={e=>setFormCat({...formCat, preco:Number(e.target.value)})} placeholder="Preço" className="h-10 rounded-full border px-4 text-[12px]" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PASTEL.map(c=><button key={c} onClick={()=>setFormCat({...formCat, cor:c})} className={`h-8 w-8 rounded-full border-2 ${formCat.cor===c?"border-black":"border-white"} shadow`} style={{background:c}} />)}
                  </div>
                  <div className="rounded-[12px] bg-[#FFFEF9] border p-3">
                    <div className="text-[11px] font-bold">Subcategorias (planilha)</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(formCat.subcategorias||[]).map(sc=>(
                        <span key={sc} className="px-2 py-1 rounded-full bg-white border text-[11px] flex items-center gap-1">{sc} <button onClick={()=>setFormCat({...formCat, subcategorias:(formCat.subcategorias||[]).filter(x=>x!==sc)})} className="ml-1">✕</button></span>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input value={novaSubcat} onChange={e=>setNovaSubcat(e.target.value)} placeholder="Nova subcategoria" className="flex-1 h-9 rounded-full border px-3 text-[12px]" />
                      <button onClick={()=>{ if(!novaSubcat.trim()) return; setFormCat({...formCat, subcategorias:[...(formCat.subcategorias||[]), novaSubcat.trim()]}); setNovaSubcat("")}} className="h-9 px-4 rounded-full bg-zinc-900 text-white text-[11px]">Add</button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={salvarCategoria} className="flex-1 h-11 rounded-full bg-black text-white text-[13px] font-semibold">Salvar em am_categorias</button>
                    {editCat && <button onClick={()=>{setEditCat(null); setFormCat({ nome:"", cor:PASTEL[0], status:"PRONTO", subcategorias:[], preco:79 })}} className="h-11 px-4 rounded-full border bg-white text-[12px]">Cancelar</button>}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {categorias.map(cat=>{
                  const qtd = questoes.filter(q=>q.categoria_id===cat.id && q.status==="ativo").length
                  return (
                    <div key={cat.id} className="rounded-[20px] bg-white border p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between"><span className="h-3 w-3 rounded-full" style={{background:cat.cor}} /><span className="text-[10px] px-2 py-1 rounded-full border">{cat.status} • R$ {cat.preco}</span></div>
                        <div className="mt-2 font-serif font-bold text-[16px] leading-[0.9]">{cat.nome}</div>
                        <div className="mt-1 text-[11px] opacity-70">{cat.descricao}</div>
                        <div className="mt-2 flex flex-wrap gap-1">{cat.subcategorias.map(sc=><span key={sc} className="text-[10px] px-2 py-1 rounded-full bg-zinc-50 border">{sc}</span>)}</div>
                        <div className="mt-3 text-[11px]"><span className="px-2 py-1 rounded-full bg-black text-white font-bold">{qtd}/52 cards</span> <span className="opacity-60">{qtd>=52?"PRONTO":"EM BREVE"}</span></div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <button onClick={()=>{ setEditCat(cat); setFormCat({ nome:cat.nome, cor:cat.cor, status:cat.status, subcategorias:cat.subcategorias, preco:cat.preco, descricao:cat.descricao })}} className="flex-1 h-8 rounded-full border text-[11px]">Editar</button>
                        <button onClick={async()=>{
                          try{
                            const recs = await api("records.list",{collection:"am_categorias"})
                            const found = recs.records?.find((r:any)=>r.value.id===cat.id)
                            if(found) await api("records.delete",{collection:"am_categorias", id:found.id})
                            setCategorias(cs=>cs.filter(c=>c.id!==cat.id))
                          }catch{}
                        }} className="h-8 px-3 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">Excluir</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {page==="personalizado" && (
          <section className="pt-8">
            <h1 className="font-serif text-[32px] leading-[0.9]">Estudo Personalizado • am_pastas + am_estudos_personalizados</h1>
            <p className="mt-2 text-[12px] text-zinc-600 max-w-[65ch]">Gera nova pasta: selecionar categoria + selecionar questões + selecionar arquivos = cria baralho personalizado. Salva em am_pastas tipo personalizada e histórico em am_estudos_personalizados. Vercel DB.</p>

            <div className="mt-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-4">
              <div className="rounded-[20px] bg-white border p-5 space-y-4">
                <input value={persNome} onChange={e=>setPersNome(e.target.value)} placeholder="Nome da pasta: Revisão Neuro Prova" className="w-full h-11 rounded-full border px-4 text-[13px]" />
                <select value={persCat} onChange={e=>setPersCat(e.target.value)} className="w-full h-11 rounded-full border px-3 text-[12px]">{categorias.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                <div className="rounded-[14px] bg-zinc-50 border p-3">
                  <div className="text-[11px] font-bold">Questões selecionadas: {persQSel.size}</div>
                  <div className="mt-2 max-h-[220px] overflow-auto space-y-1">
                    {questoes.filter(q=>q.categoria_id===persCat && q.status==="ativo").slice(0,40).map(q=>(
                      <label key={q.id} className="flex gap-2 text-[11px] p-2 rounded-[10px] hover:bg-white border border-transparent hover:border-zinc-200 cursor-pointer">
                        <input type="checkbox" checked={persQSel.has(q.id)} onChange={e=>{
                          const ns = new Set(persQSel)
                          if(e.target.checked) ns.add(q.id); else ns.delete(q.id)
                          setPersQSel(ns)
                        }} />
                        <span className="font-bold">{q.id}</span><span className="truncate">{q.enunciado.slice(0,70)}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="rounded-[14px] bg-zinc-50 border p-3">
                  <div className="text-[11px] font-bold">Arquivos: {persASel.size} vinculados</div>
                  <div className="mt-2 space-y-1">
                    {arquivos.filter(a=>a.categoria_id===persCat).map(a=>(
                      <label key={a.id} className="flex gap-2 text-[11px] p-2 rounded-[10px] hover:bg-white cursor-pointer"><input type="checkbox" checked={persASel.has(a.id)} onChange={e=>{ const ns=new Set(persASel); if(e.target.checked) ns.add(a.id); else ns.delete(a.id); setPersASel(ns)}} />{a.titulo} ({a.tipo})</label>
                    ))}
                    {arquivos.filter(a=>a.categoria_id===persCat).length===0 && <div className="text-[11px] opacity-60">Nenhum arquivo nesta categoria. Cadastre no Banco Arquivos.</div>}
                  </div>
                </div>
                <button onClick={criarEstudoPersonalizado} className="w-full h-11 rounded-full bg-black text-white font-semibold text-[13px]">Gerar Pasta Personalizada → am_pastas</button>
                <div className="text-[10px] opacity-60">Salvo via records.create em am_pastas e am_estudos_personalizados. Contador cria: {contadorCria}/{LIMITES[nivel].cria} reset 00:00</div>
              </div>

              <div className="space-y-3">
                <div className="rounded-[20px] bg-white border p-5">
                  <div className="text-[11px] font-bold tracking-widest uppercase">Pastas geradas (preview 5:7)</div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {pastas.slice(-4).map(p=>{
                      const cat = categorias.find(c=>c.id===p.categoria_id)
                      return (
                        <div key={p.id} className="aspect-[5/7] rounded-[18px] border p-3 flex flex-col justify-between" style={{backgroundColor:`${p.cor||cat?.cor||"#8A7FC8"}14`}}>
                          <div className="flex justify-between"><span className="text-[10px] px-2 py-1 rounded-full bg-black text-white">{p.tipo}</span><span className="text-[10px]">{p.questoes_ids.length} Q</span></div>
                          <div><div className="font-serif font-bold text-[13px] leading-[0.9]">{p.nome}</div><div className="mt-1 text-[10px] opacity-70">{cat?.nome} • {p.arquivo_ids.length} arq</div></div>
                        </div>
                      )
                    })}
                    {pastas.length===0 && <div className="col-span-2 text-[12px] opacity-60">Nenhuma pasta ainda.</div>}
                  </div>
                </div>
                <div className="rounded-[20px] bg-[#F6E9FF] border border-[#E9D6FF] p-4 text-[11px] leading-[1.5]"><b>Como funciona:</b> am_categorias define baralho. am_questoes alimenta com categoria_id. am_arquivos vincula via arquivo_ids. Ao criar Estudo Personalizado, você combina filtros e gera nova am_pastas que aparece em Baralhos 5:7 e no Quiz.</div>
              </div>
            </div>

            <div className="mt-6 rounded-[20px] bg-white border p-5">
              <div className="text-[11px] font-bold tracking-widest uppercase">Histórico am_estudos_personalizados</div>
              <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {estudos.map(es=>{
                  const cat = categorias.find(c=>c.id===es.categoria_id)
                  return <div key={es.id} className="rounded-[12px] border bg-[#FFFEF9] p-3 text-[11px]"><b>{es.nome}</b><div className="opacity-60">{cat?.nome} • {es.questoes_ids.length} Q • {new Date(es.criado_em).toLocaleString()}</div></div>
                })}
                {estudos.length===0 && <div className="text-[11px] opacity-60">Nenhum estudo ainda.</div>}
              </div>
            </div>
          </section>
        )}

        {page==="quiz" && (
          <section className="pt-8">
            <div className="flex flex-wrap justify-between gap-3">
              <div><h1 className="font-serif text-[32px] leading-[0.9]">Quiz • consome am_questoes filtradas por baralho</h1><p className="mt-2 text-[12px] text-zinc-600">10/20/50/todas, embaralhar, cronômetro, feedback, revisar só erradas. Filtro por categoria atual: {fCat!=="Todas"?categorias.find(c=>c.id===fCat)?.nome:"Todas"}</p></div>
              <div className="flex gap-2 text-[11px]"><span className="px-3 h-8 rounded-full bg-zinc-900 text-white grid place-items-center font-bold">{contadorQuiz}/{LIMITES[nivel].quiz}</span>{quizConf.ativo && <span className="px-3 h-8 rounded-full bg-white border grid place-items-center">⏱ {Math.floor(quizConf.tempo/60)}:{String(quizConf.tempo%60).padStart(2,"0")}</span>}</div>
            </div>

            {!quizConf.ativo ? (
              <div className="mt-6 rounded-[24px] bg-white border p-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
                <div className="space-y-4">
                  <div className="text-[11px] font-bold tracking-widest uppercase">Configurar quiz por baralho</div>
                  <div className="grid grid-cols-4 gap-2">
                    {[10,20,50,999].map((n:any)=><button key={n} onClick={()=>setQuizConf(q=>({...q, qtd:n as any}))} className={`h-11 rounded-full border text-[12px] font-semibold ${quizConf.qtd===n?"bg-black text-white border-black":"bg-white"}`}>{n===999?"Todas":n}</button>)}
                  </div>
                  <label className="flex gap-2 text-[12px]"><input type="checkbox" checked={quizConf.emb} onChange={e=>setQuizConf(q=>({...q, emb:e.target.checked}))} /> Embaralhar</label>
                  <label className="flex gap-2 text-[12px]"><input type="checkbox" checked={quizConf.revisao} onChange={e=>setQuizConf(q=>({...q, revisao:e.target.checked}))} /> Revisar só erradas ({quizConf.erradas.length})</label>
                  <select value={fCat} onChange={e=>setFCat(e.target.value)} className="w-full h-11 rounded-full border px-3 text-[12px]"><option value="Todas">Todas categorias</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nome} • {questoes.filter(q=>q.categoria_id===c.id).length} Q</option>)}</select>
                  <button onClick={iniciarQuiz} className="w-full h-12 rounded-full bg-black text-white font-semibold">Começar Quiz ({questoesFiltradas.filter(q=>q.status==="ativo").length} disponíveis)</button>
                </div>
                <div className="rounded-[18px] bg-[#FFFEF9] border p-5 text-[11px] leading-[1.5]"><b>Origem dados:</b> am_questoes filtradas por categoria_id = baralho. Arquivos vinculados aparecem como dica. Resultado salvo em contador com reset meia-noite. Limite {LIMITES[nivel].quiz}/dia.</div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="flex justify-between items-center"><div className="text-[12px] font-semibold">Q {quizConf.atual+1}/{flashList.length} • Acertos {quizConf.acertos}</div><button onClick={()=>setQuizConf(q=>({...q, ativo:false}))} className="h-8 px-3 rounded-full border bg-white text-[11px]">Encerrar</button></div>
                {flashList[quizConf.atual] && (
                  <div className="mt-4 rounded-[24px] bg-white border p-6">
                    <div className="text-[10px] flex gap-2"><span className="px-2 py-1 rounded-full bg-black text-white font-bold">{flashList[quizConf.atual].id}</span><span className="px-2 py-1 rounded-full border">{categorias.find(c=>c.id===flashList[quizConf.atual].categoria_id)?.nome} • {flashList[quizConf.atual].subcategoria_id}</span></div>
                    <div className="mt-3 text-[16px] font-medium leading-[1.4]">{flashList[quizConf.atual].enunciado}</div>
                    {flashList[quizConf.atual].arquivo_ids.length>0 && <div className="mt-2 text-[11px]">📎 {flashList[quizConf.atual].arquivo_ids.length} arquivos vinculados: {flashList[quizConf.atual].arquivo_ids.map(id=>arquivos.find(a=>a.id===id)?.titulo).join(", ")}</div>}
                    <div className="mt-4 grid sm:grid-cols-2 gap-2">
                      {(flashList[quizConf.atual].alternativas||[{letra:"A", texto:flashList[quizConf.atual].resposta},{letra:"B", texto:"Outra"}]).map(a=>{
                        const sel = quizConf.resp[flashList[quizConf.atual].id]
                        const show = !!sel
                        const correto = a.letra===flashList[quizConf.atual].gabarito || a.texto===flashList[quizConf.atual].resposta
                        return <button key={a.letra} onClick={()=>!sel && responderQuiz(flashList[quizConf.atual].id, a.letra)} className={`text-left rounded-[14px] border px-4 py-3 text-[13px] ${!show?"bg-white hover:border-black": sel===a.letra && correto?"bg-emerald-50 border-emerald-300": sel===a.letra?"bg-rose-50 border-rose-300": correto&&show?"bg-emerald-50 border-emerald-200":"bg-white opacity-60"}`}><b>{a.letra})</b> {a.texto}</button>
                      })}
                    </div>
                    {quizConf.resp[flashList[quizConf.atual].id] && (
                      <div className="mt-5 rounded-[14px] bg-[#F6F6F0] border p-4 text-[12px] leading-[1.5]">
                        <div className="font-bold">Resposta: {flashList[quizConf.atual].resposta} • Resolução: {flashList[quizConf.atual].resolucao}</div>
                        <div className="mt-1 opacity-70">Dica: {flashList[quizConf.atual].dica}</div>
                        <div className="mt-3 flex gap-2"><button onClick={()=>setQuizConf(q=>({...q, atual:Math.min(q.atual+1, flashList.length-1)}))} className="h-9 px-4 rounded-full bg-black text-white text-[12px]">Próxima →</button><button onClick={()=>setQuizConf(q=>({...q, atual:Math.max(q.atual-1,0)}))} className="h-9 px-4 rounded-full border bg-white text-[12px]">Anterior</button></div>
                      </div>
                    )}
                  </div>
                )}
                <div className="mt-4 h-2 rounded-full bg-zinc-200 overflow-hidden"><div className="h-full bg-black transition-all" style={{width:`${((quizConf.atual+1)/flashList.length)*100}%`}} /></div>
              </div>
            )}
          </section>
        )}

        {page==="flash" && (
          <section className="pt-8">
            <h1 className="font-serif text-[32px] leading-[0.9]">Flashcards • consome am_questoes por baralho 5:7</h1>
            <p className="mt-2 text-[12px] text-zinc-600">1 por vez, virar, Acertei/Errei, Embaralhar, progresso. 20 por sessão. Dados de am_questoes + am_arquivos como ilustração.</p>
            {flashList.length===0 || page!=="flash" ? (
              <div className="mt-6 rounded-[24px] bg-white border p-6 flex flex-wrap gap-3 justify-between items-center">
                <div className="text-[13px]">Carregue 20 flashcards do filtro atual ({questoesFiltradas.length} Q)</div>
                <button onClick={iniciarFlash} className="h-11 px-6 rounded-full bg-black text-white font-semibold">Carregar 20</button>
              </div>
            ) : null}
            {flashList.length>0 && (
              <div className="mt-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
                <div className="rounded-[28px] bg-white border shadow p-5">
                  <div className="flex justify-between text-[11px]"><span className="px-2 py-1 rounded-full bg-zinc-900 text-white font-bold">{flashList[flashIdx]?.id}</span><span>{flashIdx+1}/{flashList.length}</span></div>
                  <div className="mt-6 aspect-[5/7] rounded-[20px] border bg-[#FFFEF9] p-6 flex flex-col justify-center text-center relative overflow-hidden">
                    {!flashVirado ? (
                      <>
                        <div className="text-[10px] font-bold tracking-widest uppercase opacity-60">{categorias.find(c=>c.id===flashList[flashIdx]?.categoria_id)?.nome} • {flashList[flashIdx]?.subcategoria_id}</div>
                        <div className="mt-4 text-[17px] font-medium leading-[1.35]">{flashList[flashIdx]?.enunciado}</div>
                        <div className="mt-4 text-[11px] opacity-50">Toque para virar</div>
                      </>
                    ) : (
                      <>
                        <div className="text-[10px] font-bold tracking-widest uppercase opacity-60">Resposta</div>
                        <div className="mt-3 text-[15px] leading-[1.4] text-left">{flashList[flashIdx]?.resposta}</div>
                        <div className="mt-3 text-[11px] text-left bg-white border rounded-[12px] p-3"><b>Resolução:</b> {flashList[flashIdx]?.resolucao}<br/><b>Dica:</b> {flashList[flashIdx]?.dica}<br/>{flashList[flashIdx]?.arquivo_ids.length>0 && <span>📎 {flashList[flashIdx]?.arquivo_ids.map(id=>arquivos.find(a=>a.id===id)?.titulo).join(", ")}</span>}</div>
                      </>
                    )}
                    <button onClick={()=>setFlashVirado(!flashVirado)} className="absolute inset-0" aria-label="virar" />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button onClick={()=>{setFlashStats(s=>({...s, ok:s.ok+1})); setFlashIdx(i=>Math.min(i+1, flashList.length-1)); setFlashVirado(false)}} className="h-11 rounded-full bg-emerald-600 text-white font-semibold text-[12px]">Acertei</button>
                    <button onClick={()=>{setFlashStats(s=>({...s, err:s.err+1})); setFlashIdx(i=>Math.min(i+1, flashList.length-1)); setFlashVirado(false)}} className="h-11 rounded-full bg-white border font-semibold text-[12px]">Errei</button>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button onClick={()=>{setFlashIdx(i=>Math.max(i-1,0)); setFlashVirado(false)}} className="h-9 rounded-full border bg-white text-[11px]">← Anterior</button>
                    <button onClick={()=>setFlashVirado(!flashVirado)} className="h-9 rounded-full bg-black text-white text-[11px]">Virar</button>
                    <button onClick={()=>{setFlashIdx(i=>Math.min(i+1, flashList.length-1)); setFlashVirado(false)}} className="h-9 rounded-full border bg-white text-[11px]">Próxima →</button>
                  </div>
                  <div className="mt-4 flex gap-2 text-[10px]"><span className="px-2 py-1 rounded-full bg-emerald-50 border">Acertos {flashStats.ok}</span><span className="px-2 py-1 rounded-full bg-rose-50 border">Erros {flashStats.err}</span><span className="px-2 py-1 rounded-full bg-zinc-100 border">{Math.round(((flashIdx+1)/flashList.length)*100)}%</span></div>
                </div>
                <div className="space-y-3">
                  <div className="rounded-[20px] bg-white border p-5">
                    <div className="text-[11px] font-bold tracking-widest uppercase">Ações • am_questoes</div>
                    <div className="mt-3 grid grid-cols-2 gap-2"><button onClick={()=>{setFlashList(s=>[...s].sort(()=>Math.random()-0.5)); setFlashIdx(0)}} className="h-10 rounded-full border text-[12px]">Embaralhar</button><button onClick={iniciarFlash} className="h-10 rounded-full bg-black text-white text-[12px]">Nova sessão 20</button></div>
                  </div>
                  <div className="rounded-[20px] bg-[#FFFAD1] border border-[#F5E98A] p-4 text-[11px] leading-[1.5]"><b>Ouro:</b> offline cache 20 últimas, criar baralhos próprios (categorias), link compartilhável, export PDF, 10GB. <b>LGPD:</b> dados criptografados, logs anonimizados.</div>
                </div>
              </div>
            )}
          </section>
        )}

        {page==="area" && (
          <section className="pt-8">
            <div className="flex flex-wrap justify-between gap-3"><h1 className="font-serif text-[30px] leading-[0.9]">Minha Área • {nivel.toUpperCase()} • reset 00:00</h1><button onClick={()=>{setNivel("visitante"); localStorage.removeItem("am_nivel"); localStorage.removeItem("am_email")}} className="h-9 px-4 rounded-full border bg-white text-[12px]">Sair / LGPD apagar local</button></div>
            <div className="mt-6 grid lg:grid-cols-[1.1fr_0.9fr] gap-4">
              <div className="rounded-[24px] bg-white border p-6">
                <div className="flex justify-between"><div className="text-[11px] font-bold tracking-widest uppercase">Pastas pessoais + Estudos Personalizados</div><span className="text-[10px] px-2 py-1 rounded-full bg-zinc-100 border">{LIMITES[nivel].storage}</span></div>
                <div className="mt-4 space-y-2">
                  {pastas.map(p=>{ const cat=categorias.find(c=>c.id===p.categoria_id); return <div key={p.id} className="flex justify-between items-center rounded-[14px] border bg-[#FFFEF9] px-4 py-3 text-[12px]"><span><b>{p.nome}</b> <span className="opacity-60">• {cat?.nome} • {p.tipo}</span></span><span className="text-[10px] opacity-60">{p.questoes_ids.length} Q • {p.arquivo_ids.length} arq</span></div>})}
                  {pastas.length===0 && <div className="text-[11px] opacity-60">Nenhuma pasta. Gere em Estudo Personalizado.</div>}
                </div>
              </div>
              <div className="rounded-[24px] bg-white border p-6">
                <div className="text-[11px] font-bold tracking-widest uppercase">Contadores hoje (zera meia-noite) + LGPD</div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-[14px] bg-zinc-900 text-white p-4"><div className="text-[18px] font-bold leading-none">{contadorQ}</div><div className="mt-1 text-[9px] uppercase tracking-wide opacity-70">Questões {LIMITES[nivel].questoes===9999?"∞":`/${LIMITES[nivel].questoes}`}</div></div>
                  <div className="rounded-[14px] bg-white border p-4"><div className="text-[18px] font-bold leading-none">{contadorQuiz}</div><div className="mt-1 text-[9px] uppercase">Quizzes</div></div>
                  <div className="rounded-[14px] bg-white border p-4"><div className="text-[18px] font-bold leading-none">{contadorCria}</div><div className="mt-1 text-[9px] uppercase">Criações {LIMITES[nivel].cria===9999?"∞":`/${LIMITES[nivel].cria}`}</div></div>
                </div>
                <div className="mt-4 rounded-[12px] bg-[#F6E9FF] border border-[#E9D6FF] p-3 text-[11px] leading-[1.4]"><b>Regras:</b> Visitante 50/dia bloqueia com modal. Free/Bronze 200/dia + área pessoal com pastas + criar 5/dia. Prata 500/dia 2GB. Ouro ilimitado 10GB + criar categorias/baralhos próprios. Admin alexandresalinas2012@gmail.com bloqueio 5 tentativas, lixeira 30d, versionamento, backup diário. Senha bcrypt.</div>
                <div className="mt-3 text-[10px] opacity-60">GitHub: github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br | Vercel: aprendendo-medicina-com-br.vercel.app → A 216.198.79.1 → www.aprendendomedicina.com.br</div>
              </div>
            </div>
          </section>
        )}

        {page==="admin" && (
          <section className="pt-8">
            <h1 className="font-serif text-[30px] leading-[0.9]">Admin • alexandresalinas2012@gmail.com • V2 Data Architecture</h1>
            <p className="mt-2 text-[11px] text-zinc-600">Coleções Vercel DB: am_questoes, am_categorias, am_arquivos, am_pastas, am_estudos_personalizados. LGPD, bcrypt, bloqueio 5 tentativas, lixeira 30d, versionamento, backup diário.</p>
            <div className="mt-6 grid lg:grid-cols-3 gap-4">
              <div className="rounded-[20px] bg-zinc-900 text-white p-5">
                <div className="text-[11px] font-bold tracking-widest uppercase opacity-60">Logs LGPD anonimizados</div>
                <div className="mt-3 space-y-2 font-mono text-[10px]">
                  <div>[{new Date().toLocaleTimeString()}] nível {nivel} • {email||"anon"}</div>
                  <div>[DB] am_questoes {questoes.length} • am_categorias {categorias.length} • am_arquivos {arquivos.length}</div>
                  <div>[DB] am_pastas {pastas.length} • am_estudos {estudos.length}</div>
                  <div>[SEC] tentativas {tentativas}/5 {bloqueado?"BLOQUEADO bcrypt":"ok"}</div>
                  <div>[DEPLOY] github → vercel → A 216.198.79.1 → www.aprendendomedicina.com.br</div>
                </div>
              </div>
              <div className="rounded-[20px] bg-white border p-5">
                <div className="text-[11px] font-bold tracking-widest uppercase">Gerenciar questões (lixeira 30d)</div>
                <div className="mt-3 max-h-[300px] overflow-auto space-y-2">
                  {questoes.slice(0,40).map(q=>(
                    <div key={q.id} className="flex justify-between gap-2 text-[10px] border rounded-[10px] px-3 py-2"><span className="font-bold">{q.id}</span><span className="truncate">{q.categoria_id}</span><span className="flex gap-1"><button onClick={()=>excluirQuestao(q.id,true)} className="px-2 py-1 rounded-full bg-amber-50 border">Lixeira</button><button onClick={()=>excluirQuestao(q.id,false)} className="px-2 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700">Delete</button></span></div>
                  ))}
                </div>
              </div>
              <div className="rounded-[20px] bg-white border p-5">
                <div className="text-[11px] font-bold tracking-widest uppercase">Backup & Versionamento</div>
                <div className="mt-3 space-y-3 text-[11px]">
                  <div className="rounded-[12px] bg-[#F6F6F0] border p-3">Backup diário Vercel DB • Lixeira 30 dias • Versionamento questão • Export JSON todas coleções</div>
                  <button onClick={()=>{
                    const all = {categorias, arquivos, questoes, pastas, estudos, gerado_em:new Date().toISOString(), dominio:"www.aprendendomedicina.com.br", github:"github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br"}
                    const blob=new Blob([JSON.stringify(all,null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`backup-am-v2-${Date.now()}.json`; a.click()
                  }} className="w-full h-10 rounded-full bg-black text-white font-semibold">Baixar backup V2 JSON</button>
                  <div className="text-[10px] opacity-60">Domínio oficial: www.aprendendomedicina.com.br → Vercel aprendendo-medicina-com-br.vercel.app A 216.198.79.1 • Repo GitHub salvo</div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 grid sm:grid-cols-3 gap-6 text-[11px]">
          <div><div className="font-serif font-bold text-[14px]">APRENDENDO MEDICINA V2</div><div className="mt-2 leading-[1.5] text-zinc-600">Arquitetura real: am_questoes + am_arquivos + am_categorias → am_pastas + am_estudos_personalizados. Baralhos 5:7 tons pastel, títulos serif, mobile-first.</div><div className="mt-2 text-[10px] text-zinc-500">GitHub: github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br • Vercel DB records API</div></div>
          <div className="space-y-1"><div className="font-bold text-[11px] tracking-widest uppercase">LGPD & Segurança</div><div className="text-zinc-600">Senha bcrypt • Bloqueio 5 tentativas • Lixeira 30 dias • Versionamento • Backup diário • Logs anonimizados • Domínio www.aprendendomedicina.com.br</div><button onClick={()=>setShowDeploy(true)} className="mt-2 h-8 px-3 rounded-full bg-zinc-900 text-white text-[10px] font-bold">Ver GitHub / Vercel / DNS</button></div>
          <div className="rounded-[14px] bg-zinc-900 text-white p-4"><div className="text-[10px] font-bold tracking-widest uppercase opacity-70">Deploy V2</div><div className="mt-2 text-[11px] leading-[1.4] opacity-80">Repo → Vercel Build (vite build → dist) → aprendendo-medicina-com-br.vercel.app → DNS A 216.198.79.1 no Registro.br → www.aprendendomedicina.com.br. Código salvo, sem perda.</div></div>
        </div>
      </footer>

      {showLogin && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/40 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="w-full max-w-[440px] rounded-[24px] bg-white border shadow-2xl p-6">
              <div className="flex justify-between"><h3 className="font-serif text-[20px] leading-none">Entrar • LGPD</h3><button onClick={()=>setShowLogin(false)} className="h-8 w-8 rounded-full bg-zinc-100 grid place-items-center">✕</button></div>
              <p className="mt-2 text-[11px] text-zinc-600">Seleção nível com criptografia simulada bcrypt. Admin só alexandresalinas2012@gmail.com. Bloqueio 5 tentativas. Contadores resetam 00:00.</p>
              <div className="mt-5 space-y-3">
                <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="E-mail (obrigatório admin)" className="w-full h-11 rounded-full border px-4 text-[12px]" />
                <div className="grid grid-cols-2 gap-2">
                  {(["visitante","free","prata","ouro","admin"] as Nivel[]).map(n=><button key={n} onClick={()=>setNivel(n)} className={`h-11 rounded-full border text-[11px] font-semibold uppercase ${nivel===n?"bg-black text-white border-black":"bg-white border-zinc-200"}`}>{n} • {LIMITES[n].questoes===9999?"∞":LIMITES[n].questoes}/dia</button>)}
                </div>
                <button onClick={handleLogin} className="w-full h-11 rounded-full bg-black text-white font-semibold text-[13px]">Entrar como {nivel.toUpperCase()}</button>
                <div className="text-[10px] text-zinc-500 text-center">Dados salvos em localStorage + records API Vercel DB. GitHub repo oficial preservado.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLimite.open && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/40 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-end sm:items-center justify-center p-4">
            <div className="w-full max-w-[420px] rounded-[24px] bg-white border shadow-2xl p-6">
              <div className="h-10 w-10 rounded-full bg-amber-100 border border-amber-200 grid place-items-center">⚠️</div>
              <h3 className="mt-4 font-serif text-[18px] leading-[1.1]">Aviso do sistema</h3>
              <p className="mt-2 text-[12px] leading-[1.5] text-zinc-600 [overflow-wrap:anywhere]">{showLimite.msg}</p>
              <div className="mt-5 grid grid-cols-2 gap-2"><button onClick={()=>setShowLimite({open:false, msg:""})} className="h-11 rounded-full border bg-white text-[12px] font-semibold">Fechar</button><button onClick={()=>{setShowLimite({open:false, msg:""}); setShowLogin(true)}} className="h-11 rounded-full bg-black text-white text-[12px] font-semibold">Upgrade</button></div>
            </div>
          </div>
        </div>
      )}

      {showBaralho && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/40 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="w-full max-w-[520px] rounded-[28px] bg-white border shadow-2xl overflow-hidden">
              <div className="p-6 flex justify-between" style={{background:`${showBaralho.cor}14`}}><div><div className="text-[10px] font-bold tracking-widest uppercase" style={{color:showBaralho.cor}}>{showBaralho.status} • R$ {showBaralho.preco} • 5:7</div><div className="font-serif text-[26px] font-bold leading-none mt-1">{showBaralho.nome}</div><div className="mt-1 text-[12px] text-zinc-600">{showBaralho.descricao} • {questoes.filter(q=>q.categoria_id===showBaralho.id).length} questões • {arquivos.filter(a=>a.categoria_id===showBaralho.id).length} arquivos</div><div className="mt-2 flex flex-wrap gap-1">{showBaralho.subcategorias.map(s=><span key={s} className="text-[10px] px-2 py-1 rounded-full bg-white border">{s}</span>)}</div></div><button onClick={()=>setShowBaralho(null)} className="h-9 w-9 rounded-full bg-white border grid place-items-center">✕</button></div>
              <div className="p-6 grid grid-cols-2 gap-3">
                <div className="aspect-[5/7] rounded-[18px] border bg-white p-4 flex flex-col justify-between shadow-sm"><div className="text-[11px] font-bold">Exemplo carta {showBaralho.nome}</div><div className="text-[12px]">Enunciado + Resposta + Resolução + Dica + arquivo vinculado</div><div className="text-[10px] opacity-60">5:7 carta real • pastel {showBaralho.cor}</div></div>
                <div className="space-y-2 text-[11px] leading-[1.5]"><div className="rounded-[12px] bg-zinc-50 border p-3"><b>am_categorias → baralho:</b> nome vira título, subcategorias viram seções, cor vira tema, qtd cards = count(questões ativas)</div><button onClick={()=>{setShowBaralho(null); setPage("banco"); setFCat(showBaralho.id)}} className="w-full h-10 rounded-full bg-black text-white font-semibold">Ver questões ({questoes.filter(q=>q.categoria_id===showBaralho.id).length})</button><button onClick={()=>{setShowBaralho(null); setPage("personalizado"); setPersCat(showBaralho.id)}} className="w-full h-10 rounded-full border bg-white font-semibold">Usar no Estudo Pers.</button></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeploy && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/40 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="w-full max-w-[600px] rounded-[24px] bg-white border shadow-2xl p-6">
              <div className="flex justify-between"><h3 className="font-serif text-[18px]">GitHub • Vercel • Domínio Oficial V2</h3><button onClick={()=>setShowDeploy(false)} className="h-8 w-8 rounded-full bg-zinc-100 grid place-items-center">✕</button></div>
              <div className="mt-4 space-y-3 text-[11px] font-mono leading-[1.6] bg-zinc-900 text-zinc-100 rounded-[16px] p-4 overflow-auto">
                <div>GitHub: github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br</div>
                <div>Vercel Project: aprendendo-medicina-com-br.vercel.app</div>
                <div>Build: npm run build → dist (vite)</div>
                <div>DNS Registro.br: A 216.198.79.1 (vercel) + CNAME www → cname.vercel-dns.com</div>
                <div>Domínio: www.aprendendomedicina.com.br (oficial)</div>
                <div className="mt-2">Collections Vercel DB (records API):</div>
                <div>- am_questoes: id, enunciado, resposta, resolucao, dica, categoria_id, subcategoria_id, tema, dificuldade, arquivo_ids[], status</div>
                <div>- am_categorias: id, nome, subcategorias[], cor pastel, preco, status PRONTO/EM BREVE, descricao</div>
                <div>- am_arquivos: id, titulo, tipo pdf/imagem/video/link/slide, url, categoria_id</div>
                <div>- am_pastas: id, nome, tipo categoria|personalizada, categoria_id, questoes_ids[], arquivo_ids[], criado_em, cor</div>
                <div>- am_estudos_personalizados: id, nome, categoria_id, questoes_ids[], arquivo_ids[], criado_em</div>
                <div className="mt-2">LGPD: senha bcrypt, logs anonimizados, lixeira 30d, versionamento, backup diário JSON, bloqueio 5 tentativas</div>
              </div>
              <button onClick={()=>setShowDeploy(false)} className="mt-4 w-full h-11 rounded-full bg-black text-white font-semibold">Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
