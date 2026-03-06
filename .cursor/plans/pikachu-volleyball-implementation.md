## Pikachu Volleyball 구현 플랜

이 플랜은 현재 `index.html` / `game.js` 기반의 단일 파일 구현을, `.cursor/rules`에 정의된 네 가지 규칙(`entities`, `rendering-assets`, `physics-engine`, `game-system`)을 만족하는 구조로 확장/리팩터링하기 위한 단계별 가이드입니다.

---

## 1. 파일 구조 및 모듈 분리

- **목표**: 현재 `game.js`에 응집된 로직을 역할별 모듈로 분리하여, 룰 파일의 `globs` 구조와 정렬시키기.
- **타겟 구조 (1차 버전)**:
  - `src/constants.js` — 물리/게임 상수 정의 (`physics-engine` 룰 1. 참조)
  - `src/core/physics/Physics.js` — 공통 물리/충돌 유틸
  - `src/entities/Player.js` — 플레이어 엔티티 + 상태머신
  - `src/entities/Ball.js` — 공 엔티티 + 특수 동작(스핀, 최고점 판정)
  - `src/entities/Net.js` — 네트 엔티티(충돌용 히트박스)
  - `src/renderer/Renderer.js` — 캔버스 초기화, 레이어링, 픽셀 렌더링
  - `src/renderer/SpriteAnimator.js` — 스프라이트 시트 애니메이션 관리
  - `src/assets/AssetLoader.js` — 이미지/사운드 로딩 및 캐싱
  - `src/systems/InputHandler.js` — 입력 맵핑/스냅샷
  - `src/systems/ScoreManager.js` — 점수/서브권/승리 판정
  - `src/systems/GameState.js` — 게임 상태머신(`MENU`, `READY`, `PLAYING`, `SCORED`, `GAMEOVER`, `PAUSED`)
  - `src/systems/GameLoop.js` — `update` / `draw` 분리된 게임 루프
  - `src/main.js` — 부트스트랩, 초기화, 엔티티/시스템 연결

### To‑Do

- **파일 구조 정의**
  - 위 구조대로 `src/` 디렉토리와 하위 폴더 생성.
  - `index.html`에서 `<script src="game.js">` → `<script type="module" src="src/main.js">`로 전환.
- **기존 코드 분해**
  - `game.js`의 상수, 입력, 물리, 렌더링, 게임 상태 관련 코드 블록을 각각 대응 모듈로 옮기는 리팩터링 계획 수립 (아래 각 섹션에 세부 To‑Do 포함).

---

## 2. 상수 및 물리 유틸 정의 (`physics-engine`)

- **목표**: 모든 물리/게임 상수를 `src/constants.js`에서 관리하고, 충돌/물리 계산을 공통 유틸로 분리.

### 설계

- `src/constants.js`
  - 캔버스/코트:
    - `CANVAS_WIDTH`, `CANVAS_HEIGHT`
    - `FLOOR_Y`, `NET_WIDTH`, `NET_HEIGHT`, `NET_X`
  - 플레이어:
    - `PLAYER_WIDTH`, `PLAYER_HEIGHT`
    - `PLAYER_MOVE_ACCEL`, `PLAYER_AIR_ACCEL`
    - `PLAYER_MAX_SPEED_X`, `PLAYER_MAX_FALL_SPEED`
    - `JUMP_VELOCITY`
  - 공:
    - `BALL_RADIUS`
    - `BALL_BASE_SPEED_X`
    - `BALL_RESTITUTION_FLOOR`, `BALL_RESTITUTION_WALL`, `BALL_RESTITUTION_NET`
    - `BALL_SPIN_FACTOR`
  - 전역 물리:
    - `GRAVITY`
    - `AIR_FRICTION`, `GROUND_FRICTION`
  - 게임:
    - `WIN_SCORE` (기존 `7` 유지 또는 옵션화)
    - `ROUND_DELAY`

- `src/core/physics/Physics.js`
  - 벡터/스칼라 유틸:
    - `clamp`, `length`, `normalize`, `dot`, `reflect`
  - 충돌 판정:
    - `intersectsAABB(a, b)`
    - `intersectsCircle(circle, rect)`
    - `intersectsCircleRect(circle, rect)` (네트/플레이어와 공 충돌용)
  - 충돌 반응:
    - `resolveBallFloorCollision(ball)`
    - `resolveBallWallCollision(ball)`
    - `resolveBallNetCollision(ball, net)`
    - `resolveBallPlayerCollision(ball, player, options)` — 스파이크/머리 박기 각도 계산 포함

