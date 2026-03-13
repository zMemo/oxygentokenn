# Documentación de Contratos de Solidity
Esta documentacion recolecta todas las funcionalidades, parametros, y capacidades de los diferentes contratos en el ecosistema blockchain correspondientes a Oxygen.


## `ProjectFactory.sol`

### Descripción General

El contrato `ProjectFactory` es el contrato central del sistema, diseñado para actuar como una fábrica para la creación y gestión de todos los contratos y parámetros relacionados con los proyectos específicos de Oxygen. Este contrato maneja el despliegue de los contratos específicos de cada proyecto, como los tokens OM, los contratos de staking, los contratos de generación de OC y los contratos de venta. Además, gestiona contratos globales como el token `OCToken` y el contrato de `BuybackOC`.

Este contrato hereda de `Ownable`, lo que significa que tiene un propietario con privilegios especiales para ejecutar funciones críticas.

### Estructuras, Mapeos y Variables

#### `Project` (struct)

Esta estructura almacena toda la información relevante de un proyecto.

-   `name` (string): El nombre del proyecto (ej. "SELVA2025").
-   `omToken` (ProjectOMToken): La instancia del contrato de token OM específico del proyecto.
-   `generateOCContract` (GenerateOC): La instancia del contrato de generación de OC del proyecto.
-   `stakeContract` (Stake): La instancia del contrato de staking del proyecto.
-   `sellOMContract` (SellOM): La instancia del contrato de venta de OM del proyecto.
-   `totalLandOM` (uint256): La cantidad total de OM para el proyecto.
-   `generateRate` (uint256): La tasa de generación de OC.
-   `stakeRate` (uint256): La tasa de recompensa por staking.
-   `omPrice` (uint256): El precio por OM en USDT.
-   `active` (bool): El estado del proyecto (activo o inactivo).
-   `createdAt` (uint256): La marca de tiempo de creación del proyecto.

#### Variables Globales

-   `globalOCToken` (OCToken): El contrato del token OC global, compartido por todos los proyectos.
-   `globalBuybackOC` (BuybackOC): El contrato de recompra global, compartido por todos los proyectos.
-   `projects` (mapping(string => Project)): Un mapeo que asocia el nombre de un proyecto con su estructura `Project`.
-   `projectNames` (string[]): Un array que almacena los nombres de todos los proyectos creados.
-   `usdtToken` (address): La dirección del contrato del token USDT.

### Eventos

-   `ProjectCreated`: Se emite cuando se crea un nuevo proyecto.
-   `ProjectStatusUpdated`: Se emite cuando se actualiza el estado de un proyecto.

### Funciones

#### `constructor(address _usdtToken)`

Inicializa el contrato `ProjectFactory`.

-   Establece la dirección del contrato USDT.
-   Despliega una nueva instancia del `globalOCToken`.
-   Despliega una nueva instancia del `globalBuybackOC`.

#### `createProject(...)`

Crea un nuevo proyecto con todos sus contratos asociados.

-   **Parámetros**: `_projectName`, `_totalLandOM`, `_generateRate`, `_stakeRate`, `_omPrice`.
-   **Lógica**:
    -   Verifica que el nombre del proyecto no esté vacío y que no exista.
    -   Despliega nuevos contratos: `ProjectOMToken`, `Stake`, `GenerateOC`, `SellOM`.
    -   Autoriza al contrato `generateOCContract` para acuñar (`mint`) nuevos `globalOCToken`.
    -   Almacena la información del nuevo proyecto.
    -   Emite el evento `ProjectCreated`.
-   **Acceso**: Solo el propietario (`onlyOwner`).

#### `updateProjectStatus(string memory _projectName, bool _active)`

Actualiza el estado (activo/inactivo) de un proyecto.

-   **Acceso**: `onlyOwner`.

#### `updateProjectRates(string memory _projectName, uint256 _generateRate, uint256 _stakeRate)`

Actualiza las tasas de generación y de staking de un proyecto.

-   **Lógica**: Actualiza los valores tanto en la estructura `Project` como en los contratos correspondientes (`generateOCContract` y `stakeContract`).
-   **Acceso**: `onlyOwner`.

