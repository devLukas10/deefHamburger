# Deef Delivery

**Deef Delivery** é o nome do projeto e do repositório. O aplicativo que é
instalado e executado apresenta-se como **Brasa**. Foi desenvolvido com React
Native e Expo e demonstra os principais fluxos de uma loja: catálogo, carrinho,
checkout, acompanhamento de pedidos, perfil e notificações.

> **Projeto demonstrativo:** os dados e os fluxos de autenticação, pagamento e
> pedidos são locais e simulados. Ainda não existe integração com um backend de
> produção. Não use dados reais de pagamento nem informações sensíveis.

## Funcionalidades

- Cadastro, login e recuperação de acesso demonstrativos.
- Catálogo de produtos, categorias, busca e favoritos.
- Carrinho, cupom e checkout com Express, Paypay, cartão ou dinheiro na entrega.
- Endereço de entrega e acompanhamento dos pedidos.
- Acompanhamento e histórico de pedidos com atualização simulada de status.
- Notificações locais relacionadas aos pedidos.
- Perfil, preferências e cartão salvo para demonstração.

O app persiste dados localmente no dispositivo usando SQLite e AsyncStorage.
Para cartões, guarda apenas um resumo (bandeira, últimos quatro dígitos,
titular e validade); o CVV não é armazenado. Isso não substitui um processador
de pagamentos e não deve ser usado para transações reais.

## Tecnologias

- React Native, Expo SDK 58 e TypeScript.
- Expo Router para rotas e navegação.
- NativeWind para estilos.
- Zustand para estado local.
- Expo SQLite e AsyncStorage para persistência local.
- Lucide para ícones.

## Requisitos

- Node.js e npm.
- Android Studio e um emulador Android, ou um dispositivo Android.
- Para iOS: macOS com Xcode e simulador, ou um dispositivo iOS.

## Executar localmente

```bash
git clone https://github.com/devLukas10/csport.git
cd csport
npm install
npx expo start
```

No terminal do Expo, use `a` para abrir no Android, `i` para abrir no simulador
iOS (macOS e Xcode necessários) ou `w` para abrir a versão web. Também é possível
iniciar diretamente com `npm run android`, `npm run ios` ou `npm run web`.

Alguns recursos nativos podem exigir um dispositivo ou build de desenvolvimento,
em vez do Expo Go. Consulte a [documentação do Expo](https://docs.expo.dev/) para
detalhes sobre a configuração do seu ambiente.

## Verificações

```bash
npm run lint
npx tsc --noEmit
```

## Estrutura do projeto

As rotas são definidas em `src/app/` (Expo Router), e as telas compostas ficam
em `src/components/screens/`.

```text
src/
├── app/                 # Rotas e layouts de navegação
├── components/          # Componentes reutilizáveis e telas
├── constants/           # Constantes de domínio
├── helper/              # Funções auxiliares e formatadores
├── models/              # Tipos e modelos de domínio
├── services/            # Persistência local e regras de negócio
├── store/               # Estado global com Zustand
└── stores/constants/    # Produtos e categorias da loja
```

## Modificar e estender

- **Produtos e categorias:** edite os arquivos em
  `src/stores/constants/`.
- **Telas e navegação:** crie ou ajuste rotas em `src/app/` e suas telas em
  `src/components/screens/`.
- **Regras e persistência:** os serviços em `src/services/` isolam o acesso a
  SQLite, AsyncStorage e os fluxos simulados.
- **Estado compartilhado:** use as stores em `src/store/`.
- **API real:** implemente a comunicação remota nos serviços existentes,
  preservando seus contratos sempre que possível. Substitua as operações locais
  gradualmente e configure autenticação, validação, tratamento de erros e
  armazenamento seguro no backend. Nunca inclua segredos no app ou no
  repositório.

As configurações de plataforma Expo estão em `app.json`. Para mudanças nativas,
consulte a documentação do Expo antes de alterar a configuração.

## Licença e contato

O código original deste projeto está sob a licença [MIT](./LICENSE), que permite
uso, cópia, modificação, distribuição e uso comercial, desde que o aviso de
copyright e a licença acompanhem as cópias ou partes substanciais do código.
Dependências e materiais de terceiros podem ter licenças próprias; verifique-as
antes de reutilizar esses itens.

Precisa de ajuda com uma implementação, integração com API ou personalização?
Abra uma [Issue no repositório](https://github.com/devLukas10/csport/issues) ou
entre em contato pelo [GitHub](https://github.com/devLukas10).