### To‑Do

- **상수 모듈 생성**
  - `game.js` 상단에 있는 상수들을 `constants.js`로 옮기고 import하도록 변경.
- **Physics 유틸 구현**
  - 현재 `game.js`의 네트/플레이어 충돌/반응 로직을 `Physics.js`로 분리.
  - `updatePhysics(dt)` 루틴에서 `Physics` 함수를 호출하도록 정리.
- **Terminal Velocity / 마찰 적용**
  - 플레이어/공 속도 업데이트 시 `MAX_FALL_SPEED`, 마찰 계수 적용 로직 추가.

---

## 3. 엔티티 설계 (`entities`)

- **목표**: 플레이어/공/네트를 클래스로 분리하고, 특히 플레이어는 상태 머신 기반으로 구현.

### 3.1 Player 엔티티

- 파일: `src/entities/Player.js`
- 상태 정의:
  - `IDLE`, `WALK`, `JUMP`, `FALL`, `SPIKE`, `WIN`, `LOSE`
- 주요 속성:
  - 위치/속도: `x`, `y`, `vx`, `vy`
  - 크기: `width`, `height`
  - 상태: `state`, `facing` (`"left"` | `"right"`)
  - 입력 매핑: `inputConfig` (`left`, `right`, `jump`, `spike` 등 논리 키 이름)
  - 애니메이션: `animator`, `frameIndex`, `tickCount`
- 메서드 초안:
  - `setState(nextState)`
  - `handleInput(inputSnapshot)`
  - `applyPhysics(dt)`
  - `update(dt, inputSnapshot)`
  - `draw(ctx)`
  - `getHitbox()` — AABB 반환

### 3.2 Ball 엔티티

- 파일: `src/entities/Ball.js`
- 주요 속성:
  - `x`, `y`, `vx`, `vy`, `radius`
  - `spin` (회전량), `prevVy` (최고점 판정용)
- 메서드 초안:
  - `update(dt, { players, net })` — 중력, 마찰, 충돌 포함
  - `applySpin(dt)` — 회전량 업데이트
  - `checkApex(callback)` — 최고점 도달 시 콜백 호출
  - `resetForServe(servingSide, players)` — 득점 후 초기화
  - `draw(ctx)`

### 3.3 Net 엔티티

- 파일: `src/entities/Net.js`
- 속성:
  - `x`, `y`, `width`, `height`
- 메서드:
  - `getHitbox()`
  - `draw(ctx)` — 렌더링은 현재 `renderNet` 로직을 옮김

### To‑Do

- **Player 클래스 구현**
  - 기존 `playerLeft`, `playerRight` 오브젝트를 `new Player(...)`로 대체.
  - 점프/이동 로직을 `Player.update()` / `Player.handleInput()` 안으로 이동.
  - 상태머신 초안: 지면 / 공중 / 공격 / 승리/패배 상태에 따라 애니메이션/제어 달리 처리.
- **Ball 클래스 구현**
  - 현재 `ball` 오브젝트를 클래스로 교체하고, 물리 업데이트를 메서드화.
  - 속도 변화에서 y속도의 부호 변화로 최고점 이벤트(`onApex`) 트리거.
- **Net 클래스 구현**
  - 네트 AABB 정보를 이 클래스에서 제공하고, 렌더링도 담당.

---

## 4. 렌더링 & 에셋 파이프라인 (`rendering-assets`)

- **목표**: 픽셀 아트 친화적 렌더링과 중앙집중식 에셋 로더 도입, 스프라이트 시트 애니메이션 구조화.

### 4.1 Renderer

- 파일: `src/renderer/Renderer.js`
- 역할:
  - 캔버스 생성/초기화 (`imageSmoothingEnabled = false`)
  - 레이어별 렌더 순서 유지:
    - `drawBackground()`
    - `drawNet(net)`
    - `drawPlayers(players)`
    - `drawBall(ball)`
    - `drawUI(uiState)`
    - (선택) `drawDebug(hitboxes)` when `DEBUG_MODE`
  - 모든 좌표를 정수화하여 `drawImage` / `fillRect` / `arc` 호출.

### 4.2 AssetLoader