#### `updateProjectOMPrice(string memory _projectName, uint256 _omPrice)`

Actualiza el precio del token OM para un proyecto.

-   **Lógica**: Actualiza el precio en la estructura `Project` y en el contrato `sellOMContract`.
-   **Acceso**: `onlyOwner`.

#### `updateGlobalOCBuybackPrice(uint256 _ocBuybackPrice)`

Actualiza el precio de recompra del token OC en el contrato global `BuybackOC`.

-   **Acceso**: `onlyOwner`.

#### `addOMToProjectSale(string memory _projectName, uint256 _omAmount)`

Añade tokens OM al contrato de venta de un proyecto.

-   **Lógica**: Transfiere tokens OM desde el propietario del factory al contrato `sellOMContract` del proyecto.
-   **Acceso**: `onlyOwner`.

#### `generateOCForProject(string memory _projectName)`

Dispara la generación de tokens OC para un proyecto.

-   **Lógica**: Llama a la función `generateOC()` en el `generateOCContract` del proyecto.
-   **Acceso**: `onlyOwner`.

#### Funciones de Vista (View)

-   `getProject(string memory _projectName)`: Devuelve todos los detalles de un proyecto específico.
-   `getAllProjects()`: Devuelve un array con los nombres de todos los proyectos.
-   `getProjectCount()`: Devuelve el número total de proyectos creados.
-   `getGlobalOCToken()`: Devuelve la dirección del contrato `globalOCToken`.
-   `getGlobalBuybackOC()`: Devuelve la dirección del contrato `globalBuybackOC`.

#### `setGlobalOCToken(address _newOCToken)`

Permite al propietario cambiar la dirección del contrato `globalOCToken`.

-   **Acceso**: `onlyOwner`.

---

## `ProjectOMToken.sol`

### Descripción General

`ProjectOMToken` es un contrato de token ERC20 que representa el token OM específico de un proyecto. Este token se utiliza para participar en el ecosistema de Oxygen, principalmente para hacer staking y obtener recompensas.

Hereda de varios contratos de OpenZeppelin:
-   `ERC20`: Implementación estándar de un token fungible.
-   `Ownable`: Proporciona un sistema de control de acceso simple con un único propietario.
-   `Pausable`: Permite al propietario pausar y reanudar las transferencias de tokens, lo que puede ser útil en caso de emergencia.

### Funciones

#### `constructor(string memory name, string memory symbol, uint256 initialSupply)`

Inicializa el contrato del token OM.

-   **Parámetros**:
    -   `name`: El nombre del token (ej. "Oxygen Land Token SELVA2025").
    -   `symbol`: El símbolo del token (ej. "OM_SELVA2025").
    -   `initialSupply`: La cantidad inicial de tokens a acuñar.
-   **Lógica**:
    -   Establece el nombre y el símbolo del token.
    -   Acuña (`mints`) la `initialSupply` de tokens y se los asigna al `msg.sender` (el `ProjectFactory` en este caso).

#### `pause()`

Pausa todas las transferencias de tokens.

-   **Acceso**: `onlyOwner`.

#### `unpause()`

Reanuda las transferencias de tokens si estaban pausadas.

-   **Acceso**: `onlyOwner`.

#### `mint(address to, uint256 amount)`

Acuña una nueva cantidad de tokens y los asigna a una dirección específica.

-   **Condición**: No se puede ejecutar si el contrato está pausado (`whenNotPaused`).
-   **Acceso**: `onlyOwner`.

#### `burn(uint256 amount)`

Quema (destruye) una cantidad de tokens del `msg.sender`.

-   **Condición**: No se puede ejecutar si el contrato está pausado (`whenNotPaused`).

#### `_update(address from, address to, uint256 amount)` (override)

Esta es una función interna de ERC20 para integrar la funcionalidad `Pausable`.

-   **Lógica**: Antes de cualquier transferencia, verifica que el contrato no esté pausado.

---

## `ProjectSecureManager.sol`

### Descripción General

