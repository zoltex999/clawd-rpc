<div align="center">

<a href="../../README.md"><img src="../languages/en.svg" width="10.61%" alt="English"></a><a href="fr.md"><img src="../languages/fr.svg" width="11.23%" alt="Français"></a><a href="de.md"><img src="../languages/de.svg" width="11.14%" alt="Deutsch"></a><a href="es.md"><img src="../languages/es.svg" width="10.97%" alt="Español"></a><a href="it.md"><img src="../languages/it.svg" width="10.7%" alt="Italiano"></a><a href="ru.md"><img src="../languages/ru.svg" width="11.32%" alt="Русский"></a><a href="nl.md"><img src="../languages/nl.svg" width="13.57%" alt="Nederlands"></a><a href="pl.md"><img src="../languages/pl.svg" width="9.62%" alt="Polski"></a><a href="ja.md"><img src="../languages/ja.svg" width="9.8%" alt="日本語"></a>

<br>

<img src="../icon.svg" width="96" alt="Ícone do Clawd RPC">

# Clawd RPC

**A atividade do Claude Code no Discord para macOS, Windows e Linux**

Mostra o projeto, a ação atual, o modelo e o tempo decorrido, e acompanha cada sessão em direto. Sem servidor nem token do Discord: tudo acontece no computador.

