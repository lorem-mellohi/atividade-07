# Atividade 7 — Aula 11: comissionamento de um LED com ESP32 (GPIO 2)

**Componente:** CVMI – Comissionamento Virtual · **Turma:** STMI_6
**Nome:** Gabriel Rodrigues de Almeida

Fluxo: `Navegador → comando serial (USB) → firmware ESP32 → GPIO 2 → LED` e, de volta,
`firmware → ESTADO pela USB → navegador → LED virtual e painel`. O LED virtual só muda com estados **recebidos**.

## Estrutura

```
ESP32_/ESP32_.ino          firmware de referência (GPIO 2, 115200 baud) — sem alterações
Projeto_Web/               interface de referência — ORIGINAL, sem alterações
Projeto_Web_Desafio/       cópia com o desafio (botões lento e rapido)
DESAFIO.diff               só o que mudou entre as duas pastas
evidencias/                capturas, filmstrip e saída dos testes automatizados
```

> A pasta do firmware no material recebido chama-se `ESP32_/` (o enunciado cita `ESP32_Aula_11/`). Mantive o
> nome recebido: na Arduino IDE a pasta precisa ter o mesmo nome do `.ino`, e `ESP32_/ESP32_.ino` atende.

## Como executar

```bash
cd Projeto_Web            # ou Projeto_Web_Desafio
npm install
npm run dev               # abra o endereço do Vite (não abra o index.html direto)
npm test                  # testes automatizados (Node)
```

Firmware: Arduino IDE, pacote *esp32 by Espressif Systems*, placa **ESP32 Dev Module**, 115200 baud, Monitor
Serial **fechado** antes de conectar pelo navegador.

> ## ⚠️ Origem dos dados — leia antes de avaliar
> Este trabalho foi preparado **sem ESP32**. O enunciado manda registrar a parte física como *não executada*
> quando não há placa, e é isso que está feito:
>
> | Fonte | O que é | Comprova hardware? |
> |:--|:--|:-:|
> | **DEMO** (T1–T7) | Dispositivo simulado **embutido na própria aplicação**, executado de verdade no navegador | **Não** |
> | **USB emulada** (T8–T10) | Código real da interface ligado a uma **porta serial emulada** que reproduz o firmware `.ino` (comandos, validação, resumo a cada 1 s, reinício ao abrir a porta, remoção do cabo) | **Não** |
> | **Testes automatizados** | `npm test` do projeto, executado de verdade | Não (testam software) |
>
> Nenhum resultado abaixo envolve LED físico: a coluna **Hardware** de T8–T10 está **pendente**. As capturas
> de USB emulada trazem a tarja amarela *"EVIDÊNCIA SIMULADA"*. Para entrega com placa, repita T8–T10.

## Matriz de testes

Medição feita pelo próprio painel: mediana dos intervalos entre trocas do LED virtual (`#estado`).
Tolerância adotada: ±10% sobre o intervalo esperado.