El contrato `ProjectSecureManager` implementa un sistema de gobernanza multi-firma (multi-sig) para gestionar las operaciones más críticas del ecosistema Oxygen. En lugar de permitir que un único propietario ejecute acciones sensibles, este contrato requiere que un número mínimo de "aprobadores" dé su consentimiento a través de un sistema de propuestas.

Actúa como una capa de seguridad sobre el `ProjectFactory` y otros contratos importantes, asegurando que las decisiones clave se tomen por consenso.

### Estructuras, Enums y Mapeos

#### `Proposal` (struct)

Almacena los detalles de cada propuesta.

-   `id` (uint256): Identificador único de la propuesta.
-   `proposalType` (ProposalType): El tipo de acción que se propone.
-   `proposer` (address): La dirección que creó la propuesta.
-   `data` (bytes): Los datos codificados de la función que se ejecutará.
-   `approvalCount` (uint256): El número de aprobaciones recibidas.
-   `hasApproved` (mapping(address => bool)): Registra qué aprobadores han votado.
-   `executed` (bool): Indica si la propuesta ya ha sido ejecutada.
-   `createdAt` (uint256): La marca de tiempo de la creación de la propuesta.
-   `description` (string): Una breve descripción de la propuesta.

#### `ProposalType` (enum)

    
Define los diferentes tipos de acciones que se pueden proponer. Incluye operaciones como `CREATE_PROJECT`, `UPDATE_PROJECT_RATES`, `MINT_PROJECT_OM`, `PAUSE_TOKEN`,`ADD_OC_MINTER,ADD_OM_TO_SALE,SET_NFT_BURN_REQUIREMENT,UPDATE_PROJECT_STATUS,UPDATE_GLOBAL_OC_PRICE,UPDATE_PROJECT_OM_PRICE` , etc.

#### Mapeos y Variables

-   `projectFactory` (ProjectFactory): La instancia del contrato `ProjectFactory` que este manager controla.
-   `nftContract` (NFT): La instancia del contrato `NFT`.
-   `approvers` (mapping(address => bool)): Un mapeo para verificar rápidamente si una dirección es un aprobador.
-   `approversList` (address[]): Un array con las direcciones de todos los aprobadores.
-   `requiredApprovals` (uint256): El número de aprobaciones necesarias para ejecutar una propuesta.
-   `proposals` (mapping(uint256 => Proposal)): Almacena todas las propuestas.
-   `proposalCount` (uint256): El contador total de propuestas creadas.

### Eventos

-   `ProposalCreated`: Se emite al crear una nueva propuesta.
-   `ProposalApproved`: Se emite cuando un aprobador aprueba una propuesta.
-   `ProposalExecuted`: Se emite cuando una propuesta se ejecuta con éxito.
-   `ApproverAdded`: Se emite al añadir un nuevo aprobador.
-   `ApproverRemoved`: Se emite al eliminar un aprobador.

### Modificadores

-   `onlyApprover`: Restringe el acceso de una función solo a las direcciones que son aprobadores.

### Funciones

#### `constructor(...)`

Inicializa el `ProjectSecureManager`.

-   **Parámetros**: `_projectFactory`, `_nftContract`, `_approvers`, `_requiredApprovals`.
-   **Lógica**:
    -   Establece las direcciones de los contratos a gestionar.
    -   Configura la lista inicial de aprobadores y el número de aprobaciones requeridas.

#### Funciones de Creación de Propuestas (`propose...`)

Existen varias funciones para proponer diferentes tipos de acciones, como `proposeCreateProject`, `proposeUpdateProjectRates`, etc.

-   **Lógica**:
    -   Codifican la llamada a la función correspondiente del `ProjectFactory` (u otro contrato) en el campo `data` de la propuesta.
    -   Crean una nueva propuesta a través de la función interna `_createProposal`.
-   **Acceso**: `onlyApprover`.

#### `approveProposal(uint256 _proposalId)`

Permite a un aprobador votar a favor de una propuesta.