![Version](https://img.shields.io/badge/version-1.13.0-D97757)
![macOS 14+](https://img.shields.io/badge/macOS-14%2B-000000?logo=apple&logoColor=white)
![Windows 10+](https://img.shields.io/badge/Windows-10%2B-0078D4)
![Linux](https://img.shields.io/badge/Linux-beta-FCC624?logo=linux&logoColor=black)
![Rust](https://img.shields.io/badge/Rust-2024-B7410E?logo=rust&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
[![License](https://img.shields.io/badge/license-PolyForm%20NC-lightgrey)](../../LICENSE.md)

<br>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/mac-pt.svg" height="46" alt="Instalar no Mac"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/windows-pt.svg" height="46" alt="Instalar no Windows"></a>
<a href="https://github.com/zoltex999/clawd-rpc/releases/latest"><img src="../buttons/linux-pt.svg" height="46" alt="Instalar no Linux"></a>
<br><br>

<img src="../screenshots/pt.webp" width="100%" alt="A janela do Clawd RPC: pré-visualização do cartão do Discord e definições à esquerda, galeria de GIF do Clawd à direita">

</div>

---

## Funcionalidades

<table>
<tr><td width="56" align="center"><img src="../icons/library.svg" width="32" alt=""></td><td><b>65 GIF do Clawd</b><br>Pintura rupestre, remendo bordado, lã tricotada, fogueira… A pesquisa encontra um GIF pelo nome.</td></tr>
<tr><td width="56" align="center"><img src="../icons/card.svg" width="32" alt=""></td><td><b>Cartão à escolha</b><br>Projeto, ação atual, modelo e tempo decorrido mostram-se ou escondem-se um a um, com uma pré-visualização fiel antes do envio.</td></tr>
<tr><td width="56" align="center"><img src="../icons/sessions.svg" width="32" alt=""></td><td><b>Sessão à escolha</b><br>O cartão segue a sessão mais recente ou a escolhida na app. Também pode mostrar quantas estão abertas.</td></tr>
<tr><td width="56" align="center"><img src="../icons/activity.svg" width="32" alt=""></td><td><b>Tipo de atividade</b><br>Joga, Ouve ou Vê, com os mesmos ícones do Discord no Mac.</td></tr>
<tr><td width="56" align="center"><img src="../icons/link.svg" width="32" alt=""></td><td><b>Botões</b><br>Até dois botões com um texto e uma ligação. O Discord só os mostra às outras pessoas, nunca a quem os define.</td></tr>
<tr><td width="56" align="center"><img src="../icons/random.svg" width="32" alt=""></td><td><b>GIF aleatório</b><br>O GIF muda a cada sessão do Claude Code, ou a cada 5, 15 ou 30 minutos, entre toda a galeria ou uma playlist.</td></tr>
<tr><td width="56" align="center"><img src="../icons/pause.svg" width="32" alt=""></td><td><b>Pausa auto</b><br>O cartão desaparece após 5, 15 ou 30 minutos sem atividade e volta com a ação seguinte.</td></tr>
<tr><td width="56" align="center"><img src="../icons/hidden.svg" width="32" alt=""></td><td><b>Projetos ocultos</b><br>O nome de um projeto pode ser substituído por «Projeto privado», subpastas incluídas.</td></tr>
<tr><td width="56" align="center"><img src="../icons/compact.svg" width="32" alt=""></td><td><b>App reduzida</b><br>Uma pequena janela de uma coluna, com os GIF numa faixa. A app também pode abrir ao iniciar o sistema.</td></tr>
<tr><td width="56" align="center"><img src="../icons/globe.svg" width="32" alt=""></td><td><b>Dez línguas</b><br>Inglês, francês, alemão, espanhol, italiano, português, russo, neerlandês, polaco e japonês.</td></tr>
</table>

## Privacidade

<img src="../icons/lock.svg" width="32" alt="" align="left">

Sem servidor, sem publicidade e sem telemetria. As mensagens, o conteúdo das ferramentas e as respostas do Claude nunca são transmitidos, guardados nem mostrados. O único pedido de rede carrega os GIF a partir de zoltex.dev; o cartão passa pela app do Discord aberta no computador. As definições ficam em `~/.clawd-rp`.

## Instalação

São necessários o Discord e o Claude Code. O instalador traz tudo o resto, sem direitos de administrador: a app, a ferramenta, a sua própria cópia do Node.js e, no Windows, o WebView2 se faltar.

**macOS** (chip da Apple): transferir [Clawd-RPC-Installer-Mac.zip](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Mac.zip), descomprimi-lo, abrir `Clawd RPC Installer` e clicar em Instalar. A app vai para Aplicações.

**Windows**: transferir [Clawd-RPC-Installer-Windows.exe](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Windows.exe), abri-lo e clicar em Instalar. A app aparece no menu Iniciar.

**Linux** (beta, Intel ou AMD de 64 bits): transferir [Clawd-RPC-Installer-Linux.tar.gz](https://github.com/zoltex999/clawd-rpc/releases/latest/download/Clawd-RPC-Installer-Linux.tar.gz), descomprimi-lo, executar `./install.sh` num terminal aberto nessa pasta e clicar em Instalar. É necessário o WebKitGTK 4.1: se faltar, o script indica o comando que o adiciona. A app aparece no menu de aplicações.

O instalador não está assinado. Se o Windows avisar, clicar em «Mais informações» e depois em «Executar mesmo assim». Se o macOS o bloquear, permiti-lo nas Definições do Sistema, «Privacidade e segurança».

A instalação acrescenta os seus hooks a `~/.claude/settings.json` depois de fazer uma cópia, e cria o comando `clawd-rp`. Uma nova versão instala-se por cima da anterior sem perder as definições. A app nunca se atualiza sozinha.

Se o cartão não aparecer, ativar a partilha da atividade nas definições do Discord e depois consultar `clawd-rp status`.

## Comandos

| Comando | Efeito |
| --- | --- |
| `clawd-rp gif` | abre a galeria no navegador |
| `clawd-rp gif <id>` | escolhe um GIF |
| `clawd-rp hide [pasta]` | oculta o nome de um projeto |
| `clawd-rp show [pasta]` | volta a mostrar esse nome |
| `clawd-rp status` | mostra o estado do Discord, das sessões e do cartão |
| `clawd-rp stop` | apaga o cartão até à próxima ação do Claude Code |
| `clawd-rp uninstall` | remove a ferramenta e os seus hooks, mantém as definições |

Para remover tudo, clicar em «Desinstalar» nas definições da app. A app, o comando, os hooks e a cópia do Node.js são removidos; as definições ficam em `~/.clawd-rp`. `clawd-rp uninstall` faz o mesmo a partir de um terminal, exceto para a app.

## Compilação

Requisitos: macOS 14, Windows 10 ou um Linux recente com `libwebkit2gtk-4.1-dev`, Node.js 22 e Rust.

```sh
app/build-installer.sh        # macOS
app/build-installer-linux.sh  # Linux
```

```powershell
powershell -ExecutionPolicy Bypass -File app\build-installer.ps1
```

O resultado está em `app/target`. `app/build.sh` e `app/build.ps1` compilam apenas a app; a ferramenta instala-se então com `node bin/clawd-rp.js install --app-id <id>`.

```sh
node --test
cargo test --manifest-path app/Cargo.toml
```

Os testes usam um Discord falso e uma pasta pessoal temporária: não tocam no Discord nem nas definições. `src` e `bin` contêm a ferramenta, `app` contém a app e `shared` contém os GIF, os textos e o tipo de letra usados por ambas. O GitHub Actions repete os testes no Windows e no Linux e compila lá a app; [as diferenças entre os três sistemas](../systems.md) são descritas à parte (em inglês).

## Tecnologias

Rust, tao, wry, Node.js sem dependências, hooks do Claude Code, Discord IPC.

## Licenças

Código-fonte sob [PolyForm Noncommercial 1.0.0](../../LICENSE.md): utilização, modificação e redistribuição livres, exceto qualquer uso comercial. Copyright Zoltex.

Tipos de letra [SN Pro, Hanken Grotesk e Overpass Mono](../../licenses/fonts.txt) sob SIL Open Font License 1.1. Ícones de reserva [Material Design](../../licenses/material-icons.txt) sob licença Apache 2.0. A app e o instalador contêm [bibliotecas Rust](../../licenses/rust.txt), cada uma com a sua própria licença. Os ícones do Discord não estão neste repositório: a app lê-os na cache do Discord no Mac e mostra os ícones de reserva no Windows e no Linux.

Clawd e Claude pertencem à Anthropic. Os GIF e o ícone são criações de fã não oficiais, que a licença do código não abrange. A ideia de seis GIF vem de [Claude-Mascot-Style-Gallery](https://github.com/henrik-thevibe/Claude-Mascot-Style-Gallery). Discord é uma marca da Discord Inc. Este projeto não tem qualquer ligação à Anthropic nem ao Discord.
