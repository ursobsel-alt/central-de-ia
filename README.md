# Central ECLIPSE — protótipo inicial

Esta é a primeira versão da interface da futura central de comando do projeto ECLIPSE.

## O que já funciona

- Navegação entre Visão geral, Equipe, Tarefas, Projeto, Conexões e Preferências.
- Cadastro de tarefas pela tela Visão geral.
- Salvamento das tarefas no armazenamento local do navegador (`localStorage`).
- Filtros de tarefas, marcação manual como concluída e exclusão.
- Exportação das tarefas para um arquivo JSON.
- Layout responsivo para celular e computador.

## O que ainda não está conectado

- Nenhum agente de IA executa tarefas nesta versão.
- Não há conexão com a Arena API, CrewAI ou GitHub.
- O cadastro de tarefa apenas organiza o pedido localmente; não altera o jogo.
- Não existe sincronização entre dispositivos.

## Como abrir

1. Extraia a pasta `eclipse-ai-control-center`.
2. Abra o arquivo `index.html` em um navegador moderno.
3. Use o menu lateral para navegar.
4. Registre tarefas em **Visão geral → Dar uma ordem**.

Não é necessário instalar programas para testar esta versão.

## Publicar depois no GitHub Pages

Quando o repositório estiver pronto, envie todos os arquivos e pastas mantendo a estrutura. Nas configurações do repositório, abra **Pages**, escolha a branch `main` e a pasta `/ (root)`, e salve. O GitHub Pages publicará esta interface estática. A publicação da interface não ativa os agentes; para isso será necessário construir e hospedar um backend separado.

## Estrutura

```text
index.html
styles.css
app.js
assets/
  eclipse-mark.svg
README.md
```

## Segurança

Não coloque senhas, tokens ou chaves de API nos arquivos do frontend. Quando as integrações forem implementadas, as chaves deverão ficar no servidor, em variáveis de ambiente.