-   **Lógica**:
    -   Registra la aprobación.
    -   Incrementa el contador de aprobaciones.
    -   Si se alcanza el número de aprobaciones requeridas, ejecuta automáticamente la propuesta.
-   **Acceso**: `onlyApprover`.

#### `executeProposal(uint256 _proposalId)`

Permite a un aprobador ejecutar una propuesta que ya ha alcanzado el número necesario de aprobaciones.

-   **Lógica**: Llama a la función interna `_executeProposal`.
-   **Acceso**: `onlyApprover`.

#### `_executeProposal(uint256 _proposalId)` (internal)

Ejecuta la acción de una propuesta.

-   **Lógica**:
    -   Verifica que la propuesta no haya sido ejecutada previamente.
    -   Realiza una `call` de bajo nivel al contrato objetivo (`ProjectFactory` o `NFT`) con los datos (`data`) almacenados en la propuesta.
    -   Marca la propuesta como ejecutada.

#### Funciones de Gestión de Aprobadores

-   `addApprover(address _approver)`: Añade un nuevo aprobador. **Acceso**: `onlyOwner`.
-   `removeApprover(address _approver)`: Elimina un aprobador existente. **Acceso**: `onlyOwner`.

#### Funciones de Vista (View)

-   `getProposal(uint256 _proposalId)`: Devuelve los detalles de una propuesta.
-   `hasApproved(uint256 _proposalId, address _approver)`: Verifica si un aprobador específico ha aprobado una propuesta.
-   `getApproversCount()`: Devuelve el número total de aprobadores.

---

## `OCToken.sol`

### Descripción General

`OCToken` es un contrato de token ERC20 que representa los "Oxygen Credits" (OC), el token de utilidad central en el ecosistema. Se genera como recompensa por el staking de tokens OM y se puede utilizar para diversas finalidades, como la acuñación de NFTs.

Al igual que otros tokens del proyecto, hereda de:
-   `ERC20`: Implementación estándar de un token.
-   `Ownable`: Para el control administrativo del contrato.
-   `Pausable`: Para detener las transferencias en caso de emergencia.

Una característica distintiva de este contrato es su sistema de acuñación (`minting`). No cualquiera puede crear nuevos tokens OC; solo el propietario del contrato y las direcciones autorizadas como "minters" tienen este privilegio.

### Mapeos y Variables

-   `minters` (mapping(address => bool)): Un mapeo que registra las direcciones autorizadas para acuñar nuevos tokens OC.

### Modificadores

-   `onlyMinter`: Restringe la ejecución de una función a las direcciones que son `owner` o están en la lista de `minters`.

### Funciones

#### `constructor(uint256 initialSupply)`

Inicializa el contrato `OCToken`.

-   **Nombre del Token**: "Oxygen Credits"
-   **Símbolo del Token**: "OC"
-   **Lógica**:
    -   Si se especifica una `initialSupply`, acuña esa cantidad de tokens y se la asigna al creador del contrato.
    -   La principal vía de creación de nuevos tokens OC es a través de contratos autorizados como el `GenerateOC`.

#### `pause()` y `unpause()`

Pausan y reanudan las transferencias de tokens.

-   **Acceso**: `onlyOwner`.

#### Gestión de Minters

-   `addMinter(address _minter)`: El propietario añade una nueva dirección a la lista de `minters`. **Acceso**: `onlyOwner`.
-   `removeMinter(address _minter)`: El propietario elimina una dirección de la lista de `minters`. **Acceso**: `onlyOwner`.

#### `mint(address to, uint256 amount)`

Acuña nuevos tokens OC.

-   **Acceso**: `onlyMinter` (solo el propietario o una dirección autorizada).
-   **Condición**: El contrato no debe estar pausado (`whenNotPaused`).

#### `burn(uint256 amount)`

Quema (destruye) una cantidad de tokens del `msg.sender`.

-   **Condición**: El contrato no debe estar pausado.

#### `burnFrom(address from, uint256 amount)`

Quema tokens de otra cuenta. Esta función está diseñada para ser llamada por otros contratos (como el contrato de NFT) que han recibido previamente la aprobación del usuario para gastar sus tokens.

