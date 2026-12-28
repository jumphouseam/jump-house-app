import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const CONTATO = 'jumphouseam@gmail.com';
const TEXTOS = {
  termos: {
    titulo: 'Termos de uso',
    blocos: [
      ['O que é o app', 'O app da Jump House é da rede de jovens do MIR Sede, em Manaus. Nele você acompanha sua equipe, faz check-in, lê o devocional e soma pontos no Acamp Games. O uso é gratuito.'],
      ['Sua conta', 'Você entra com o seu e-mail e um código. Use os seus dados verdadeiros e não passe o seu código pra ninguém.'],
      ['Se você tem menos de 18 anos', 'O app é pra quem tem 12 anos ou mais. De 12 a 17, leia estes termos com seu pai, sua mãe ou seu responsável, que também precisa autorizar. A conta abre na hora, e o responsável tem 7 dias pra assinar pelo link que você manda. Sem a assinatura nesse prazo, a conta fica bloqueada até ele autorizar.'],
      ['Seus dados e a LGPD', 'Os seus dados são tratados conforme a LGPD (Lei nº 13.709/2018). A Política de privacidade explica o que a gente guarda, pra quê e quais são os seus direitos. Pra usar o app, é preciso aceitar os termos e dar as autorizações do cadastro.'],
      ['Pontos e prêmios', 'Os pontos valem só dentro da Jump House e não podem ser trocados por dinheiro. A liderança pode corrigir pontos lançados errado e tirar pontos ganhos com check-in ou informação falsa.'],
      ['Respeito', 'Não use o app pra ofender, enganar ou se passar por outra pessoa. A liderança pode bloquear a conta de quem fizer isso.'],
      ['Mudanças', 'O app ainda está na primeira fase e pode mudar. Esta é a primeira versão dos termos. Quando ela for atualizada, o texto novo fica disponível aqui.'],
      ['Fale com a gente', `Dúvidas, problemas ou pedidos: ${CONTATO}`],
    ],
  },
  privacidade: {
    titulo: 'Política de privacidade',
    blocos: [
      ['LGPD', `Esta política segue a Lei Geral de Proteção de Dados Pessoais, a LGPD (Lei nº 13.709, de 14 de agosto de 2018). Quem responde pelos dados é a liderança da rede de jovens Jump House, do MIR Sede, em Manaus. O contato pra qualquer assunto de dados é ${CONTATO}.`],
      ['Por que a gente pode usar os seus dados', 'Porque você autoriza. A autorização é dada no cadastro, em três itens separados: os termos, os dados da sua caminhada na igreja e a selfie com a localização no check-in. Os três são condição pra usar o app. Se você tem menos de 18 anos, o seu responsável também precisa autorizar, em até 7 dias depois do cadastro. Sem isso, a conta fica bloqueada.'],
      ['O que a gente guarda', 'Nome, e-mail, WhatsApp, data de nascimento, sexo, bairro, equipe e quem te convidou. Também a foto do cadastro, o seu avatar, os seus pontos e as respostas do devocional. Se você tem menos de 18 anos, o nome e o telefone do responsável. Se você ou o seu responsável concordar, uma marca de inclusão, que vale ponto pra equipe: ela não diz qual é a condição e só os administradores gerais veem. Também a sua assinatura dos termos, com data e hora, e o identificador do aparelho, se você ligar os avisos.'],
      ['Sobre a sua caminhada na igreja', 'A gente pergunta se você está em uma célula, quem é o seu líder, se já fez o New Life e o Full e se você é líder. Isso mostra a sua fé, e a LGPD trata como dado sensível, por isso pede uma autorização só pra isso. Usamos só pra acompanhar você na rede.'],
      ['Localização e selfie no check-in', 'Na hora do check-in, o app pega a sua localização e uma selfie pra confirmar que você está no lugar. Ele não acompanha a sua localização fora desse momento.'],
      ['Quem vê o quê', 'Quem tem conta no app pode ver seu nome, bairro, equipe, avatar, pontos e de onde eles vieram, e se você é líder de célula. Os squads em que você serve e as suas medalhas também podem aparecer no seu perfil. Quem é da administração pode colocar uma foto, que aparece pra todos. No seu aniversário, aparece que é o seu dia. As selfies, o WhatsApp, o sexo, a localização e as respostas do devocional ficam só pra você e pra administração da Jump House.'],
      ['Mensagens do SAC', 'O SAC é anônimo. A mensagem é enviada sem o seu login, e a gente não guarda nome, equipe, telefone nem e-mail junto com ela. Quem lê é só a equipe do SAC, formada por pastores e por pessoas autorizadas da liderança da Jump House. Se você escrever o seu nome no texto, eles vão ver. Os servidores que hospedam o app podem manter por um tempo registros técnicos de acesso, como o endereço de internet, e a gente não usa isso pra descobrir quem escreveu. Você pode apagar a conversa quando quiser.'],
      ['Pra que a gente usa', 'Pra criar a sua conta, contar presença e pontos, mandar avisos da rede e cuidar de quem participa.'],
      ['Onde os dados ficam', 'O app usa serviços de outras empresas: o Supabase guarda os dados em servidores nos Estados Unidos, o Brevo envia os e-mails, o GitHub hospeda as páginas e o Google fornece as letras usadas nas telas.'],
      ['Por quanto tempo', 'Os dados ficam guardados enquanto você tiver conta. Se você pedir pra apagar, a gente apaga, menos o que a lei obrigar a guardar.'],
      ['Seus direitos na LGPD', `Você pode pedir, de graça: confirmar se temos dados seus, ver, corrigir ou apagar, levar pra outro serviço, saber com quem foram compartilhados e retirar a sua autorização. É só escrever pra ${CONTATO}. Se você tem menos de 18 anos, o seu responsável também pode pedir. Retirando a autorização, a conta deixa de funcionar. Se achar que a gente não respeitou os seus direitos, você pode reclamar na Autoridade Nacional de Proteção de Dados (ANPD).`],
      ['Mudanças', 'Esta é a primeira versão da política. Quando ela for atualizada, o texto novo fica disponível aqui.'],
    ],
  },
};