- 파일: `src/assets/AssetLoader.js`
- API:
  - `loadAssets(assetManifest): Promise<Assets>`
  - `getImage(key)`, `getSound(key)`
- 구현:
  - 이미지: `new Image()` + `onload` → 캐싱.
  - 사운드: `AudioContext` 사용 또는 `HTMLAudioElement` 풀.
  - `Promise.all`로 모든 리소스 로딩 완료 후에만 게임 루프 시작.

### 4.3 SpriteAnimator

- 파일: `src/renderer/SpriteAnimator.js`
- 역할:
  - 스프라이트 시트 기반 프레임 관리 (`frameIndex`, `tickCount`, `frameDuration`).
  - JSON 메타데이터로부터 특정 애니메이션(`idle`, `walk`, `jump`, `spike`, `win`, `lose`)의 프레임 목록 조회.
- API:
  - `constructor(spriteSheetImage, metadata)`
  - `play(animationName)`
  - `update(dt)`
  - `draw(ctx, x, y, options)` — flip 여부 등.

### To‑Do

- **Renderer 도입**
  - 현재 `render*` 함수들을 `Renderer` 클래스로 옮기고, `main.js`에서 인스턴스 생성.
  - `ctx.imageSmoothingEnabled = false` 설정 추가.
- **AssetLoader 구현**
  - 최소한의 더미 스프라이트/사운드(플레이스홀더)와 함께 로딩 파이프라인 구축.
  - 로딩 전에는 “Loading…” 텍스트만 표시.
- **SpriteAnimator 초안**
  - 단색 도형 렌더링을 유지하되, 나중에 스프라이트 시트로 갈아끼울 수 있도록 인터페이스만 먼저 설계.

---

## 5. 입력 시스템 & 버퍼링 (`game-system`)

- **목표**: 키보드 이벤트를 논리 입력으로 추상화하고, 프레임별 스냅샷을 제공하는 `InputHandler` 구축.

### 설계

- 파일: `src/systems/InputHandler.js`
- 논리 키:
  - `PLAYER1_LEFT`, `PLAYER1_RIGHT`, `PLAYER1_JUMP`, `PLAYER1_SPIKE`
  - `PLAYER2_LEFT`, `PLAYER2_RIGHT`, `PLAYER2_JUMP`, `PLAYER2_SPIKE`
  - `PAUSE`, `START`, `RESTART`, `MENU_BACK` 등
- API:
  - `constructor(keyMap)` — 실제 키(`KeyA`, `ArrowLeft` 등) → 논리 키 매핑
  - `attach()` / `detach()` — `window.addEventListener` 관리
  - `snapshot()` — 현재 프레임에서의 입력 상태 객체 반환

### To‑Do

- **InputHandler 구현**
  - 기존 `onKeyDown` / `onKeyUp`에서 `keys` 객체를 직접 수정하던 방식을 InputHandler로 교체.
  - `Player.update()`에서 논리 키 기반 입력 스냅샷 사용.
- **버퍼 입력 고려**
  - 점프/스파이크 등의 짧은 입력을 놓치지 않도록, `pressedThisFrame` 같은 플래그를 스냅샷에 포함하는 구조 마련.

---

## 6. 게임 상태 & 점수/서브 관리 (`game-system`)

- **목표**: 게임의 상태머신과 승/패, 서브권 전환을 깔끔하게 분리.

### 6.1 GameState 시스템

- 파일: `src/systems/GameState.js`
- 상태:
  - `MENU`, `READY`, `PLAYING`, `SCORED`, `GAMEOVER`, `PAUSED`
- API:
  - `getState()`
  - `setState(nextState, payload?)`
  - 상태 전이 시 초기화 로직:
    - `MENU` → 초기 점수/서브 리셋
    - `READY` → 공 위치 리셋, 카운트다운
    - `PLAYING` → 입력/물리 활성화
    - `SCORED` → 점수 갱신, 승리 여부 판정 후 `READY` or `GAMEOVER`
    - `GAMEOVER` → 승리 메시지/재시작 대기

### 6.2 ScoreManager

- 파일: `src/systems/ScoreManager.js`
- 역할:
  - `scoreLeft`, `scoreRight`, `serveSide`, `targetScore` 관리
  - 공이 바닥에 닿았을 때 `onGroundHit(side)` 이벤트 처리
  - 득점 시 서브권 전환 규칙 반영

### To‑Do