-   **Lógica**:
    -   Verifica que el `msg.sender` (el contrato NFT, por ejemplo) tenga suficiente `allowance` (permiso) para gastar los tokens de la cuenta `from`.
    -   Reduce el `allowance` y quema los tokens.
-   **Condición**: El contrato no debe estar pausado.

---

## `Stake.sol`

### Descripción General

El contrato `Stake` es donde los usuarios pueden depositar (hacer "stake") sus tokens OM para ganar recompensas en forma de tokens OC. Es una pieza fundamental del ecosistema, ya que incentiva la tenencia del token OM y distribuye el token de utilidad OC.

Este contrato es `Ownable`, permitiendo al propietario gestionar parámetros clave como la tasa de recompensa y la financiación del contrato.

### Mapeos y Variables

-   `omToken` (IERC20): La interfaz del contrato del token OM que se va a stakear.
-   `ocToken` (IERC20): La interfaz del contrato del token OC que se dará como recompensa.
-   `rate` (uint256): La tasa de recompensa que determina cuántos OC se ganan por OM stakeado a lo largo del tiempo.
-   `totalStaked` (uint256): La cantidad total de tokens OM actualmente en stake en el contrato.
-   `stakedBalances` (mapping(address => uint256)): Registra la cantidad de OM que cada usuario ha stakeado.
-   `lastClaimTime` (mapping(address => uint256)): Guarda la última vez que un usuario reclamó sus recompensas, para calcular las nuevas.
-   `pendingOC` (mapping(address => uint256)): Almacena los OC pendientes de ser reclamados por un usuario. (Nota: esta variable parece no utilizarse en el cálculo, el cual se hace en tiempo real).

### Eventos

-   `Staked`: Se emite cuando un usuario deposita OM en el contrato.
-   `Unstaked`: Se emite cuando un usuario retira sus OM del contrato.
-   `Claimed`: Se emite cuando un usuario reclama sus recompensas de OC.

### Funciones

#### `constructor(address _omToken, address _ocToken, uint256 _rate)`

Inicializa el contrato de Staking.

-   **Lógica**: Establece las direcciones de los tokens OM y OC, y la tasa de recompensa inicial.

#### `setRate(uint256 _rate)`

Permite al propietario actualizar la tasa de recompensa.

-   **Acceso**: `onlyOwner`.

#### `stake(uint256 amount)`

Permite a un usuario depositar tokens OM en el contrato.

-   **Lógica**:
    -   Requiere que el usuario haya aprobado previamente al contrato de Stake para gastar sus OM.
    -   Transfiere los OM desde el usuario al contrato.
    -   Actualiza el balance de stake del usuario y el total stakeado.
    -   Inicializa o actualiza `lastClaimTime` para el usuario.

#### `unstake()`

Permite a un usuario retirar todos sus tokens OM del contrato.

-   **Lógica**:
    -   Verifica que el usuario tenga tokens en stake.
    -   Transfiere los OM de vuelta al usuario.
    -   Reinicia el balance de stake del usuario a cero.

#### `claim()`

Permite a un usuario reclamar las recompensas de OC que ha generado.

-   **Lógica**:
    -   Calcula la cantidad de OC a reclamar con la función `calculateOC`.
    -   Transfiere los tokens OC desde el contrato al usuario.
    -   Actualiza `lastClaimTime` del usuario.

#### `calculateOC(address user)` (internal view)

Calcula la cantidad de OC que un usuario ha ganado desde su última reclamación.

-   **Lógica**: La fórmula es `(cantidad_stakeada * tasa * tiempo_transcurrido)`.
-   **Seguridad**: Limita la cantidad a reclamar al balance de OC que realmente posee el contrato, evitando que se prometa más de lo que se puede pagar.

#### `fundStaking(uint256 amount)`

Permite al propietario fondear el contrato con tokens OC para pagar las recompensas.

-   **Lógica**: Transfiere tokens OC desde la billetera del propietario al contrato de Stake.
-   **Acceso**: `onlyOwner`.

#### `getTotalStaked()`

