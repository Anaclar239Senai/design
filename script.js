const telefone = document.getElementById('telefone');
const documento = document.getElementById('documento');
const tipoPessoa = document.getElementById('tipoPessoa');
const cep = document.getElementById('cep');
const cidade = document.getElementById('cidade');

/* =========================================================
   BLOQUEAR LETRAS
========================================================= */

function permitirSomenteNumeros(input) {

    // Impede letras digitadas
    input.addEventListener('keypress', (e) => {

        if (!/[0-9]/.test(e.key)) {
            e.preventDefault();
        }

    });

    // Impede colar letras
    input.addEventListener('paste', (e) => {

        const texto = (e.clipboardData || window.clipboardData).getData('text');

        if (/\D/.test(texto)) {
            e.preventDefault();
        }

    });
}

// Aplica aos campos
permitirSomenteNumeros(telefone);
permitirSomenteNumeros(documento);
permitirSomenteNumeros(cep);

/* =========================================================
   TELEFONE
========================================================= */

telefone.addEventListener('input', (e) => {

    let v = e.target.value.replace(/\D/g, '');

    // (00)
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');

    // 00000-0000
    v = v.replace(/(\d{5})(\d)/, '$1-$2');

    e.target.value = v.substring(0, 15);

    validarInput(telefone);
});

/* =========================================================
   CEP
========================================================= */

// BLOQUEIA LETRAS NO CEP
cep.addEventListener('keypress', (e) => {

    // Permite apenas números
    if (!/[0-9]/.test(e.key)) {
        e.preventDefault();
    }
});

// MÁSCARA DO CEP
cep.addEventListener('input', (e) => {

    // Remove tudo que não for número
    let v = e.target.value.replace(/\D/g, '');

    // Limita a 8 números
    v = v.substring(0, 8);

    // Adiciona hífen automaticamente
    if (v.length > 5) {
        v = v.slice(0, 5) + '-' + v.slice(5);
    }

    // Atualiza campo
    e.target.value = v;

    validarInput(cep);
});

/* =========================================================
   CPF / CNPJ
========================================================= */

documento.addEventListener('input', (e) => {

    let v = e.target.value.replace(/\D/g, '');

    if (tipoPessoa.value === 'cpf') {

        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');

        e.target.value = v.substring(0, 14);

    } else if (tipoPessoa.value === 'cnpj') {

        v = v.replace(/^(\d{2})(\d)/, '$1.$2');
        v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
        v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
        v = v.replace(/(\d{4})(\d)/, '$1-$2');

        e.target.value = v.substring(0, 18);
    }

    validarInput(documento);
});

/* =========================================================
   ALTERAR CPF / CNPJ
========================================================= */

tipoPessoa.addEventListener('change', () => {

    documento.value = '';
    documento.disabled = !tipoPessoa.value;

    if (tipoPessoa.value === 'cpf') {

        documento.placeholder = '000.000.000-00';
        documento.maxLength = 14;

    } else if (tipoPessoa.value === 'cnpj') {

        documento.placeholder = '00.000.000/0000-00';
        documento.maxLength = 18;
    }

    validarInput(documento);
});

/* =========================================================
   BUSCA CEP
========================================================= */

cep.addEventListener('blur', async () => {

    const valorCep = cep.value.replace(/\D/g, '');

    if (valorCep.length !== 8) {
        validarInput(cep);
        return;
    }

    try {

        const response = await fetch(
            `https://viacep.com.br/ws/${valorCep}/json/`
        );

        const data = await response.json();

        if (!data.erro) {

            cidade.value = `${data.localidade} - ${data.uf}`;

        } else {

            alert('CEP não encontrado.');
            cidade.value = '';
        }

    } catch (error) {

        console.error('Erro ao buscar CEP:', error);

    }

    validarInput(cidade);
    validarInput(cep);
});

/* =========================================================
   VALIDAÇÃO VISUAL
========================================================= */

function validarInput(input) {

    const parent = input.parentElement;
    const icon = parent.querySelector('.status-icon');

    if (!icon) return;

    if (input.value.trim() === '') {

        parent.classList.remove('success');
        parent.classList.remove('error');

        icon.innerHTML = '';

        return;
    }

    let isValid = input.checkValidity();

    // CEP
    if (input.id === 'cep' && input.value.length !== 9) {
        isValid = false;
    }

    // Telefone
    if (input.id === 'telefone' && input.value.length !== 15) {
        isValid = false;
    }

    // Documento
    if (input.id === 'documento') {

        if (
            tipoPessoa.value === 'cpf' &&
            input.value.length !== 14
        ) {
            isValid = false;
        }

        if (
            tipoPessoa.value === 'cnpj' &&
            input.value.length !== 18
        ) {
            isValid = false;
        }
    }

    if (isValid) {

        parent.classList.add('success');
        parent.classList.remove('error');

        icon.innerHTML = '✔';

    } else {

        parent.classList.add('error');
        parent.classList.remove('success');

        icon.innerHTML = '✖';
    }
}

/* =========================================================
   EVENTOS GERAIS
========================================================= */

document.querySelectorAll('input, select, textarea')
.forEach((input) => {

    input.addEventListener('input', () => {
        validarInput(input);
    });

    input.addEventListener('blur', () => {
        validarInput(input);
    });

});