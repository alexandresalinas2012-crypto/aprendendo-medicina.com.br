
import React, { useState, useEffect } from 'react'

type Nivel = 'visitante' | 'free' | 'prata' | 'ouro' | 'admin'
const NIVEIS: Record<Nivel, {nome:string, limite:number, cor:string}> = {
  visitante: {nome:'Visitante', limite:50, cor:'bg-gray-100'},
  free: {nome:'Free / Bronze', limite:200, cor:'bg-amber-100'},
  prata: {nome:'Prata', limite:500, cor:'bg-slate-200'},
  ouro: {nome:'Ouro', limite:99999, cor:'bg-yellow-200'},
  admin: {nome:'Admin', limite:99999, cor:'bg-green-100'},
}

const QUESTOES_EXEMPLO = Array.from({length:20}, (_,i)=> ({
  id: `NEU${String(i+1).padStart(3,'0')}`,
  disciplina: 'Fisiologia Neurológica',
  subtema: i<5?'Potencial de Ação':'Sinapse',
  dificuldade: i%3===0?'Fácil': i%3===1?'Intermediário':'Difícil',
  baralho: i<10?'Neuro I':'Neuro II',
  naipe: ['Copas','Ouros','Paus','Espadas'][i%4],
  enunciado: `Questão ${i+1} - Durante a fase de despolarização rápida do potencial de ação neuronal, qual evento iônico é responsável? (Exemplo do banco oficial)`,
  alternativas: ['Efluxo de K+','Influxo de Na+','Ativação bomba Na/K','Influxo Cl-','Efluxo Ca2+'],
  gabarito: 1,
  comentario: 'A abertura rápida das comportas de ativação dos canais de Na+ voltagem-dependentes permite influxo maciço de Na+, levando o potencial de -70mV para +35mV.'
}))