Función de vista que devuelve la cantidad total de OM stakeados en el contrato.

---

## `SellOM.sol`

### Descripción General

El contrato `SellOM` gestiona la venta directa de tokens OM a los usuarios. Actúa como un punto de venta donde los usuarios pueden comprar OM utilizando USDT a un precio predefinido.

Este contrato es `Ownable`, lo que permite al propietario controlar el precio, el inventario de tokens a la venta y retirar los fondos recaudados.

### Variables

-   `usdt` (IERC20): La interfaz del contrato del token USDT, utilizado como medio de pago.
-   `omToken` (IERC20): La interfaz del contrato del token OM que se está vendiendo.
-   `pricePerOM` (uint256): El precio de un token OM expresado en USDT.
-   `availableOM` (uint256): La cantidad de tokens OM que el contrato tiene disponible para vender.

### Eventos

-   `OMTokenSold`: Se emite cuando se completa una compra.
-   `PriceUpdated`: Se emite cuando el propietario actualiza el precio del OM.
-   `InventoryUpdated`: Se emite cuando el inventario de OM a la venta cambia.

### Funciones

#### `constructor(address _usdt, address _omToken, uint256 _pricePerOM, uint256 _availableOM)`

Inicializa el contrato de venta.

-   **Lógica**: Establece las direcciones de los tokens, el precio inicial por OM y la cantidad inicial de OM disponible para la venta.

#### `setPrice(uint256 _pricePerOM)`

Permite al propietario cambiar el precio de venta de los tokens OM.

-   **Acceso**: `onlyOwner`.

#### `addOMToSale(uint256 _omAmount)`

Permite al propietario añadir más tokens OM al inventario del contrato para la venta.

-   **Lógica**: Requiere que el propietario primero apruebe al contrato de venta para que este pueda transferir los OM desde su billetera.
-   **Acceso**: `onlyOwner`.

#### `buyOM(uint256 _omAmount)`

La función principal que permite a cualquier usuario comprar tokens OM.

-   **Lógica**:
    1.  Verifica que haya suficientes OM en el inventario.
    2.  Calcula la cantidad de USDT requerida para la compra.
    3.  Transfiere los USDT desde el comprador a la billetera del `owner` del contrato.
    4.  Transfiere la cantidad comprada de OM al comprador.
    5.  Actualiza el inventario de `availableOM`.

#### `withdrawUnsoldOM()`

Permite al propietario retirar del contrato todos los tokens OM que no se hayan vendido.

-   **Acceso**: `onlyOwner`.

#### Funciones de Vista (View)

-   `getAvailableOM()`: Devuelve la cantidad de OM disponibles para la venta.
-   `getPricePerOM()`: Devuelve el precio actual de un OM en USDT.

---

## `SellOC.sol`

### Descripción General

El contrato `SellOC` es un punto de venta para los tokens OC, funcionando de manera muy similar al contrato `SellOM`. Permite a los usuarios comprar tokens OC directamente utilizando USDT.

Este contrato proporciona una vía de liquidez para los tokens OC, permitiendo que se vendan en el mercado primario a un precio fijado por el propietario del contrato.

### Variables

-   `usdt` (IERC20): La interfaz del contrato del token USDT, usado para los pagos.
-   `ocToken` (IERC20): La interfaz del contrato del token OC que se pone a la venta.
-   `pricePerOC` (uint256): El precio de un token OC en USDT.
-   `availableOC` (uint256): El inventario de tokens OC disponibles para la venta.

### Eventos

-   `OCTokenSold`: Se emite tras una venta exitosa.
-   `PriceUpdated`: Se emite cuando el precio del OC es actualizado.
-   `InventoryUpdated`: Se emite cuando el inventario de OC cambia.

### Funciones

#### `constructor(address _usdt, address _ocToken, uint256 _pricePerOC, uint256 _availableOC)`

Inicializa el contrato de venta de OC.

-   **Lógica**: Configura las direcciones de los tokens, el precio inicial y el inventario inicial.

#### `setPrice(uint256 _pricePerOC)`

