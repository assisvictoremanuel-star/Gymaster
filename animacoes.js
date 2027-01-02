// Bonecos em 3D: cada arquivo tem 72 posições do movimento, e a tela passa por elas no ritmo de uma série
// começo = posição de onde o movimento parte (1 = braços ou pernas esticados)
const ANIMACOES = {
  'Supino inclinado com barra': { id: 'supino-inclinado', comeco: 1, volta: 'Desça até a parte de cima do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino reto com halteres': { id: 'supino-halteres', comeco: 1, volta: 'Desça até a linha do peito', forca: 'Empurre e aproxime os halteres' },
  'Supino inclinado com halteres': { id: 'supino-inclinado-halteres', comeco: 1, volta: 'Desça até a linha do peito', forca: 'Empurre e aproxime os halteres' },
  'Supino fechado': { id: 'supino-fechado', comeco: 1, volta: 'Desça com o cotovelo junto do corpo', forca: 'Empurre até esticar, soltando o ar' },
  'Crucifixo com halteres': { id: 'crucifixo', comeco: 1, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Feche como num abraço, soltando o ar' },
  'Crucifixo inclinado com halteres': { id: 'crucifixo-inclinado', comeco: 1, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Feche como num abraço, soltando o ar' },
  'Pullover com halter': { id: 'pullover', comeco: 1, volta: 'Leve o halter para trás da cabeça', forca: 'Puxe de volta até acima do peito' },
  'Pullover com braços estendidos': { id: 'pullover', comeco: 1, volta: 'Leve o halter para trás da cabeça', forca: 'Puxe de volta até acima do peito' },
  'Flexão de braços': { id: 'flexao', comeco: 1, volta: 'Desça com o corpo reto', forca: 'Empurre o chão, soltando o ar' },
  'Supino na máquina': { id: 'supino-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Empurre para a frente, soltando o ar' },
  'Supino na máquina articulada': { id: 'supino-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Empurre para a frente, soltando o ar' },
  'Peck deck (voador)': { id: 'peck-deck', comeco: 0, volta: 'Abra devagar até sentir o peito esticar', forca: 'Feche à frente do peito, soltando o ar' },
  'Crossover na polia': { id: 'crossover', comeco: 0, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Junte as mãos à frente, soltando o ar' },
  'Puxada frente na polia': { id: 'puxada-frente', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe a barra até o peito, soltando o ar' },
  'Puxada fechada': { id: 'puxada-fechada', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe até o peito, soltando o ar' },
  'Puxada com triângulo': { id: 'puxada-fechada', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe até o peito, soltando o ar' },
  'Puxada supinada': { id: 'puxada-supinada', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe a barra até o peito, soltando o ar' },
  'Remada baixa na polia': { id: 'remada-baixa', comeco: 0, volta: 'Volte devagar, sem arredondar as costas', forca: 'Puxe até a barriga, juntando as escápulas' },
  'Remada curvada com barra': { id: 'remada-curvada', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe a barra até a barriga, soltando o ar' },
  'Remada curvada supinada': { id: 'remada-curvada-supinada', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe a barra até a barriga, soltando o ar' },
  'Remada curvada com halteres': { id: 'remada-halteres', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe até a cintura, soltando o ar' },
  'Remada curvada pegada neutra': { id: 'remada-halteres', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe até a cintura, soltando o ar' },
  'Remada unilateral com halter': { id: 'remada-unilateral', comeco: 0, volta: 'Desça devagar até esticar o braço', forca: 'Puxe até a cintura, com o cotovelo perto do corpo' },
  'Barra fixa': { id: 'barra-fixa', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba até o queixo passar da barra' },
  'Barra fixa supinada': { id: 'barra-fixa-supinada', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba até o queixo passar da barra' },
  'Levantamento terra': { id: 'terra', comeco: 0, volta: 'Desça a barra rente às pernas, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Terra romeno': { id: 'terra-romeno', comeco: 1, volta: 'Desça levando o quadril para trás, costas retas', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Stiff': { id: 'terra-romeno', comeco: 1, volta: 'Desça levando o quadril para trás, costas retas', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Stiff com halteres': { id: 'stiff-halteres', comeco: 1, volta: 'Desça levando o quadril para trás, costas retas', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Pulldown com braços estendidos': { id: 'pulldown', comeco: 0, volta: 'Suba devagar, com os braços quase retos', forca: 'Puxe a barra até as coxas, soltando o ar' },
  'Remada na máquina': { id: 'remada-maquina', comeco: 0, volta: 'Volte devagar até esticar os braços', forca: 'Puxe juntando as escápulas, soltando o ar' },
  'Desenvolvimento com halteres': { id: 'desenvolvimento-halteres', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento sentado com halteres': { id: 'desenvolvimento-halteres', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento militar em pé': { id: 'desenvolvimento-pe', comeco: 0, volta: 'Desça até a parte de cima do peito', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento com barra': { id: 'desenvolvimento-barra', comeco: 0, volta: 'Desça até a parte de cima do peito', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento em pé com halteres': { id: 'desenvolvimento-pe-halteres', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Elevação lateral': { id: 'elevacao-lateral', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Elevação lateral sentado': { id: 'elevacao-lateral-sentado', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Elevação frontal': { id: 'elevacao-frontal', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Elevação frontal dupla': { id: 'elevacao-frontal', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Crucifixo inverso com halteres': { id: 'crucifixo-inverso', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Abra os braços, juntando as escápulas' },
  'Encolhimento de ombros': { id: 'encolhimento', comeco: 0, volta: 'Desça os ombros devagar', forca: 'Suba os ombros até as orelhas' },
  'Encolhimento com barra': { id: 'encolhimento-barra', comeco: 0, volta: 'Desça os ombros devagar', forca: 'Suba os ombros até as orelhas' },
  'Remada alta': { id: 'remada-alta', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe até o peito, com os cotovelos para cima' },
  'Face pull': { id: 'face-pull', comeco: 0, volta: 'Volte devagar até esticar os braços', forca: 'Puxe a corda até o rosto, abrindo os cotovelos' },
  'Elevação lateral na polia': { id: 'elevacao-lateral-polia', comeco: 0, volta: 'Desça devagar, controlando o cabo', forca: 'Suba até a altura do ombro, soltando o ar' },
  'Rosca direta com barra': { id: 'rosca-barra', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca com barra W': { id: 'rosca-w', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca martelo': { id: 'rosca-martelo', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com os polegares para cima, soltando o ar' },
  'Rosca na polia': { id: 'rosca-polia', comeco: 0, volta: 'Desça devagar, com o cotovelo parado', forca: 'Suba a barra, soltando o ar' },
  'Rosca inclinada': { id: 'rosca-inclinada', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca concentrada': { id: 'rosca-concentrada', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba apertando o bíceps, soltando o ar' },
  'Rosca Scott': { id: 'rosca-scott', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba sem tirar o braço do apoio' },
  'Tríceps na corda': { id: 'triceps-corda', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre e abra a corda no final' },
  'Tríceps testa': { id: 'triceps-testa', comeco: 1, volta: 'Desça até perto da testa, cotovelo parado', forca: 'Estique os braços, soltando o ar' },
  'Tríceps francês': { id: 'triceps-frances', comeco: 0, volta: 'Desça o halter atrás da cabeça', forca: 'Estique os braços para cima, soltando o ar' },
  'Tríceps francês sentado com halter': { id: 'triceps-frances', comeco: 0, volta: 'Desça o halter atrás da cabeça', forca: 'Estique os braços para cima, soltando o ar' },
  'Tríceps coice': { id: 'triceps-coice', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Estique o braço para trás, soltando o ar' },
  'Mergulho no banco': { id: 'mergulho-banco', comeco: 1, volta: 'Desça até o cotovelo fazer 90 graus', forca: 'Empurre até esticar, soltando o ar' },
  'Paralelas (peito)': { id: 'paralelas', comeco: 1, volta: 'Desça até o cotovelo fazer 90 graus', forca: 'Empurre até esticar, soltando o ar' },
  'Paralelas (tríceps)': { id: 'paralelas', comeco: 1, volta: 'Desça até o cotovelo fazer 90 graus', forca: 'Empurre até esticar, soltando o ar' },
  'Agachamento livre': { id: 'agachamento', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento profundo com barra': { id: 'agachamento', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento frontal': { id: 'agachamento-frontal', comeco: 1, volta: 'Desça com o tronco reto', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento goblet': { id: 'agachamento-goblet', comeco: 1, volta: 'Desça com o halter junto do peito', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento livre sem peso': { id: 'agachamento-sem-peso', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento com halteres': { id: 'agachamento-halteres', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento no Smith': { id: 'agachamento-smith', comeco: 1, volta: 'Desça com os pés um pouco à frente', forca: 'Empurre o chão e suba, soltando o ar' },
  'Afundo': { id: 'afundo', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Passada': { id: 'afundo', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Afundo com barra': { id: 'afundo-barra', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Passada com barra': { id: 'afundo-barra', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Passada andando sem peso': { id: 'passada-sem-peso', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Agachamento búlgaro': { id: 'bulgaro', comeco: 1, volta: 'Desça com o peso na perna da frente', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Cadeira extensora': { id: 'extensora', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Estique os joelhos, soltando o ar' },
  'Cadeira flexora': { id: 'flexora-sentado', comeco: 0, volta: 'Volte devagar até quase esticar', forca: 'Dobre os joelhos puxando para baixo' },
  'Mesa flexora': { id: 'mesa-flexora', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Dobre os joelhos trazendo o rolo ao bumbum' },
  'Agachamento hack': { id: 'hack', comeco: 1, volta: 'Desça até o joelho fazer 90 graus', forca: 'Empurre a plataforma, soltando o ar' },
  'Elevação pélvica': { id: 'elevacao-pelvica', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril apertando o bumbum' },
  'Ponte de glúteo no chão': { id: 'ponte', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril apertando o bumbum' },
  'Ponte unilateral': { id: 'ponte-unilateral', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril apertando o bumbum' },
  'Cadeira abdutora': { id: 'abdutora', comeco: 0, volta: 'Feche devagar, sem soltar o peso', forca: 'Abra as pernas, soltando o ar' },
  'Cadeira adutora': { id: 'adutora', comeco: 0, volta: 'Abra devagar, sem soltar o peso', forca: 'Feche as pernas, soltando o ar' },
  'Glúteo na polia': { id: 'gluteo-polia', comeco: 0, volta: 'Volte a perna devagar', forca: 'Leve a perna para trás, apertando o bumbum' },
  'Panturrilha em pé': { id: 'panturrilha-pe', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha sentado': { id: 'panturrilha-sentado', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha com halter': { id: 'panturrilha-halter', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Abdominal reto': { id: 'abdominal', comeco: 0, volta: 'Desça devagar, sem puxar o pescoço', forca: 'Suba o tronco apertando a barriga' },
  'Abdominal infra': { id: 'abdominal-infra', comeco: 0, volta: 'Desça as pernas devagar, sem tocar o chão', forca: 'Suba as pernas apertando a barriga' },
  'Elevação de pernas': { id: 'abdominal-infra', comeco: 0, volta: 'Desça as pernas devagar, sem tocar o chão', forca: 'Suba as pernas apertando a barriga' },
  'Abdominal bicicleta': { id: 'abdominal-bicicleta', comeco: 0, volta: 'Troque de lado sem pressa', forca: 'Leve o cotovelo ao joelho contrário' },
  'Abdominal na corda ajoelhado': { id: 'abdominal-polia', comeco: 0, volta: 'Suba devagar, sem mexer o quadril', forca: 'Enrole o tronco para baixo, soltando o ar' },
  'Abdominal na polia': { id: 'abdominal-polia', comeco: 0, volta: 'Suba devagar, sem mexer o quadril', forca: 'Enrole o tronco para baixo, soltando o ar' },
  'Elevação de pernas no banco': { id: 'elevacao-joelhos-barra', comeco: 0, volta: 'Desça as pernas devagar', forca: 'Suba as pernas apertando a barriga' },
  'Prancha': { id: 'prancha', comeco: 0, volta: 'Corpo reto, sem deixar o quadril cair', forca: 'Aperte a barriga e continue respirando' },
  'Giro russo': { id: 'giro-russo', comeco: 0, volta: 'Gire devagar para um lado', forca: 'Gire para o outro lado, soltando o ar' },
  'Supino declinado': { id: 'supino-declinado', comeco: 1, volta: 'Desça até a parte de baixo do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino declinado pegada aberta': { id: 'supino-declinado', comeco: 1, volta: 'Desça até a parte de baixo do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino reto pegada aberta': { id: 'supino-aberto', comeco: 1, volta: 'Desça até o peito, com a pegada aberta', forca: 'Empurre para cima, soltando o ar' },
  'Supino com halteres pegada neutra': { id: 'supino-neutro', comeco: 1, volta: 'Desça com o cotovelo perto do corpo', forca: 'Empurre para cima, soltando o ar' },
  'Supino inclinado pegada neutra': { id: 'supino-inclinado-neutro', comeco: 1, volta: 'Desça com o cotovelo perto do corpo', forca: 'Empurre para cima, soltando o ar' },
  'Supino inclinado martelo': { id: 'supino-inclinado-neutro', comeco: 1, volta: 'Desça com o cotovelo perto do corpo', forca: 'Empurre para cima, soltando o ar' },
  'Supino fechado com halteres': { id: 'supino-fechado-halteres', comeco: 1, volta: 'Desça os halteres juntos até o peito', forca: 'Empurre sem separar os halteres' },
  'Supino declinado com halteres': { id: 'supino-declinado-halteres', comeco: 1, volta: 'Desça ao lado da parte baixa do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino unilateral com halter': { id: 'supino-unilateral', comeco: 1, volta: 'Desça devagar até a linha do peito', forca: 'Empurre para cima, depois troque de braço' },
  'Supino fechado com barra W': { id: 'supino-w-fechado', comeco: 1, volta: 'Desça com o cotovelo junto do corpo', forca: 'Empurre até esticar, soltando o ar' },
  'Supino no chão': { id: 'supino-chao', comeco: 1, volta: 'Desça até os braços tocarem o chão', forca: 'Empurre para cima, soltando o ar' },
  'Supino no Smith': { id: 'supino-smith', comeco: 1, volta: 'Desça controlando até o peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino inclinado no Smith': { id: 'supino-inclinado-smith', comeco: 1, volta: 'Desça até a parte de cima do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino declinado no Smith': { id: 'supino-declinado-smith', comeco: 1, volta: 'Desça até a parte de baixo do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino fechado no Smith': { id: 'supino-fechado-smith', comeco: 1, volta: 'Desça com o cotovelo junto do corpo', forca: 'Empurre até esticar, soltando o ar' },
  'Crucifixo declinado': { id: 'crucifixo-declinado', comeco: 1, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Feche como num abraço, soltando o ar' },
  'Crucifixo unilateral com halter': { id: 'crucifixo-unilateral', comeco: 1, volta: 'Abra devagar até sentir o peito esticar', forca: 'Feche, soltando o ar. Depois troque de braço' },
  'Crucifixo na polia no banco': { id: 'crucifixo-polia-banco', comeco: 0, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Feche como num abraço, soltando o ar' },
  'Crucifixo inclinado na polia': { id: 'crucifixo-inclinado-polia', comeco: 0, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Junte as mãos acima do peito, soltando o ar' },
  'Supino inclinado na polia': { id: 'supino-inclinado-polia', comeco: 0, volta: 'Volte devagar até a linha do peito', forca: 'Empurre para cima aproximando as mãos' },
  'Supino na polia': { id: 'supino-polia', comeco: 0, volta: 'Volte devagar até a linha do peito', forca: 'Empurre para a frente, soltando o ar' },
  'Crossover polia baixa': { id: 'crossover-baixo', comeco: 0, volta: 'Desça devagar, com o cotovelo um pouco dobrado', forca: 'Suba as mãos até a altura do peito, juntando' },
  'Crossover unilateral': { id: 'crossover-unilateral', comeco: 0, volta: 'Abra devagar, com o cotovelo um pouco dobrado', forca: 'Traga a mão à frente do corpo, soltando o ar' },
  'Supino inclinado na máquina': { id: 'supino-inclinado-maquina', comeco: 0, volta: 'Volte devagar até sentir o peito esticar', forca: 'Empurre para cima e para a frente' },
  'Supino declinado na máquina': { id: 'supino-declinado-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Empurre para a frente e para baixo' },
  'Desenvolvimento na máquina': { id: 'desenvolvimento-maquina', comeco: 0, volta: 'Desça devagar, sem encostar as placas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento na máquina articulada': { id: 'desenvolvimento-maquina', comeco: 0, volta: 'Desça devagar, sem encostar as placas', forca: 'Empurre para cima, soltando o ar' },
  'Paralelas na máquina': { id: 'paralelas-maquina', comeco: 0, volta: 'Suba devagar até 90 graus no cotovelo', forca: 'Empurre para baixo até esticar' },
  'Flexão aberta': { id: 'flexao-aberta', comeco: 1, volta: 'Desça com o corpo reto, mãos bem abertas', forca: 'Empurre o chão, soltando o ar' },
  'Flexão fechada': { id: 'flexao-fechada', comeco: 1, volta: 'Desça com o cotovelo junto do corpo', forca: 'Empurre até esticar, soltando o ar' },
  'Flexão inclinada': { id: 'flexao-inclinada', comeco: 1, volta: 'Desça o peito até o banco', forca: 'Empurre o banco, soltando o ar' },
  'Flexão inclinada pegada aberta': { id: 'flexao-inclinada', comeco: 1, volta: 'Desça o peito até o banco', forca: 'Empurre o banco, soltando o ar' },
  'Flexão com pegada fechada inclinada': { id: 'flexao-inclinada-fechada', comeco: 1, volta: 'Desça o peito às mãos, cotovelo junto do corpo', forca: 'Empurre até esticar, soltando o ar' },
  'Flexão declinada': { id: 'flexao-declinada', comeco: 1, volta: 'Desça o peito perto do chão', forca: 'Empurre o chão, soltando o ar' },
  'Flexão com pés elevados': { id: 'flexao-declinada', comeco: 1, volta: 'Desça o peito perto do chão', forca: 'Empurre o chão, soltando o ar' },
  'Svend press': { id: 'svend', comeco: 0, volta: 'Recolha até o peito, sem soltar o aperto', forca: 'Estique os braços apertando as anilhas' },
  'Puxada aberta atrás da nuca': { id: 'puxada-nuca', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Desça a barra atrás da cabeça, sem forçar' },
  'Puxada unilateral': { id: 'puxada-unilateral', comeco: 0, volta: 'Suba devagar até esticar o braço', forca: 'Puxe o cotovelo até o quadril, soltando o ar' },
  'Puxada ajoelhado na polia': { id: 'puxada-ajoelhado', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe os cotovelos para baixo, soltando o ar' },
  'Puxada cruzada na polia alta': { id: 'puxada-cruzada', comeco: 0, volta: 'Suba devagar, cruzando os braços', forca: 'Puxe os cotovelos para baixo, abrindo os braços' },
  'Pulldown com corda': { id: 'pulldown-corda', comeco: 0, volta: 'Suba devagar, com os braços quase retos', forca: 'Leve a corda até as coxas, abrindo as pontas' },
  'Remada no Smith': { id: 'remada-smith', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe a barra até a barriga, soltando o ar' },
  'Remada inclinada com halteres': { id: 'remada-inclinada', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe os cotovelos para trás, juntando as escápulas' },
  'Remada de bruços no banco inclinado': { id: 'remada-inclinada', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe os cotovelos para trás, juntando as escápulas' },
  'Remada deitado no banco': { id: 'remada-deitado', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe juntando as escápulas, soltando o ar' },
  'Remada invertida': { id: 'remada-invertida', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe o peito até a barra, soltando o ar' },
  'Remada alta na máquina': { id: 'remada-alta-maquina', comeco: 0, volta: 'Volte devagar até esticar os braços', forca: 'Puxe para baixo e para trás, soltando o ar' },
  'Remada unilateral na polia sentado': { id: 'remada-unilateral-polia', comeco: 0, volta: 'Volte devagar até esticar o braço', forca: 'Puxe até a lateral da barriga, soltando o ar' },
  'Remada ajoelhado unilateral': { id: 'remada-ajoelhado', comeco: 0, volta: 'Volte devagar até esticar o braço', forca: 'Puxe o cotovelo até o lado do corpo' },
  'Remada com kettlebell': { id: 'remada-kettlebell', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe até a cintura, soltando o ar' },
  'Remada cavalinho': { id: 'remada-cavalinho', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe o peso até a barriga, soltando o ar' },
  'Remada cavalinho com duas mãos': { id: 'remada-cavalinho', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe o peso até a barriga, soltando o ar' },
  'Remada unilateral na barra longa': { id: 'remada-barra-longa', comeco: 0, volta: 'Desça devagar, com as costas retas', forca: 'Puxe o cotovelo para trás. Depois troque de braço' },
  'Extensão lombar': { id: 'extensao-lombar', comeco: 0, volta: 'Desça o tronco com as costas retas', forca: 'Suba até alinhar com as pernas' },
  'Superman': { id: 'superman', comeco: 0, volta: 'Desça devagar até quase tocar o chão', forca: 'Levante braços e pernas juntos e segure' },
  'Levantamento terra sumô': { id: 'terra-sumo', comeco: 0, volta: 'Desça a barra com as costas retas', forca: 'Empurre o chão abrindo os joelhos' },
  'Terra com barra hexagonal': { id: 'terra-hexagonal', comeco: 0, volta: 'Desça com as costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Rack pull': { id: 'rack-pull', comeco: 0, volta: 'Devolva a barra aos apoios devagar', forca: 'Estenda o quadril até ficar em pé' },
  'Bom dia': { id: 'bom-dia', comeco: 1, volta: 'Incline o tronco levando o quadril para trás', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Stiff no Smith': { id: 'stiff-smith', comeco: 1, volta: 'Leve o quadril para trás até esticar', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Terra na polia': { id: 'terra-polia', comeco: 0, volta: 'Desça com as costas retas', forca: 'Estenda quadril e joelhos até ficar em pé' },
  'Barra fixa pegada V': { id: 'barra-fixa-v', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe até o peito chegar perto das mãos' },
  'Barra fixa pegada aberta atrás': { id: 'barra-fixa-nuca', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba levando a nuca em direção à barra' },
  'Barra fixa com peso': { id: 'barra-fixa-peso', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba até o queixo passar da barra' },
  'Rosca alternada': { id: 'rosca-alternada', comeco: 0, volta: 'Troque de braço, sem balançar o corpo', forca: 'Suba um braço enquanto o outro desce' },
  'Rosca martelo alternada': { id: 'rosca-martelo-alternada', comeco: 0, volta: 'Troque de braço, sem balançar o corpo', forca: 'Suba um braço enquanto o outro desce' },
  'Rosca martelo cruzada': { id: 'rosca-martelo-cruzada', comeco: 0, volta: 'Troque de braço, sem balançar o corpo', forca: 'Leve o halter até o ombro contrário' },
  'Rosca inversa com halteres': { id: 'rosca-inversa-halteres', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com as palmas para baixo' },
  'Rosca sentado com halteres': { id: 'rosca-sentado', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca inclinada alternada': { id: 'rosca-inclinada-alternada', comeco: 0, volta: 'Troque de braço, sem balançar o corpo', forca: 'Suba um braço enquanto o outro desce' },
  'Rosca martelo inclinada': { id: 'rosca-martelo-inclinada', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca Zottman': { id: 'rosca-zottman', comeco: 0, ciclo: 5.2, volta: 'Desça devagar com as palmas para baixo', forca: 'Suba com as palmas para cima' },
  'Rosca direta aberta': { id: 'rosca-aberta', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca direta fechada': { id: 'rosca-fechada', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca barra W fechada': { id: 'rosca-w-fechada', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca inversa': { id: 'rosca-inversa', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com as palmas para baixo' },
  'Rosca arrastada': { id: 'rosca-arrastada', comeco: 0, volta: 'Desça devagar, com a barra rente ao corpo', forca: 'Suba a barra rente ao corpo, cotovelos para trás' },
  'Rosca martelo com corda': { id: 'rosca-corda', comeco: 0, volta: 'Desça devagar, com o cotovelo parado', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca unilateral na polia': { id: 'rosca-unilateral-polia', comeco: 0, volta: 'Desça devagar, com o cotovelo parado', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca na polia alta': { id: 'rosca-polia-alta', comeco: 0, volta: 'Estique os braços devagar', forca: 'Traga as mãos até perto da cabeça' },
  'Rosca na polia alta dupla': { id: 'rosca-polia-alta', comeco: 0, volta: 'Estique os braços devagar', forca: 'Traga as mãos até perto da cabeça' },
  'Rosca concentrada em pé': { id: 'rosca-concentrada-pe', comeco: 0, volta: 'Desça devagar até esticar o braço', forca: 'Suba apertando o bíceps, sem mover o braço' },
  'Rosca deitado na polia': { id: 'rosca-deitado-polia', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Rosca aranha': { id: 'rosca-aranha', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Suba sem mexer o cotovelo, soltando o ar' },
  'Rosca Scott unilateral': { id: 'rosca-scott-unilateral', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba sem tirar o braço do apoio' },
  'Rosca Scott martelo': { id: 'rosca-scott-martelo', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba sem tirar o braço do apoio' },
  'Rosca Scott na polia': { id: 'rosca-scott-polia', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Suba sem tirar o braço do apoio' },
  'Rosca na máquina': { id: 'rosca-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Dobre os cotovelos, soltando o ar' },
  'Rosca Scott na máquina': { id: 'rosca-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Dobre os cotovelos, soltando o ar' },
  'Tríceps na máquina': { id: 'triceps-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Estique até o fim, soltando o ar' },
  'Tríceps na polia pegada inversa': { id: 'triceps-inversa', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Tríceps na polia barra V': { id: 'triceps-barra-v', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Tríceps unilateral na polia': { id: 'triceps-unilateral', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Tríceps francês na corda': { id: 'triceps-frances-corda', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Estique os braços para a frente, soltando o ar' },
  'Tríceps na corda acima da cabeça': { id: 'triceps-acima-polia', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Estique os braços para cima, soltando o ar' },
  'Tríceps testa com halteres': { id: 'triceps-testa-halteres', comeco: 1, volta: 'Desça ao lado da cabeça, cotovelo parado', forca: 'Estique os braços, soltando o ar' },
  'Tríceps deitado na polia': { id: 'triceps-deitado-polia', comeco: 1, volta: 'Volte até perto da testa, cotovelo parado', forca: 'Estique os braços, soltando o ar' },
  'Tríceps deitado na polia da remada': { id: 'triceps-deitado-polia', comeco: 1, volta: 'Volte até perto da testa, cotovelo parado', forca: 'Estique os braços, soltando o ar' },
  'Tríceps francês unilateral': { id: 'triceps-frances-unilateral', comeco: 0, volta: 'Desça o halter atrás da cabeça', forca: 'Estique o braço para cima, soltando o ar' },
  'Tríceps coice unilateral inclinado': { id: 'triceps-coice-unilateral', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Estique o braço para trás, soltando o ar' },
  'Tate press': { id: 'tate-press', comeco: 1, volta: 'Desça as pontas dos halteres até o peito', forca: 'Estique os braços, soltando o ar' },
  'Tríceps no peso do corpo': { id: 'triceps-corpo', comeco: 1, volta: 'Desça a cabeça até abaixo das mãos', forca: 'Estique os braços, com o corpo reto' },
  'Tríceps ajoelhado na polia': { id: 'triceps-ajoelhado', comeco: 0, volta: 'Volte devagar, sem tirar o cotovelo do banco', forca: 'Estique os braços, soltando o ar' },
  'Crucifixo inverso': { id: 'crucifixo-inverso-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Abra os braços, juntando as escápulas' },
  'Crucifixo inverso na polia': { id: 'crucifixo-inverso-polia', comeco: 0, volta: 'Volte devagar, cruzando os braços', forca: 'Abra os braços para trás, soltando o ar' },
  'Desenvolvimento Arnold': { id: 'arnold', comeco: 0, volta: 'Desça girando as palmas para você', forca: 'Empurre para cima girando as palmas para a frente' },
  'Desenvolvimento no Smith': { id: 'desenvolvimento-smith', comeco: 0, volta: 'Desça até a altura do queixo', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento na polia': { id: 'desenvolvimento-polia', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento em pé entre as polias': { id: 'desenvolvimento-pe-polia', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento unilateral com halter': { id: 'desenvolvimento-unilateral', comeco: 0, volta: 'Desça até a altura da orelha', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento alternado em pé': { id: 'desenvolvimento-alternado', comeco: 0, volta: 'Troque de braço, sem inclinar o corpo', forca: 'Suba um braço enquanto o outro desce' },
  'Desenvolvimento com kettlebell sentado': { id: 'desenvolvimento-kettlebell', comeco: 0, volta: 'Desça até a altura dos ombros', forca: 'Empurre para cima, soltando o ar' },
  'Elevação frontal na polia': { id: 'elevacao-frontal-polia', comeco: 0, volta: 'Desça devagar, controlando o cabo', forca: 'Suba até a altura do ombro, soltando o ar' },
  'Elevação frontal com anilha': { id: 'elevacao-frontal-anilha', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba até a altura dos olhos, soltando o ar' },
  'Elevação frontal inclinado': { id: 'elevacao-frontal-inclinado', comeco: 0, volta: 'Desça devagar até quase esticar para baixo', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Elevação lateral unilateral': { id: 'elevacao-lateral-unilateral', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Suba até a altura do ombro, soltando o ar' },
  'Scaption com halteres': { id: 'scaption', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba em diagonal até a altura dos ombros' },
  'Elevação lateral com frontal': { id: 'elevacao-lateral-frontal', comeco: 0, ciclo: 5, volta: 'Desça pela frente, devagar', forca: 'Suba pelos lados e leve à frente' },
  'Elevação lateral sentado na polia': { id: 'elevacao-lateral-sentado-polia', comeco: 0, volta: 'Desça devagar, controlando o cabo', forca: 'Abra os braços até a altura dos ombros' },
  'Crucifixo inverso unilateral deitado': { id: 'crucifixo-inverso-unilateral', comeco: 0, volta: 'Desça devagar até o braço pender', forca: 'Suba o braço para o lado, soltando o ar' },
  'Remada alta na polia': { id: 'remada-alta-polia', comeco: 0, volta: 'Desça devagar até esticar os braços', forca: 'Puxe até o peito, com os cotovelos para cima' },
  'Rotação externa na polia': { id: 'rotacao-externa-polia', comeco: 0, volta: 'Volte devagar, cotovelo colado no corpo', forca: 'Gire o antebraço para fora' },
  'Rotação interna na polia': { id: 'rotacao-interna-polia', comeco: 0, volta: 'Volte devagar, cotovelo colado no corpo', forca: 'Gire o antebraço para dentro' },
  'Rotação externa com halter': { id: 'rotacao-externa-halter', comeco: 0, volta: 'Desça devagar, cotovelo junto do corpo', forca: 'Gire o antebraço para cima' },
  'Encolhimento na polia': { id: 'encolhimento-polia', comeco: 0, volta: 'Desça os ombros devagar', forca: 'Suba os ombros até as orelhas' },
  'Encolhimento por trás': { id: 'encolhimento-tras', comeco: 0, volta: 'Desça os ombros devagar', forca: 'Suba os ombros até as orelhas' },
  'Encolhimento na máquina': { id: 'encolhimento-maquina', comeco: 0, volta: 'Desça os ombros devagar', forca: 'Suba os ombros até as orelhas' },
  'Rosca punho': { id: 'rosca-punho', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba só com os punhos' },
  'Rosca punho inversa': { id: 'rosca-punho-inversa', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba o dorso das mãos' },
  'Extensão de punho com barra': { id: 'rosca-punho-inversa', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba o dorso das mãos' },
  'Rosca punho com halteres': { id: 'rosca-punho-halteres', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba só com os punhos' },
  'Rosca punho na polia': { id: 'rosca-punho-polia', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba só com os punhos' },
  'Rosca punho sentado com barra': { id: 'rosca-punho-sentado', comeco: 0, volta: 'Desça devagar, só com os punhos', forca: 'Suba só com os punhos' },
  'Rosca punho atrás do corpo': { id: 'rosca-punho-tras', comeco: 0, volta: 'Desça devagar, soltando os punhos', forca: 'Suba só com os punhos, apertando' },
  'Rolo de punho': { id: 'rolo-punho', comeco: 0, volta: 'Desenrole devagar, girando os punhos', forca: 'Enrole a corda girando os punhos' },
  'Agachamento no banco': { id: 'agachamento-banco', comeco: 1, volta: 'Desça até tocar o banco de leve', forca: 'Suba sem relaxar, soltando o ar' },
  'Agachamento base aberta': { id: 'agachamento-aberto', comeco: 1, volta: 'Desça empurrando os joelhos para fora', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento base fechada': { id: 'agachamento-fechado', comeco: 1, volta: 'Desça controlando, com os pés próximos', forca: 'Suba empurrando pelos calcanhares' },
  'Agachamento sumô': { id: 'agachamento-sumo', comeco: 1, volta: 'Desça na vertical abrindo os joelhos', forca: 'Suba apertando o bumbum, soltando o ar' },
  'Agachamento hack com barra': { id: 'agachamento-hack-barra', comeco: 0, volta: 'Desça a barra atrás das pernas', forca: 'Empurre o chão até ficar em pé' },
  'Avanço lateral com barra': { id: 'avanco-lateral', comeco: 1, volta: 'Desça sobre uma perna, com a outra esticada', forca: 'Empurre o chão e volte ao meio' },
  'Subida no banco': { id: 'subida-banco', comeco: 0, volta: 'Desça devagar, controlando', forca: 'Suba empurrando com o pé de cima' },
  'Subida no banco com barra': { id: 'subida-banco-barra', comeco: 0, volta: 'Desça devagar, controlando', forca: 'Suba empurrando com o pé de cima' },
  'Afundo no Smith': { id: 'afundo-smith', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Agachamento com kettlebells': { id: 'agachamento-kettlebells', comeco: 1, volta: 'Desça com o peito alto', forca: 'Empurre o chão e suba, soltando o ar' },
  'Cadeira extensora unilateral': { id: 'extensora-unilateral', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Estique um joelho, depois troque de perna' },
  'Flexora em pé': { id: 'flexora-pe', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Leve o calcanhar até o bumbum' },
  'Flexora na bola': { id: 'flexora-bola', comeco: 0, volta: 'Estique as pernas devagar, quadril no alto', forca: 'Puxe a bola em direção ao bumbum' },
  'Ponte com bola': { id: 'ponte-bola', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril até alinhar o corpo' },
  'Ponte de glúteo com barra': { id: 'ponte-barra', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril apertando o bumbum' },
  'Pull through na polia': { id: 'pull-through', comeco: 0, volta: 'Leve o quadril para trás, costas retas', forca: 'Volte até ficar ereto, apertando o bumbum' },
  'Leg press no Smith': { id: 'leg-smith', comeco: 0, volta: 'Desça os joelhos devagar até o peito', forca: 'Empurre a barra, sem travar os joelhos' },
  'Flexora nórdica': { id: 'nordica', comeco: 1, volta: 'Desça o tronco devagar, com o corpo reto', forca: 'Volte puxando com a parte de trás da coxa' },
  'Extensão reversa': { id: 'extensao-reversa', comeco: 0, volta: 'Desça as pernas devagar', forca: 'Suba as pernas até a linha do corpo' },
  'Glúteo na máquina': { id: 'gluteo-maquina', comeco: 0, volta: 'Volte a perna devagar', forca: 'Empurre a perna para trás, apertando o bumbum' },
  'Adução na polia': { id: 'aducao-polia', comeco: 0, volta: 'Volte a perna devagar', forca: 'Cruze a perna na frente da outra' },
  'Coice sem peso': { id: 'coice', comeco: 0, volta: 'Volte o joelho devagar', forca: 'Estique a perna para trás e para cima' },
  'Panturrilha no Smith': { id: 'panturrilha-smith', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha em pé com barra': { id: 'panturrilha-barra', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha burrinho': { id: 'panturrilha-burrinho', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha sentado com barra': { id: 'panturrilha-sentado-barra', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Panturrilha sentado unilateral': { id: 'panturrilha-sentado-unilateral', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta do pé, depois troque de perna' },
  'Leg press pés juntos': { id: 'leg-juntos', comeco: 0, volta: 'Desça devagar até 90 graus no joelho', forca: 'Empurre sem travar os joelhos' },
  'Panturrilha no leg press': { id: 'panturrilha-leg', comeco: 0, volta: 'Volte devagar até esticar a panturrilha', forca: 'Empurre com a ponta dos pés' },
  'Panturrilha na máquina de pernas': { id: 'panturrilha-leg', comeco: 0, volta: 'Volte devagar até esticar a panturrilha', forca: 'Empurre com a ponta dos pés' },
  'Abdominal na máquina': { id: 'abdominal-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Curve o tronco para a frente, soltando o ar' },
  'Abdominal oblíquo': { id: 'abdominal-obliquo', comeco: 0, ciclo: 5, volta: 'Desça devagar e troque de lado', forca: 'Leve o cotovelo na direção do joelho contrário' },
  'Abdominal cruzado': { id: 'abdominal-obliquo', comeco: 0, ciclo: 5, volta: 'Desça devagar e troque de lado', forca: 'Leve o cotovelo na direção do joelho contrário' },
  'Abdominal completo': { id: 'abdominal-completo', comeco: 0, volta: 'Desça devagar, controlando', forca: 'Suba o tronco até perto dos joelhos' },
  'Abdominal completo com pernas dobradas': { id: 'abdominal-canivete', comeco: 0, volta: 'Desça devagar, esticando o corpo', forca: 'Suba o tronco e os joelhos juntos' },
  'Abdominal declinado': { id: 'abdominal-declinado', comeco: 0, volta: 'Desça devagar, sem soltar o corpo', forca: 'Suba o tronco, soltando o ar' },
  'Abdominal na bola': { id: 'abdominal-bola', comeco: 0, volta: 'Desça devagar, esticando sobre a bola', forca: 'Curve o tronco para cima, soltando o ar' },
  'Abdominal com peso': { id: 'abdominal-peso', comeco: 0, volta: 'Desça devagar, com o peso no peito', forca: 'Suba o tronco apertando a barriga' },
  'Toque no calcanhar': { id: 'toque-calcanhar', comeco: 0, volta: 'Incline para um lado', forca: 'Incline para o outro lado, tocando o calcanhar' },
  'Rolinho abdominal': { id: 'rolinho', comeco: 1, volta: 'Role para a frente sem arquear as costas', forca: 'Volte puxando com a barriga' },
  'Rolinho com barra': { id: 'rolinho-barra', comeco: 1, volta: 'Role para a frente sem arquear as costas', forca: 'Volte puxando com a barriga' },
  'Escalador': { id: 'escalador', comeco: 0, ciclo: 1.5, volta: 'Troque de perna sem subir o quadril', forca: 'Traga o joelho até o peito' },
  'Recolhimento de pernas na bola': { id: 'recolhimento-bola', comeco: 0, volta: 'Estique as pernas devagar', forca: 'Puxe os joelhos até o peito' },
  'Dead bug': { id: 'dead-bug', comeco: 0, ciclo: 5.5, volta: 'Volte ao meio e troque de lado', forca: 'Estique um braço e a perna contrária' },
  'Pallof press': { id: 'pallof', comeco: 0, volta: 'Traga as mãos de volta ao peito', forca: 'Estique os braços sem deixar o corpo girar' },
  'Rotação na polia': { id: 'rotacao-polia', comeco: 0, volta: 'Volte devagar, controlando o giro', forca: 'Puxe em diagonal para baixo, girando o tronco' },
  'Rotação de baixo para cima': { id: 'rotacao-baixo-cima', comeco: 0, volta: 'Volte devagar, controlando o giro', forca: 'Leve em diagonal para cima, girando o tronco' },
  'Abdominal sentado na polia': { id: 'abdominal-sentado-polia', comeco: 0, volta: 'Volte devagar, sem mexer o quadril', forca: 'Curve o tronco para a frente, soltando o ar' },
  'Flexão lateral com halter': { id: 'flexao-lateral', comeco: 0, volta: 'Incline devagar para o lado do halter', forca: 'Suba usando a lateral da barriga' },
  'Prancha lateral': { id: 'prancha-lateral', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril até o corpo ficar reto' },
  'Esteira': { id: 'esteira', comeco: 0, ciclo: 0.75, volta: 'Passada natural, sem bater o pé', forca: 'Olhe para a frente, com o corpo solto' },
  'Caminhada na esteira': { id: 'caminhada-esteira', comeco: 0, ciclo: 1.15, volta: 'Postura reta, ombros soltos', forca: 'Caminhe em ritmo firme' },
  'Caminhada do fazendeiro': { id: 'fazendeiro', comeco: 0, ciclo: 1.2, volta: 'Peito aberto e ombros firmes', forca: 'Caminhe com passos curtos' },
  'Bicicleta': { id: 'bicicleta', comeco: 0, ciclo: 1.1, volta: 'Joelho quase reto no ponto mais baixo', forca: 'Pedale em ritmo constante' },
  'Bicicleta reclinada': { id: 'bicicleta-reclinada', comeco: 0, ciclo: 1.1, volta: 'Costas apoiadas no encosto', forca: 'Pedale em ritmo constante' },
  'Elíptico': { id: 'eliptico', comeco: 0, ciclo: 1.5, volta: 'Pé inteiro na plataforma', forca: 'Movimento contínuo, usando também os braços' },
  'Escada': { id: 'escada', comeco: 0, ciclo: 1.7, volta: 'Pise com o pé inteiro', forca: 'Suba em ritmo constante, tronco reto' },
  'Remo': { id: 'remo', comeco: 0, volta: 'Estique os braços, incline e dobre os joelhos', forca: 'Empurre com as pernas, depois puxe à barriga' },
  'Pular corda': { id: 'pular-corda', comeco: 0, ciclo: 0.72, volta: 'Gire a corda com os punhos', forca: 'Salte baixo, na ponta dos pés' },
  'Corda naval': { id: 'corda-naval', comeco: 0, ciclo: 0.8, volta: 'Joelhos dobrados e coluna reta', forca: 'Faça ondas rápidas, um braço de cada vez' },
  'Supino reto com barra': { id: 'supino', comeco: 1, volta: 'Desça devagar até o peito', forca: 'Empurre para cima, soltando o ar' },
  'Rosca simultânea com halteres': { id: 'rosca', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Tríceps na polia com barra': { id: 'triceps', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Leg press': { id: 'leg', comeco: 1, volta: 'Desça até o joelho fazer 90 graus', forca: 'Empurre sem travar o joelho, soltando o ar' }
};
const COLUNAS = 8, LADO = 560;
const animacaoDe = nome => Object.hasOwn(ANIMACOES, nome) ? ANIMACOES[nome] : null;
const arquivoAnimacao = a => `anim/${a.id}-${dados.perfil?.sexo === 'm' ? 'mulher' : 'homem'}.webp?v=2`;
const arquivoCapa = a => arquivoAnimacao(a).replace('anim/', 'anim/p/');
const bonecoDe = (nome, legenda = true) => { const a = animacaoDe(nome); return `<canvas class="boneco" width="${LADO}" height="${LADO}" data-boneco="${esc(nome)}" role="img" aria-label="Animação: ${esc(nome)}"></canvas>${legenda ? `<p class="frase" aria-hidden="true">${a.volta}</p>` : ''}`; };
// Volta controlada em 2,3 s, para um instante, faz força em 1,3 s e segura um pouco
const TEMPOS = [2.3, .2, 1.3, .7], CICLO = TEMPOS.reduce((a, b) => a + b);
function momento(t) {
  t %= CICLO;
  // O corpo humano acelera e freia assim; na força, a arrancada é mais forte e o fim, mais lento
  const suave = x => x * x * x * (10 - 15 * x + 6 * x * x);
  if (t < TEMPOS[0]) return [1 - suave(t / TEMPOS[0]), 'volta'];
  if ((t -= TEMPOS[0]) < TEMPOS[1]) return [0, 'volta'];
  if ((t -= TEMPOS[1]) < TEMPOS[2]) return [suave((t / TEMPOS[2]) ** .82), 'forca'];
  return [1 - .012 * (1 - Math.cos((t - TEMPOS[2]) / TEMPOS[3] * Math.PI * 2)), 'forca'];
}
// Movimentos que dão a volta, como correr e pedalar
const volteio = v => [v % 1, v % 1 < .5 ? 'forca' : 'volta'];
const folhas = new Map();
function folhaDe(url) {
  let i = folhas.get(url);
  if (!i) {
    i = new Image(); i.onerror = () => folhas.delete(url); i.src = url; folhas.set(url, i);
    // Só as duas últimas ficam na memória
    if (folhas.size > 2) folhas.delete(folhas.keys().next().value);
  }
  return i;
}
let quadroBoneco = 0, ultimoQuadro = 0;
// Quando a tela é refeita no meio do movimento, o boneco continua de onde estava
const ritmoBoneco = new Map();
function desenharBonecos(agora) {
  const telas = document.querySelectorAll('canvas[data-boneco]');
  if (!telas.length) { quadroBoneco = 0; return; }
  quadroBoneco = requestAnimationFrame(desenharBonecos);
  if (agora - ultimoQuadro < 14 && ![...telas].some(c => !c.t0)) return;
  ultimoQuadro = agora;
  telas.forEach(c => {
    // Com uma janela por cima, o da tela de trás descansa
    if (janela.open && !janela.contains(c)) return;
    const a = animacaoDe(c.dataset.boneco), f = folhaDe(arquivoAnimacao(a)), ver = c.closest('[data-ver]')?.dataset.ver || (calmo.matches ? '0' : 'auto');
    if (!f.complete || !f.naturalWidth) return;
    const qual = c.dataset.boneco + janela.contains(c), antes = ritmoBoneco.get(qual);
    if (!c.t0) {
      const segue = antes && agora - antes.visto < 500;
      c.t0 = segue ? antes.t0 : agora - (a.comeco ? 0 : TEMPOS[0] + TEMPOS[1]) * 1000;
      if (segue) c.style.transition = 'none';
    }
    ritmoBoneco.set(qual, { t0: c.t0, visto: agora });
    const inicio = c.t0, [e, fase] = ver === 'auto' ? (a.ciclo ? volteio((agora - inicio) / 1000 / a.ciclo) : momento((agora - inicio) / 1000)) : a.ciclo ? volteio(ver / 2) : [ver === '0' ? a.comeco : 1 - a.comeco, a.comeco === +ver ? 'forca' : 'volta'];
    const posicoes = Math.round(f.naturalHeight / (f.naturalWidth / COLUNAS)) * COLUNAS, p = e * (posicoes - (a.ciclo ? 0 : 1)), chave = f.src + p.toFixed(2);
    if (c.feito === chave) return;
    c.feito = chave;
    const x = c.getContext('2d'), k = f.naturalWidth / COLUNAS, // 4 pontos para dentro: a borda tem restos do quadro vizinho
      um = n => x.drawImage(f, n % COLUNAS * k + 4, Math.floor(n / COLUNAS) * k + 4, k - 8, k - 8, 0, 0, LADO, LADO), base = Math.floor(p),
      // Entre dois quadros, a passagem é rápida, para não aparecer imagem dupla
      junto = Math.min(1, Math.max(0, (p - base - .3) / .4));
    x.globalAlpha = 1; um((junto < 1 ? base : base + 1) % posicoes);
    if (junto > 0 && junto < 1) { x.globalAlpha = junto; um((base + 1) % posicoes); }
    c.classList.add('pronto');
    const l = c.parentNode.querySelector('.frase');
    if (l && l.dataset.fase !== fase) { l.dataset.fase = fase; l.textContent = a[fase]; }
  });
}
const animarBonecos = () => {
  const novo = document.querySelector('canvas[data-boneco]:not(.pronto)');
  if (novo || !quadroBoneco) { cancelAnimationFrame(quadroBoneco); quadroBoneco = 0; if (novo) desenharBonecos(performance.now()); }
};
new MutationObserver(animarBonecos).observe(document.body, { childList: true, subtree: true });
// Sem sexo na ficha: escolhe o boneco ali mesmo
const escolherBoneco = nome => animacaoDe(nome) && !dados.perfil?.sexo ? `<div class="linha qual-boneco"><span class="cresce">Qual boneco?</span><div class="pilulas"><button data-a="sexoBoneco" data-v="h">Homem</button><button data-a="sexoBoneco" data-v="m">Mulher</button></div></div>` : '';
Object.assign(acoes, { sexoBoneco: d => { dados.perfil = { ...dados.perfil, sexo: d.v }; $('.qual-boneco', janela)?.remove(); } });