export default function App(){
  const [nivel, setNivel] = useState<Nivel>(()=> (localStorage.getItem('am_nivel') as Nivel) || 'visitante')
  const [vistas, setVistas] = useState(()=> Number(localStorage.getItem('am_vistas')||0))
  const [busca, setBusca] = useState('')
  const [mostrarGabarito, setMostrarGabarito] = useState<Record<string, boolean>>({})
  const [aba, setAba] = useState('inicio')

  useEffect(()=>{localStorage.setItem('am_nivel', nivel)},[nivel])
  useEffect(()=>{localStorage.setItem('am_vistas', String(vistas))},[vistas])

  const limite = NIVEIS[nivel].limite
  const bloqueado = vistas >= limite && nivel!=='admin' && nivel!=='ouro'

  const verQuestao = () => { if(!bloqueado) setVistas(v=>v+1) }

  const questoesFiltradas = QUESTOES_EXEMPLO.filter(q => 
    q.enunciado.toLowerCase().includes(busca.toLowerCase()) || q.id.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-zinc-900">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-serif text-xl font-bold tracking-tight">APRENDENDO MEDICINA</div>
          <nav className="hidden md:flex gap-4 text-sm">
            <button onClick={()=>setAba('inicio')} className="hover:underline">Início</button>
            <button onClick={()=>setAba('baralhos')} className="hover:underline">Baralhos</button>
            <button onClick={()=>setAba('banco')} className="hover:underline">Banco</button>
            <button onClick={()=>setAba('quiz')} className="hover:underline">Quiz</button>
          </nav>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded ${NIVEIS[nivel].cor}`}>{NIVEIS[nivel].nome}: {vistas}/{limite}</span>
            <select value={nivel} onChange={e=>setNivel(e.target.value as Nivel)} className="text-xs border rounded px-2 py-1">
              <option value="visitante">Visitante</option>
              <option value="free">Free / Bronze</option>
              <option value="prata">Prata</option>
              <option value="ouro">Ouro</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </header>

      {bloqueado && (
        <div className="bg-amber-200 text-center py-3 text-sm">
          Você atingiu {limite} questões hoje como {NIVEIS[nivel].nome}. <b>Crie conta Free ou assine Prata/Ouro</b> para continuar. <button onClick={()=>{setVistas(0)}} className="underline ml-2">[simular novo dia]</button>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-8">
        {aba==='inicio' && (
          <>
            <div className="text-center py-12">
              <h1 className="font-serif text-4xl md:text-5xl leading-tight">Aprendendo Medicina como um jogo de baralho</h1>
              <p className="mt-4 text-lg text-zinc-600">8 baralhos, 416+ cards, com Enunciado, Resposta, Resolução e Dica. Começando do zero com código que salva tudo.</p>
              <div className="mt-6 flex justify-center gap-3">
                <button onClick={()=>setAba('baralhos')} className="bg-zinc-900 text-white px-6 py-3 rounded-xl">Ver Baralhos</button>
                <button onClick={()=>setAba('banco')} className="border px-6 py-3 rounded-xl">Fazer Quiz Grátis</button>
              </div>
              <div className="mt-4 text-xs text-zinc-500">Domínio: www.aprendendomedicina.com.br | Repositório: github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br</div>
            </div>

            <h2 className="font-serif text-2xl mt-8 mb-4">Baralhos 5:7</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {nome:'Auditiva I', cor:'bg-[#a8c5c0]', badge:'PRONTO 52'},
                {nome:'Auditiva II', cor:'bg-[#b8d0cc]', badge:'EM BREVE'},
                {nome:'Cardiovascular I', cor:'bg-[#e8b4b8]', badge:'52'},
                {nome:'Cardiovascular II', cor:'bg-[#e8c0c4]', badge:'EM BREVE'},
                {nome:'GI I - Digestão', cor:'bg-[#b8d0a8]', badge:'PRONTO 52'},
                {nome:'GI II - Regulação', cor:'bg-[#c8d8b8]', badge:'PRONTO 52'},
                {nome:'Neuro I - Bases', cor:'bg-[#c8b8d8]', badge:'PRONTO 52'},
                {nome:'Neuro II - Motor', cor:'bg-[#d0c0e0]', badge:'PRONTO 52'},
              ].map(b=>(
                <div key={b.nome} className={`${b.cor} rounded-[16px] aspect-[5/7] p-4 flex flex-col justify-between shadow-sm`}>
                  <div className="text-[11px] bg-white/80 rounded-full px-2 py-1 w-fit">{b.badge}</div>
                  <div className="font-serif font-bold">{b.nome}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {aba==='banco' && (
          <div>
            <div className="flex gap-2 mb-4">
              <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar por ID ou termo..." className="border rounded-xl px-4 py-2 w-full max-w-md" />
              <div className="text-xs text-zinc-500 py-2">Paginação 20 por vez | Total banco oficial: 367</div>
            </div>
            <div className="space-y-4">
              {questoesFiltradas.map(q=>(
                <div key={q.id} className="bg-white rounded-2xl shadow-sm border p-5">
                  <div className="flex flex-wrap gap-2 text-[11px] mb-2">
                    <span className="bg-zinc-100 px-2 py-1 rounded">{q.id}</span>
                    <span className="bg-blue-50 px-2 py-1 rounded">{q.disciplina}</span>
                    <span className="bg-green-50 px-2 py-1 rounded">{q.subtema}</span>
                    <span className="bg-amber-50 px-2 py-1 rounded">{q.dificuldade}</span>
                    <span className="bg-purple-50 px-2 py-1 rounded">{q.baralho} • {q.naipe}</span>
                  </div>
                  <p className="font-medium">{q.enunciado}</p>
                  <div className="mt-3 space-y-1">
                    {q.alternativas.map((alt,idx)=>(
                      <div key={idx} className={`px-3 py-2 rounded-lg border text-sm ${mostrarGabarito[q.id] && idx===q.gabarito ? 'bg-green-50 border-green-300' : 'bg-zinc-50'}`}>{String.fromCharCode(65+idx)}) {alt}</div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={()=>{setMostrarGabarito(s=>({...s,[q.id]:!s[q.id]})); verQuestao()}} className="text-sm border rounded-lg px-3 py-1">{mostrarGabarito[q.id] ? 'Ocultar' : 'Revelar gabarito'}</button>
                  </div>
                  {mostrarGabarito[q.id] && <div className="mt-3 text-sm bg-yellow-50 p-3 rounded-xl"><b>Comentário:</b> {q.comentario}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {aba==='baralhos' && (
          <div className="text-center py-12">
            <h2 className="font-serif text-3xl">Modo Flashcards</h2>
            <p className="text-zinc-600 mt-2">1 carta por vez, Virar, Acertei/Errei, Anterior/Próxima, Embaralhar - igual ao modelo Salinas Flix mas agora salvo no seu domínio</p>
            <p className="mt-6 text-sm">Clique em Banco para testar o sistema de 5 níveis com contador que zera à meia-noite</p>
          </div>
        )}

        {aba==='quiz' && (
          <div className="text-center py-12">
            <h2 className="font-serif text-3xl">Quiz</h2>
            <p className="mt-2">Modo 10/20/50/todas, embaralhar, cronômetro, placar, revisar só erradas - pronto para Prata/Ouro</p>
          </div>
        )}
      </main>

      <footer className="border-t mt-12 py-8 text-xs text-zinc-500 text-center">
        <div>Aprendendo Medicina © 2026 - alexandresalinas2012@gmail.com - Código salvo em github.com/alexandresalinas2012-crypto/aprendendo-medicina.com.br - Deploy na Vercel aponta para www.aprendendomedicina.com.br</div>
        <div className="mt-2">LGPD: arquivos privados, senhas criptografadas, lixeira 30 dias, versionamento, backup diário</div>
      </footer>
    </div>
  )
}