Permite al propietario ajustar el precio de venta del token OC.

-   **Acceso**: `onlyOwner`.

#### `addOCToSale(uint256 _ocAmount)`

Permite al propietario añadir más tokens OC al inventario del contrato.

-   **Acceso**: `onlyOwner`.

#### `buyOC(uint256 _ocAmount)`

Permite a cualquier usuario comprar una cantidad específica de tokens OC.

-   **Lógica**:
    1.  Calcula el costo en USDT.
    2.  Transfiere los USDT del comprador al propietario del contrato.
    3.  Transfiere los OC comprados al comprador.
    4.  Reduce el inventario `availableOC`.

#### `withdrawUnsoldOC()`

Permite al propietario retirar los tokens OC que no se han vendido.

-   **Acceso**: `onlyOwner`.

#### Funciones de Vista (View)

-   `getAvailableOC()`: Devuelve la cantidad de OC disponibles para la venta.
-   `getPricePerOC()`: Devuelve el precio actual de un OC en USDT.

---

## `NFT.sol`

### Descripción General

El contrato `NFT` gestiona la creación de "Certificados de Neutralidad de Carbono" (Carbon Neutrality Certificate - CNC) en forma de tokens no fungibles (NFTs) del estándar ERC721.

Este contrato tiene dos características fundamentales que lo distinguen:

1.  **Mecanismo de Acuñación por Quema**: Para crear (mintear) un NFT, el usuario debe quemar (destruir permanentemente) una cantidad predefinida de tokens OC. Esto crea un vínculo directo entre el valor y la escasez del token OC y la creación de estos certificados.
2.  **Tokens Soulbound**: Los NFTs creados por este contrato son "Soulbound", lo que significa que están permanentemente ligados a la billetera que los acuñó y no pueden ser transferidos.

### Variables

-   `ocToken` (OCToken): La instancia del contrato del token OC.
-   `burnRequirement` (uint256): La cantidad de tokens OC que se deben quemar para poder acuñar un nuevo NFT.

### Funciones

#### `constructor(address _ocToken, uint256 _burnRequirement)`

Inicializa el contrato de NFT.

-   **Nombre del Token**: "Carbon Neutrality Certificate"
-   **Símbolo del Token**: "CNC"
-   **Lógica**: Establece la dirección del contrato `ocToken` y el requisito inicial de quema.

#### `_update(address to, uint256 tokenId, address auth)` (override)

Esta función interna de ERC721 se ha sobreescrito para implementar la funcionalidad "Soulbound".

-   **Lógica**: La función verifica que la dirección de origen (`from`) del token sea `address(0)`. Esto solo es cierto durante la acuñación inicial (`_safeMint`). Cualquier intento posterior de transferir el token, donde `from` sería la dirección del propietario actual, fallará.

#### `setBurnRequirement(uint256 _burnRequirement)`

Permite al propietario cambiar la cantidad de OC necesarios para acuñar un NFT.

-   **Acceso**: `onlyOwner`.

#### `burnAndMintCertificate(uint256 ocAmount)`

La función principal que permite a un usuario quemar sus OC para recibir un NFT.

-   **Lógica**:
    1.  Verifica que el usuario esté intentando quemar una cantidad de OC igual o mayor al `burnRequirement`.
    2.  Llama a la función `burnFrom` del contrato `ocToken` para destruir los tokens de la billetera del `msg.sender`. (El usuario debe haber aprobado previamente al contrato NFT para hacer esto).
    3.  Acuña un nuevo NFT y lo asigna al `msg.sender`.

---

## `Buyback.sol` (BuybackOC)

### Descripción General

El contrato `BuybackOC` implementa un mecanismo de recompra para el token OC. Su propósito es ofrecer una opción de liquidez a los poseedores de OC, permitiéndoles vender sus tokens de vuelta al sistema a cambio de USDT a un precio preestablecido.

Este contrato debe ser fondeado con USDT por la administración del proyecto para poder ejecutar las recompras.

### Variables