- **GameState/ScoreManager 연결**
  - `Ball`가 바닥에 닿을 때 `ScoreManager.onGroundHit(side)` 호출.
  - ScoreManager는 점수/서브 갱신 후 GameState에 `SCORED`/`GAMEOVER` 상태 전이 요청.
- **기존 로직 치환**
  - `game.js`의 `checkScoreAndRound()`를 ScoreManager + GameState 조합으로 대체.

---

## 7. 게임 루프 & Update/Draw 분리 (`game-system`)

- **목표**: `requestAnimationFrame` 기반의 고정/가변 timestep 처리와 update/draw 분리.

### 설계

- 파일: `src/systems/GameLoop.js`
- 책임:
  - `start()`, `stop()` — 메인 루프 제어
  - `update(dt)` — 물리/상태 업데이트
  - `draw()` — Renderer 호출
  - 현재는 가변 timestep(현 구현 유지) 사용, 추후 fixed timestep 도입 여지 남김.

### To‑Do

- **GameLoop 모듈화**
  - `game.js`의 `initGame` / `gameLoop`를 `GameLoop` / `main.js`로 분리.
  - `window.addEventListener("load", ...)` 에서는 `main()`만 호출하게 단순화.

---

## 8. UI & 오버레이 (`game-system`)

- **목표**: 점수/메시지/일시정지 오버레이를 UI 레이어로 명확히 분리.

### 설계

- UI 상태:
  - 현재 점수, 목표 점수, 현재 상태 텍스트, 안내 메시지.
- 구현:
  - Renderer의 `drawUI(uiState)` 함수에서:
    - 상단 점수판
    - 상태에 따른 텍스트(`READY?`, `POINT!`, `GAME OVER`, `PAUSED`)
  - 필요 시 반투명 오버레이(`PAUSED`, `GAMEOVER`).

### To‑Do

- **UI 상태 구조 정의**
  - GameState/ScoreManager에서 UI에 필요한 데이터만 정리해서 Renderer에 넘기기.
- **텍스트 스타일 통일**
  - 폰트/색상/정렬을 한 곳에서 관리(후에 테마를 바꾸기 쉽게).

---

## 9. 사운드 & 이펙트 (`rendering-assets`, `entities`)

- **목표**: 최소한의 효과음과 스파이크/득점 이펙트를 도입해 아케이드 감성 강화.

### 설계

- 효과음 종류:
  - 공 - 플레이어 충돌, 공 - 바닥 충돌, 득점, 게임 승리.
- 이펙트:
  - 스파이크 시 공 뒤 잔상(트레일)
  - 득점 시 화면 플래시 or 텍스트 애니메이션

### To‑Do

- **사운드 로딩**
  - AssetLoader에 사운드 엔트리 추가, 키 기반 재생 함수 제공.
- **이펙트 시스템 초안**
  - 간단한 파티클/잔상 리스트를 `update` / `draw`에 포함.
  - 스파이크/득점 이벤트 시 이펙트 생성.

---

## 10. 디버그 모드 & 튜닝

- **목표**: `DEBUG_MODE` 플래그로 히트박스/앵커 시각화, 물리 튜닝을 쉽게 할 수 있게 함.

### To‑Do

- **DEBUG_MODE 플래그**
  - `src/constants.js` 혹은 별도 설정 파일에 `export const DEBUG_MODE = false;`.
- **히트박스 시각화**
  - Renderer에서 `DEBUG_MODE`가 true이면:
    - Player/Net/Ball의 충돌 영역을 선/반투명 박스로 렌더링.
    - 앵커 포인트(중심점)에 작은 점 표시.
- **물리 파라미터 튜닝**
  - GRAVITY, JUMP_VELOCITY, 마찰 계수 등을 플레이감에 맞게 반복 조정.

---

## 11. 마이그레이션 전략 (`game.js` → 모듈 구조)

- **1단계**: `game.js`를 그대로 두고, 상수/Physics 유틸만 외부 모듈로 추출 후 import.
- **2단계**: Player/Ball/Net 클래스를 도입하고, 기존 오브젝트를 점진적으로 대체.
- **3단계**: InputHandler, GameState, ScoreManager, Renderer, GameLoop를 순차적으로 도입.
- **4단계**: 모든 기능이 `src/` 구조로 이전되면, `game.js`를 thin wrapper(또는 완전 제거)로 정리.

