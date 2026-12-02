
const menuToggle = document.getElementById('menu-toggle');
const menuPrincipal = document.getElementById('menu-principal');

if (menuToggle && menuPrincipal) {
  menuToggle.addEventListener('click', () => {
    const aberto = menuPrincipal.classList.toggle('aberto');
    menuToggle.setAttribute('aria-expanded', String(aberto));
  });
}

const filtroBotao = document.getElementById('filtro-botao');
const filtroMenu = document.getElementById('filtro-menu');

function alternarDropdown(abrir) {
  filtroMenu.classList.toggle('aberto', abrir);
  filtroBotao.setAttribute('aria-expanded', String(abrir));
}

if (filtroBotao && filtroMenu) {
  filtroBotao.addEventListener('click', (evento) => {
    evento.stopPropagation();
    alternarDropdown(!filtroMenu.classList.contains('aberto'));
  });

  document.addEventListener('click', (evento) => {
    if (!filtroMenu.contains(evento.target)) alternarDropdown(false);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') alternarDropdown(false);
  });

  filtroMenu.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-filtro]');
    if (!botao) return;
    const tipo = botao.dataset.filtro;
    document.querySelectorAll('tbody tr').forEach((linha) => {
      linha.hidden = tipo !== 'todos' && linha.dataset.tipo !== tipo;
    });
    filtroBotao.textContent = (tipo === 'todos' ? 'Filtrar por tipo' : 'Tipo: ' + botao.textContent) + ' ▾';
    alternarDropdown(false);
  });
}


const galeria = document.getElementById('galeria');

if (galeria) {
  galeria.addEventListener('click', (evento) => {
    const figura = evento.target.closest('figure');
    if (!figura) return;
    figura.classList.remove('destaque');
    void figura.offsetWidth; 
    figura.classList.add('destaque');
    figura.addEventListener('animationend', () => figura.classList.remove('destaque'), { once: true });
  });
}

const form = document.getElementById('form-contato');

if (form) {
  const sucesso = document.getElementById('sucesso');
  let resetInterno = false;

  function mostrarErro(campo, mensagem) {
    campo.classList.add('campo-invalido');
    campo.setAttribute('aria-invalid', 'true');
    const area = document.getElementById('erro-' + campo.id);
    if (area) area.textContent = mensagem;
  }

  function limparErro(campo) {
    campo.classList.remove('campo-invalido');
    campo.removeAttribute('aria-invalid');
    const area = document.getElementById('erro-' + campo.id);
    if (area) area.textContent = '';
  }

  function validarCampo(campo) {
    const valor = campo.value.trim();
    switch (campo.id) {
      case 'nome':
        if (valor.length < 3) return 'Informe seu nome com pelo menos 3 letras.';
        break;
      case 'email':
        if (!valor.includes('@') || valor.startsWith('@') || valor.endsWith('@')) return 'Digite um e-mail válido, com @.';
        break;
      case 'telefone':
        if (valor && !/^\(\d{2}\) \d{4,5}-\d{4}$/.test(valor)) return 'Use o formato (85) 99999-9999.';
        break;
      case 'senha':
        if (valor.length < 6) return 'A senha precisa ter no mínimo 6 caracteres.';
        break;
      case 'senha2':
        if (valor !== form.elements.senha.value.trim() || valor === '') return 'As senhas não são iguais.';
        break;
      case 'unidade':
        if (valor === '') return 'Escolha uma unidade.';
        break;
      case 'aceito':
        if (!campo.checked) return 'É necessário aceitar para continuar.';
        break;
    }
    return '';
  }

  const camposValidados = ['nome', 'email', 'telefone', 'senha', 'senha2', 'unidade', 'aceito']
    .map((id) => document.getElementById(id));

  camposValidados.forEach((campo) => {
    campo.addEventListener('blur', () => {
      const erro = validarCampo(campo);
      erro ? mostrarErro(campo, erro) : limparErro(campo);
    });
    campo.addEventListener('input', () => {
      if (campo.classList.contains('campo-invalido') && !validarCampo(campo)) limparErro(campo);
    });
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    sucesso.classList.remove('visivel');

    camposValidados.forEach((campo) => {
      if (typeof campo.value === 'string' && campo.type !== 'checkbox') campo.value = campo.value.trim();
    });

    let primeiroInvalido = null;
    camposValidados.forEach((campo) => {
      const erro = validarCampo(campo);
      if (erro) {
        mostrarErro(campo, erro);
        if (!primeiroInvalido) primeiroInvalido = campo;
      } else {
        limparErro(campo);
      }
    });

    if (primeiroInvalido) {
      primeiroInvalido.focus();
      return;
    }

    const nome = form.elements.nome.value.split(' ')[0];
    sucesso.textContent = 'Cadastro enviado com sucesso, ' + nome + '! Em breve você recebe novidades do Delirius\'Esp.';
    sucesso.classList.add('visivel');
    resetInterno = true;
    form.reset();
  });

  form.addEventListener('reset', (evento) => {
    if (resetInterno) {
      resetInterno = false;
      return;
    }
    if (!window.confirm('Tem certeza que deseja limpar todos os campos?')) {
      evento.preventDefault();
      return;
    }
    camposValidados.forEach(limparErro);
    sucesso.classList.remove('visivel');
  });
}