-   `ocToken` (IERC20): La interfaz del contrato del token OC.
-   `usdt` (IERC20): La interfaz del contrato del token USDT, que se utilizará para pagar por los OC recomprados.
-   `price` (uint256): El precio de recompra, es decir, cuántos USDT se pagarán por cada OC.

### Eventos

-   `OCTokenSold`: Se emite cuando un usuario vende sus OC al contrato.

### Funciones

#### `constructor(address _ocToken, address _usdt, uint256 _price)`

Inicializa el contrato de recompra.

-   **Lógica**: Establece las direcciones de los tokens OC y USDT, y el precio de recompra inicial.

#### `setPrice(uint256 _price)`

Permite al propietario del contrato actualizar el precio de recompra.

-   **Acceso**: `onlyOwner`.

#### `sellOC(uint256 ocAmount)`

Permite a un usuario vender sus tokens OC al contrato.

-   **Lógica**:
    1.  El usuario debe primero aprobar al contrato `BuybackOC` para que este pueda transferir los `ocAmount` desde su billetera.
    2.  El contrato transfiere los OC del usuario a sí mismo.
    3.  El contrato calcula la cantidad de USDT a pagar y se los transfiere al usuario.
    4.  El contrato debe tener un balance suficiente de USDT para cubrir la operación.

---

## `generateOC.sol`

### Descripción General

El contrato `GenerateOC` es el responsable de la creación (acuñación) de nuevos tokens OC. Actúa como el motor central de la economía del token OC, generando nuevos tokens a un ritmo controlado y distribuyéndolos entre los participantes del ecosistema y la propia organización (Oxygen).

La generación de tokens no es continua; se activa manualmente llamando a la función `generateOC()`, que solo puede ser ejecutada por el propietario.

### Variables

-   `ocToken` (OCToken): La instancia del contrato del token OC.
-   `stakeContract` (Stake): La instancia del contrato de Staking.
-   `rate` (uint256): La tasa que define cuántos OC se generan en función del `totalLandOM` y el tiempo.
-   `lastGenerateTime` (uint256): La marca de tiempo de la última vez que se generaron tokens.
-   `totalLandOM` (uint256): Un valor que representa el total de activos del proyecto (ej. tierras) sobre el cual se calcula la generación de OC.

### Eventos

-   `OCGenerated`: Se emite cada vez que se generan nuevos OC, registrando la cantidad total y la porción enviada a los stakers.

### Funciones

#### `constructor(address _ocToken, address _stakeContract, uint256 _rate, uint256 _totalLandOM)`

Inicializa el contrato.

-   **Lógica**: Configura las direcciones de los contratos `ocToken` y `stakeContract`, la tasa de generación y el `totalLandOM`.

#### `setRate(uint256 _rate)`

Permite al propietario actualizar la tasa de generación.

-   **Acceso**: `onlyOwner`.

#### `generateOC()`

La función principal que calcula, acuña y distribuye nuevos tokens OC.

-   **Lógica**:
    1.  Calcula el tiempo transcurrido desde la última generación.
    2.  Calcula el `totalOCGenerated` basado en `totalLandOM`, la `rate` y el tiempo.
    3.  Consulta al `stakeContract` para saber cuántos OM hay en stake (`totalOMStaked`).
    4.  **Distribución**:
        -   Calcula la porción de OC que corresponde a los stakers (`ocForStakers`) de forma proporcional al `totalOMStaked`.
        -   Acuña (`mints`) esa porción y la envía directamente al `stakeContract`.
        -   El resto (`ocForOxygen`) lo acuña y lo envía a la billetera del `owner`.
    5.  Actualiza `lastGenerateTime`.
-   **Acceso**: `onlyOwner`.

#### Funciones de Gestión

-   `setStakeContract(address _stakeContract)`: Permite al propietario cambiar la dirección del contrato de staking. **Acceso**: `onlyOwner`.
-   `setTotalLandOM(uint256 _totalLandOM)`: Permite al propietario actualizar el valor de `totalLandOM`. **Acceso**: `onlyOwner`.

#### `getGenerationInfo()`

Función de vista que devuelve estadísticas clave sobre la configuración de la generación de OC.

---