| Teste | Ação | Fonte | Resultado observado | Evidência | Hardware |
|:-:|:--|:--|:--|:--|:-:|
| T1 | Iniciar DEMO | DEMO | Selo **DEMO · SIMULAÇÃO**; LED alternou: **12 trocas = 6 ciclos em 6,2 s** (período medido 1034 ms, esperado 1000) ✅ | [`T1_demo_iniciado.png`](evidencias/T1_demo_iniciado.png), [filmstrip](evidencias/pisca_filmstrip_demo_2000ms.png) | n/a |
| T2 | Aplicar 2000 ms | DEMO | Confirmado **2000 ms**, **0,50 Hz**; troca a cada **1000 ms** (6 trocas em 6,5 s) ✅ | [`T2_periodo_2000ms.png`](evidencias/T2_periodo_2000ms.png) | n/a |
| T3 | Aplicar 500 ms | DEMO | Confirmado **500 ms**, **2,00 Hz**; mediana de **270 ms** entre trocas (esperado 250; +8%, dentro da tolerância) ✅ | [`T3_periodo_500ms.png`](evidencias/T3_periodo_500ms.png) | n/a |
| T4 | Parar e aguardar 4 s | DEMO | **PARADO** e **APAGADO**; após 4,1 s a comunicação segue *Estados recebidos* (último estado há 0,2 s) ✅ | [`T4_parado_4s.png`](evidencias/T4_parado_4s.png) | n/a |
| T5 | Iniciar novamente | DEMO | Modo **PISCANDO**; 11 trocas em 3 s, mediana 250 ms ✅ | [`T5_iniciar_novamente.png`](evidencias/T5_iniciar_novamente.png) | n/a |
| T6 | Perda de dados DEMO | DEMO | Após 3,7 s: **DESCONHECIDO** e **SEM DADOS VÁLIDOS** (último estado há 3,8 s · vencido); modo/período/frequência viram "—"; controles desabilitados ✅ | [`T6_perda_de_dados.png`](evidencias/T6_perda_de_dados.png) | n/a |
| T7 | Restabelecer DEMO | DEMO | **Estados recebidos**; indicação recuperada (PISCANDO, 500 ms, 2,00 Hz); controles habilitados ✅ | [`T7_dados_restabelecidos.png`](evidencias/T7_dados_restabelecidos.png) | n/a |
| T8 | Conectar ESP32 | **USB emulada** | **ESP32 USB** a 115200 baud, *Estados recebidos*; 5,5 ciclos em 5,5 s, período 1000 ms confirmado (1,00 Hz). Log: `TX S` → `RX PRONTO/PLACA/INTERVALO/LED/ESTADO`. Também: `T:500` confirmado (período medido 504 ms) ✅ | [`T8_usb_conectada.png`](evidencias/T8_usb_conectada.png) | ⏳ **pendente** (comparação visual com a placa) |
| T9 | Parar pelo navegador | **USB emulada** | `TX P` → `RX LED:PARADO` + `ESTADO:0`; virtual **APAGADO**/**PARADO**; pino GPIO 2 *simulado* em LOW; nenhum `ESTADO:1` depois ✅ | [`T9_usb_parar.png`](evidencias/T9_usb_parar.png) | ⏳ **pendente** (LED físico) |
| T10 | Remover USB e reconectar | **USB emulada** | Remoção: fonte **SEM CONEXÃO**, "Conexão encerrada…", estado **DESCONHECIDO**, controles desabilitados. Reconexão: **ESP32 USB** + *Estados recebidos* (2ª abertura de porta) ✅ | [`T10a_usb_removida.png`](evidencias/T10a_usb_removida.png), [`T10b_usb_reconectada.png`](evidencias/T10b_usb_reconectada.png) | ⏳ **pendente** (cabo real) |

**Pisca durante pelo menos cinco ciclos:** T1 registrou 6 ciclos (12 trocas) em 6,2 s e T8 registrou 5,5 ciclos.
O [filmstrip](evidencias/pisca_filmstrip_demo_2000ms.png) mostra o LED virtual alternando ACESO ↔ APAGADO.
Ele não fotografa todas as trocas (cada captura leva 1–2 s no render por software), então a prova da
alternância contínua é a contagem das tabelas acima, e não uma captura isolada.

Observações de honestidade sobre as medições:

- O desvio de até 8% (T1 e T3) vem de o navegador renderizar a cena 3D **por software** na mesma thread; não é
  característica do firmware. O enunciado já avisa que a interface não serve para medir precisão temporal.
- Na USB emulada, o atraso entre o "pino" e o LED virtual ficou em ≈ 1 ms, mas isso é **efeito da emulação** (tudo
  roda na mesma página). **Não representa a latência real** de uma USB.

## Respostas às oito questões

**1. Pino do LED, velocidade serial e LED de alimentação.** O LED de usuário está no **GPIO 2** (`PINO_LED = 2`,
ativo em nível alto) e a velocidade é **115200 baud**. O LED de alimentação **não tem a mesma função**: fica aceso
enquanto a placa tem energia e não é controlado pelo firmware.

**2. Comandos.** Iniciar: **`B`**. Parar (e apagar): **`P`**. Ciclo de 500 ms: **`T:500`**. Consultar o estado: **`S`**.
Todos terminam em nova linha.

**3. Período de 800 ms.** Frequência = 1000 ÷ 800 = **1,25 Hz**. Com fases iguais, o LED fica aceso **400 ms** em
cada ciclo (e apagado 400 ms).

**4. Por que `millis()` em vez de `delay()`?** `delay()` **bloqueia** o processador: durante a espera o `loop()` não lê
a serial, não envia o resumo de 1 s e não troca o período na hora. Com `millis()` o `loop()` roda o tempo todo,
compara o instante atual com a última troca e só altera o LED quando o meio período venceu. Assim a placa continua
atendendo comandos (`P`, `T:`, `S`) enquanto pisca, sem perder bytes.

**5. Por que o LED virtual não acende só porque foi enviado `B`?** Enviar não é executar: o comando pode se perder,
a placa pode estar desligada, travada ou ter recusado. O LED virtual deve mostrar o que a placa **informou**
(`ESTADO:1/0`), ou seria uma animação que "funciona" mesmo com a ESP32 desconectada e esconderia a falha.

**6. APAGADO × DESCONHECIDO; por que enviar resumo com o LED parado?** **APAGADO** é um estado *conhecido*: a placa
informou `ESTADO:0`. **DESCONHECIDO** significa que não há dado válido e recente (mais de 3 s sem estados), então
não se pode afirmar nada. Com o LED parado não há trocas e, sem o resumo a cada segundo, o painel não
distinguiria "parado" de "desconectado". O resumo mantém a comunicação verificável e evita mostrar dado antigo como atual.

**7. O que o DEMO comprova e o que exige a placa física?** O DEMO comprova a **lógica de software**: interpretação do
protocolo, fluxo comando → confirmação, regra de validade (3 s), estados APAGADO/DESCONHECIDO e habilitação dos
controles. **Não comprova**: identificação da DevKit, gravação do firmware, cabo/porta/driver/baud, ligação do
GPIO 2 e polaridade, **emissão real de luz**, nem o comportamento real ao remover a USB.

**8. `ESTADO:1` no painel, mas o LED físico não acende — o que verificar?** Lembrar que `ESTADO:1` é o que o
**firmware informa**, não uma medição da luz. Conferir: (a) se o LED observado é o de **usuário** e não o de
alimentação; (b) o modelo da placa (algumas DevKits não têm LED no GPIO 2, usam outro pino, LED RGB endereçável ou
nível ativo em baixo); (c) `PINO_LED` e `LED_ATIVO_EM_HIGH` no sketch, sem trocar o pino aleatoriamente; (d) se o
sketch gravado é este e a placa/porta corretas foram selecionadas; (e) se há circuito externo ou outro uso do GPIO 2
(pino de *boot*); (f) usar 2000 ms para observar e consultar com `S` no Monitor Serial; (g) como prova final, ligar um
LED externo com resistor em outro GPIO.

## Desafio de adaptação — botões `lento` e `rapido`

Feito em `Projeto_Web_Desafio` (o original ficou intacto; veja [`DESAFIO.diff`](DESAFIO.diff)):

- `index.html`: botões `id="lento"` ("PERÍODO LENTO · T:2000") e `id="rapido"` ("PERÍODO RÁPIDO · T:200"), ambos `disabled` no início.
- `src/main.js`: `ui.lento` → `send('T:2000')`, `ui.rapido` → `send('T:200')`; entram na **mesma regra de habilitação** dos
  botões existentes (`busy || !active || !fresh`), então ficam indisponíveis sem dados válidos.
- `src/style.css`: uma regra para o espaçamento da nova linha de botões.
- `tests/desafio.test.js`: 4 testes novos. Resultado total: **12/12** (original: 8/8). Ver
  [`testes_automatizados_desafio.txt`](evidencias/testes_automatizados_desafio.txt).

> O enunciado escreve os IDs como "lento e rápido". Usei **`rapido` (sem acento)**, que é o padrão seguro para IDs;
> se o professor exigir `rápido`, basta trocar o `id` no HTML e a chave em `main.js`.

| Verificação | Fonte | Resultado | Evidência |
|:--|:--|:--|:--|
| Sem fonte conectada: botões indisponíveis | — | ✅ ambos desabilitados | [`desafio_01…`](evidencias/desafio_01_botoes_desabilitados.png) |
| DEMO iniciado: botões habilitados | DEMO | ✅ | — |
| `lento` | DEMO | ✅ 2000 ms confirmado, 0,50 Hz, troca a cada 1000 ms | [`desafio_02…`](evidencias/desafio_02_demo_lento_2000ms.png) |
| `rapido` | DEMO | ✅ 200 ms confirmado, 5,00 Hz (mediana 105 ms entre trocas, 27 trocas em 3 s) | [`desafio_03…`](evidencias/desafio_03_demo_rapido_200ms.png) |
| Perda de dados DEMO | DEMO | ✅ botões voltam a desabilitar; voltam a habilitar ao restabelecer | — |
| `lento` → `rapido` | USB emulada | ✅ `TX T:2000` e `TX T:200` enviados; pino simulado: troca a cada 1000 e 100 ms | [`desafio_05…`](evidencias/desafio_05_usb_rapido_200ms.png) |
| USB removida | USB emulada | ✅ botões desabilitados | — |

**Por que a frequência deve usar o período confirmado e não o texto do botão?** O texto do botão (ou o slider) só
diz o que foi **solicitado**. A placa pode recusar (`ERRO:INTERVALO`), não responder, ou o comando pode se perder,
e nesses casos o LED continua no período anterior. Se a frequência saísse do botão clicado, a tela mostraria um
valor **não executado** como se fosse real. Calculando `1000 ÷ período` a partir do `INTERVALO:` devolvido pela
placa, o painel exibe o que realmente está em vigor. Na captura
[`desafio_04_solicitado_700_confirmado_200.png`](evidencias/desafio_04_solicitado_700_confirmado_200.png) o slider
pede 700 ms, mas o painel continua com **200 ms / 5,00 Hz** porque nada foi confirmado.
