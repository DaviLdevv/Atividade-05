let editMode = false;
let currentEditId = null;

const produtoForm = document.getElementById('produto-form');
const produtosContainer = document.getElementById('produtos-container');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const imagemInput = document.getElementById('imagem');

document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
    
    produtoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await salvarProduto();
    });
    
    cancelBtn.addEventListener('click', cancelarEdicao);
    
    // Preview da imagem
    imagemInput.addEventListener('input', atualizarPreviewImagem);
});

async function carregarProdutos() {
    try {
        const response = await fetch('/produtos');
        const produtos = await response.json();
        
        exibirProdutos(produtos);
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        alert('Erro ao carregar produtos. Verifique se o servidor está rodando.');
    }
}

function exibirProdutos(produtos) {
    if (produtos.length === 0) {
        produtosContainer.innerHTML = '<div class="empty-message">Nenhum produto cadastrado</div>';
        return;
    }
    
    produtosContainer.innerHTML = produtos.map(produto => `
        <div class="product-card">
            <img src="${produto.imagem}" alt="${produto.nome}" class="product-image" 
                 onerror="this.src='https://picsum.photos/300/200?random=${produto.id}'">
            <div class="product-info">
                <h3 class="product-name">${produto.nome}</h3>
                <div class="product-price">R$ ${parseFloat(produto.preco).toFixed(2)}</div>
                <p class="product-description">${produto.descricao}</p>
                <div class="product-actions">
                    <button class="btn-edit" onclick="editarProduto(${produto.id}, '${produto.nome.replace(/'/g, "\\'")}', ${produto.preco}, '${produto.descricao.replace(/'/g, "\\'")}', '${produto.imagem}')">
                        Editar
                    </button>
                    <button class="btn-delete" onclick="excluirProduto(${produto.id})">
                        Excluir
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function salvarProduto() {
    const nome = document.getElementById('nome').value;
    const preco = parseFloat(document.getElementById('preco').value);
    const descricao = document.getElementById('descricao').value;
    const imagem = document.getElementById('imagem').value;
    
    if (!nome || isNaN(preco) || !descricao || !imagem) {
        alert('Por favor, preencha todos os campos corretamente.');
        return;
    }
    
    if (preco < 0) {
        alert('O preço não pode ser negativo.');
        return;
    }
    
    try {
        if (editMode) {
            await fetch(`/produtos/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nome, preco, descricao, imagem })
            });
            
            alert('Produto atualizado com sucesso!');
        } else {
            await fetch('/produtos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nome, preco, descricao, imagem })
            });
            
            alert('Produto adicionado com sucesso!');
        }
        
        produtoForm.reset();
        cancelarEdicao();
        carregarProdutos();
        limparPreviewImagem();
    } catch (error) {
        console.error('Erro ao salvar produto:', error);
        alert('Erro ao salvar produto. Verifique se o servidor está rodando.');
    }
}

function editarProduto(id, nome, preco, descricao, imagem) {
    editMode = true;
    currentEditId = id;
    
    document.getElementById('produto-id').value = id;
    document.getElementById('nome').value = nome;
    document.getElementById('preco').value = preco;
    document.getElementById('descricao').value = descricao;
    document.getElementById('imagem').value = imagem;
    
    formTitle.textContent = 'Editar Produto';
    submitBtn.textContent = 'Atualizar Produto';
    cancelBtn.style.display = 'inline-block';
    
    atualizarPreviewImagem();
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

async function excluirProduto(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }
    
    try {
        const response = await fetch(`/produtos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Produto excluído com sucesso!');
            carregarProdutos();
        } else {
            const error = await response.json();
            alert(`Erro ao excluir produto: ${error.error}`);
        }
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        alert('Erro ao excluir produto. Verifique se o servidor está rodando.');
    }
}

function cancelarEdicao() {
    editMode = false;
    currentEditId = null;
    
    produtoForm.reset();
    document.getElementById('produto-id').value = '';
    
    formTitle.textContent = 'Adicionar Produto';
    submitBtn.textContent = 'Adicionar Produto';
    cancelBtn.style.display = 'none';
    
    limparPreviewImagem();
}

function atualizarPreviewImagem() {
    const imagemUrl = imagemInput.value;
    let previewContainer = document.getElementById('image-preview');
    
    if (!previewContainer) {
        previewContainer = document.createElement('div');
        previewContainer.id = 'image-preview';
        previewContainer.className = 'image-preview';
        imagemInput.parentNode.appendChild(previewContainer);
    }
    
    if (imagemUrl) {
        previewContainer.innerHTML = `<img src="${imagemUrl}" alt="Preview" class="preview-image" onerror="this.style.display='none'">`;
    } else {
        previewContainer.innerHTML = '';
    }
}

function limparPreviewImagem() {
    const previewContainer = document.getElementById('image-preview');
    if (previewContainer) {
        previewContainer.innerHTML = '';
    }
}