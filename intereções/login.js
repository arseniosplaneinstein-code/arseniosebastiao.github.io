/* ============================================================
   login.js
   Lógica de UI (alternância entrar/registo, mostrar senha) +
   autenticação. Por agora a autenticação é SIMULADA no
   navegador (sem backend). Quando o backend PHP/MySQL estiver
   pronto, troque a função autenticarSimulado() pela chamada
   fetch() comentada em fazerLogin().
   ============================================================ */

const wrapper = document.getElementById('wrapper');

document.getElementById('irRegisto').addEventListener('click', (e) => {
    e.preventDefault();
    wrapper.classList.add('active');
});
document.getElementById('irEntrar').addEventListener('click', (e) => {
    e.preventDefault();
    wrapper.classList.remove('active');
});

document.querySelectorAll('.icon-toggle').forEach(icon => {
    icon.addEventListener('click', () => {
        const input = document.getElementById(icon.dataset.target);
        input.type = input.type === 'password' ? 'text' : 'password';
    });
});

/* ============ CREDENCIAIS DE DEMONSTRAÇÃO (apenas local) ============ */
const CREDENCIAIS_DEMO = {
    admin:     { user:'admin',     pass:'admin123' },
    consultor: { user:'consultor', pass:'consultor123' }
};

function autenticarSimulado(utilizador, senha, perfil) {
    const c = CREDENCIAIS_DEMO[perfil];
    if (c && utilizador === c.user && senha === c.pass) {
        return { sucesso:true, mensagem:'Autenticado com sucesso.' };
    }
    return { sucesso:false, mensagem:'Utilizador ou palavra-passe incorretos.' };
}

/* ============ LOGIN ============ */
const formEntrar = document.getElementById('formEntrar');
const btnEntrar  = document.getElementById('btnEntrar');
const erroEntrar = document.getElementById('erroEntrar');
const erroEntrarTexto = document.getElementById('erroEntrarTexto');

formEntrar.addEventListener('submit', async (e) => {
    e.preventDefault();
    erroEntrar.classList.add('hidden');

    const utilizador = document.getElementById('entrarUser').value.trim();
    const senha      = document.getElementById('entrarPass').value;
    const perfil     = formEntrar.querySelector('input[name="perfil"]:checked').value;

    setLoading(btnEntrar, true);
    await delay(500);

    /* ---------------------------------------------------------
       QUANDO O BACKEND PHP ESTIVER PRONTO, substitua o bloco
       abaixo por algo como:

       const resp = await fetch('../php/autenticar.php', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ utilizador, senha, perfil })
       });
       const resultado = await resp.json();
       --------------------------------------------------------- */
    const resultado = autenticarSimulado(utilizador, senha, perfil);

    setLoading(btnEntrar, false);

    if (resultado.sucesso) {
        sessionStorage.setItem('perfilAtivo', perfil);
        sessionStorage.setItem('utilizadorAtivo', utilizador);
        window.location.href = perfil === 'admin' ? '../html/admin.html' : '../html/tabela.html';
    } else {
        erroEntrarTexto.textContent = resultado.mensagem;
        erroEntrar.classList.remove('hidden');
    }
});

/* ============ REGISTO ============ */
const formRegisto = document.getElementById('formRegisto');
const btnRegisto   = document.getElementById('btnRegisto');
const msgRegisto   = document.getElementById('msgRegisto');

formRegisto.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgRegisto.classList.add('hidden');

    setLoading(btnRegisto, true);
    await delay(600);

    /* ---------------------------------------------------------
       Backend real (PHP) viria aqui, por exemplo:

       const dados = new FormData(formRegisto);
       const resp = await fetch('../php/registar.php', { method:'POST', body: dados });
       const resultado = await resp.json();
       --------------------------------------------------------- */
    const resultado = { sucesso:true, mensagem:'Conta criada. Pode agora entrar no sistema.' };

    setLoading(btnRegisto, false);

    msgRegisto.textContent = resultado.mensagem;
    msgRegisto.classList.remove('hidden');

    if (resultado.sucesso) {
        await delay(1600);
        formRegisto.reset();
        wrapper.classList.remove('active');
    }
});

/* ============ HELPERS ============ */
function setLoading(btn, ativo) {
    btn.disabled = ativo;
    btn.querySelector('.btn-label').classList.toggle('hidden', ativo);
    btn.querySelector('.spinner').classList.toggle('hidden', !ativo);
}
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============ REDE DE CONEXÕES (fundo) ============ */
(function desenharRede() {
    const container = document.getElementById('bgGrid');
    const w = window.innerWidth, h = window.innerHeight;
    const pontos = [];
    const total = 22;

    for (let i = 0; i < total; i++) {
        pontos.push({ x: Math.random() * w, y: Math.random() * h });
    }

    let linhas = '';
    for (let i = 0; i < pontos.length; i++) {
        for (let j = i + 1; j < pontos.length; j++) {
            const dx = pontos[i].x - pontos[j].x;
            const dy = pontos[i].y - pontos[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 220) {
                const op = (1 - dist / 220) * 0.35;
                linhas += `<line x1="${pontos[i].x}" y1="${pontos[i].y}" x2="${pontos[j].x}" y2="${pontos[j].y}" stroke="rgba(59,130,246,${op.toFixed(2)})" stroke-width="1"/>`;
            }
        }
    }
    let circulos = pontos.map(p => `<circle cx="${p.x}" cy="${p.y}" r="2" fill="rgba(96,165,250,0.5)"/>`).join('');

    container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${linhas}${circulos}</svg>`;
})();
