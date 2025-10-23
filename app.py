from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)

def init_db():
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            preco REAL NOT NULL,
            descricao TEXT NOT NULL,
            imagem TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/produtos', methods=['GET'])
def get_produtos():
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM produtos')
    produtos = cursor.fetchall()
    conn.close()
    
    produtos_list = []
    for produto in produtos:
        produtos_list.append({
            'id': produto[0],
            'nome': produto[1],
            'preco': produto[2],
            'descricao': produto[3],
            'imagem': produto[4]
        })
    
    return jsonify(produtos_list)

@app.route('/produtos', methods=['POST'])
def add_produto():
    data = request.get_json()
    nome = data.get('nome')
    preco = data.get('preco')
    descricao = data.get('descricao')
    imagem = data.get('imagem')
    
    if not nome or preco is None or not descricao or not imagem:
        return jsonify({'error': 'Todos os campos são obrigatórios'}), 400
    
    try:
        preco = float(preco)
    except ValueError:
        return jsonify({'error': 'Preço deve ser um número válido'}), 400
    
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('INSERT INTO produtos (nome, preco, descricao, imagem) VALUES (?, ?, ?, ?)', 
                   (nome, preco, descricao, imagem))
    conn.commit()
    produto_id = cursor.lastrowid
    conn.close()
    
    return jsonify({
        'id': produto_id,
        'nome': nome,
        'preco': preco,
        'descricao': descricao,
        'imagem': imagem
    }), 201

@app.route('/produtos/<int:id>', methods=['PUT'])
def update_produto(id):
    data = request.get_json()
    nome = data.get('nome')
    preco = data.get('preco')
    descricao = data.get('descricao')
    imagem = data.get('imagem')
    
    if not nome or preco is None or not descricao or not imagem:
        return jsonify({'error': 'Todos os campos são obrigatórios'}), 400
    
    try:
        preco = float(preco)
    except ValueError:
        return jsonify({'error': 'Preço deve ser um número válido'}), 400
    
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('UPDATE produtos SET nome = ?, preco = ?, descricao = ?, imagem = ? WHERE id = ?', 
                   (nome, preco, descricao, imagem, id))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Produto não encontrado'}), 404
    
    conn.close()
    return jsonify({
        'id': id,
        'nome': nome,
        'preco': preco,
        'descricao': descricao,
        'imagem': imagem
    })

@app.route('/produtos/<int:id>', methods=['DELETE'])
def delete_produto(id):
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('DELETE FROM produtos WHERE id = ?', (id,))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Produto não encontrado'}), 404
    
    conn.close()
    return jsonify({'message': 'Produto excluído com sucesso'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)