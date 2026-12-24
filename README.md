# Acervo em Mapas

Guias ilustrados para estudar religiões e tradições culturais.

- **Espiritismo** reúne 200 mapas de ideias, 124 verbetes, 30 casos práticos e sete histórias sobre as cinco obras fundamentais do Espiritismo.
- **Matrizes africanas** reúne 100 leituras sobre cultura, memória e tradições afro-brasileiras.
- **Budismo · Caminhos do despertar** reúne 154 leituras em 14 temas, índice com busca, roteiro de 30 dias e livro em PDF.

A busca compartilhada em `busca.js` consulta os dados dos três guias sob demanda. Os blocos JSON `historias-data` e `budismo-data` também alimentam as respectivas páginas de leitura.

A página inicial fica em `index.html`. Os guias, as fontes, as imagens e os PDFs estão nas pastas `kardec/`, `matrizes/` e `budismo/`.

Para leitura local, execute `python3 -m http.server 8000` na raiz do projeto e abra http://localhost:8000.