function Folha({ inicial, fechar }) {
  const [aba, setAba] = useState(inicial); const t = TEXTOS[aba];
  useEffect(() => {
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const esc = (e) => e.key === 'Escape' && fechar(); window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', esc); };
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t.titulo} style={{ position: 'fixed', inset: 0, zIndex: 200, background: '#160830', color: '#fff', display: 'flex', flexDirection: 'column', padding: 'calc(env(safe-area-inset-top) + 16px) 20px calc(env(safe-area-inset-bottom) + 16px)' }}>
      <div style={{ width: '100%', maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 14 }}>
        <div className="row">
          <button className={'chip' + (aba === 'termos' ? ' on' : '')} style={{ flex: 1 }} onClick={() => setAba('termos')}>Termos</button>
          <button className={'chip' + (aba === 'privacidade' ? ' on' : '')} style={{ flex: 1 }} onClick={() => setAba('privacidade')}>Privacidade</button>
        </div>
        <div key={aba} style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <h1 className="h1" style={{ fontSize: 24, margin: '6px 0 4px' }}>{t.titulo}</h1>
          <p className="muted" style={{ margin: '0 0 16px', fontSize: 14 }}>Versão de 26/12/2026</p>
          {t.blocos.map(([h, p]) => <section key={h} style={{ marginBottom: 18 }}><h2 style={{ fontSize: 17, margin: '0 0 6px', color: '#F5F04E' }}>{h}</h2><p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: '#F1E9FF', overflowWrap: 'anywhere' }}>{p}</p></section>)}
        </div>
        <button className="btn" onClick={fechar}>VOLTAR</button>
      </div>
    </div>, document.body);
}

// Links "Termos de uso" e "Política de privacidade" que abrem o texto por cima, sem perder o cadastro
export default function LinksTermos({ meio = ' e a ' }) {
  const [aberto, setAberto] = useState(null);
  const L = ({ k, children }) => <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAberto(k); }} style={{ background: 'none', border: 0, padding: '6px 0', margin: 0, font: 'inherit', fontWeight: 800, color: '#F5F04E', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>{children}</button>;
  return <><L k="termos">Termos de uso</L>{meio}<L k="privacidade">Política de privacidade</L>{aberto && <Folha inicial={aberto} fechar={() => setAberto(null)} />}</>;
}
