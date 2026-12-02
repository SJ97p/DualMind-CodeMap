const repoBase = "https://github.com/sj97p/DualMind-CodeMap/blob/main/";

const evidence = {
  stageSequence: {
    src: "assets/evidence/stage-sequence-flow.gif",
    caption:
      "나레이션이 진행되는 동안 입력을 제한하고, 나레이션 종료 이후 다음 퍼즐/문 개방이 이어지도록 Stage 코루틴 흐름으로 순차 처리했습니다.",
  },
  brainMaze: {
    src: "assets/evidence/brain-maze-entry.gif",
    caption:
      "DFS 백트래킹으로 생성한 미로에 진입한 뒤, 플레이어가 지나간 바닥을 시각적으로 남겨 탐색 피로도를 줄였습니다.",
  },
  pulseScan: {
    src: "assets/evidence/pulse-scan.gif",
    caption:
      "중심에서 퍼져나가는 파장 연출과 OverlapSphere 기반 판정을 맞추어, 보이지 않는 오브젝트가 능력 사용에 반응하는 경험을 만들었습니다.",
  },
  personalitySwitching: {
    src: "assets/evidence/personality-switching.gif",
    caption:
      "인격 전환 시 화면 페이드를 통해 상태 전환을 숨기고, 카메라/입력/오디오 상태를 함께 갱신했습니다.",
  },
  audioNarration: {
    src: "assets/evidence/audio-narration-qwen3-tts.png",
    caption:
      "ComfyUI에서 Qwen3-TTS로 주인격과 보조 인격의 음색을 달리 만든 작업 화면입니다. 보조 인격에는 에코를 더해 심상세계의 내면 목소리처럼 들리게 구성했습니다.",
  },
};

const nodes = {
  overview: {
    kind: "Overview",
    title: "전체 시스템 구조",
    summary:
      "DualMind는 내레이션 중심 진행, 절차적 미로, 두 인격 전환, Pulse Scan을 Stage 시퀀스로 연결한 1인칭 퍼즐 게임입니다.",
    problem:
      "각 기능이 따로 동작하면 내레이션, 입력 가능 상태, 화면 전환, 퍼즐 Trigger, 씬 전환이 서로 어긋날 수 있습니다.",
    solution:
      "Stage Sequence를 중심 흐름으로 두고, Maze, Personality, Pulse, Audio 시스템을 독립 모듈로 나눠 연결했습니다.",
    classes: ["Stage", "StageManager", "MazeGenerator", "PersonalityManager", "PulseWave"],
    graph: `flowchart TD
      stage["스테이지 진행"]
      maze["두뇌 미로"]
      personality["인격 전환"]
      pulse["펄스 스캔"]
      audio["오디오 / 나레이션"]
      interaction["상호작용"]
      ending["멀티 엔딩"]

      stage --> maze
      stage --> personality
      stage --> pulse
      stage --> audio
      stage --> ending
      personality --> interaction
      pulse --> maze

      click stage call selectNode("stage-sequence")
      click maze call selectNode("brain-maze")
      click personality call selectNode("personality-switching")
      click pulse call selectNode("pulse-scan")
      click audio call selectNode("audio-narration")
      click interaction call selectNode("interaction")
      click ending call selectNode("multi-ending")`,
  },
  "stage-sequence": {
    kind: "System",
    title: "스테이지 진행 시스템",
    summary:
      "내레이션, 화면 암전/개안, 입력 잠금, 퍼즐 Trigger, 씬 전환을 코루틴 순서로 제어하는 진행 시스템입니다.",
    problem:
      "내레이션 종료, 입력 허용, 화면 페이드, 퍼즐 완료 대기가 흩어지면 스토리 진행 순서가 꼬일 수 있었습니다.",
    solution:
      "공통 진행은 Stage 추상 클래스에 두고, 각 스테이지가 가상 SequenceRoutine 코루틴과 고유 함수로 자신의 진행을 구현하게 했습니다. 당시에는 공통 흐름을 빠르게 유지하면서 스테이지별 차이를 담기 위한 선택이었습니다.",
    doc: "docs/systems/stage-sequence.md",
    classes: ["Stage", "Stage1", "StageManager", "GameManager", "PostProcessingControl", "SoundManager"],
    graph: `flowchart TD
      scene["씬 로드"]
      manager["StageManager"]
      stage["Stage"]
      routine["SequenceRoutine"]
      narration["DoNarration"]
      eyes["SetEyes / 입력"]
      wait["WaitForTrigger"]
      next["다음 단계"]
      game["GameManager"]

      scene --> manager --> stage --> routine
      routine --> narration
      routine --> eyes
      routine --> wait --> next
      next --> game

      click manager call selectNode("StageManager")
      click stage call selectNode("Stage")
      click routine call selectNode("Stage1")
      click eyes call selectNode("PostProcessingControl")
      click game call selectNode("GameManager")
      click narration call selectNode("SoundManager")`,
  },
  "brain-maze": {
    kind: "System",
    title: "두뇌 미로 생성 시스템",
    summary:
      "감정 테마별 미로를 생성하고, 시작점에서 가장 먼 목표를 배치하는 절차적 퍼즐 시스템입니다.",
    problem:
      "고정 미로는 반복성과 단계별 변화를 보여주기 어렵고, 목표가 가까우면 탐색 경험이 약해집니다.",
    solution:
      "DFS 백트래킹으로 미로를 생성하고, BFS로 가장 먼 도달 가능 셀을 목표 지점으로 선택했습니다.",
    doc: "docs/systems/brain-maze.md",
    classes: ["MazeGenerator", "BrainNerve", "ShaderColorTransition", "Stage1"],
    graph: `flowchart TD
      create["CreateMaze(ColorType)"]
      clear["ClearMaze"]
      generate["GenerateMaze"]
      dfs["DFS 백트래킹"]
      extra["CreateExtraPaths"]
      goal["SetStartAndGoal"]
      bfs["BFS 최장거리 셀"]
      build["BuildMaze"]
      nerve["SetPlayerAndNerve"]

      create --> clear
      create --> generate --> dfs --> extra
      create --> goal --> bfs
      create --> build
      create --> nerve

      click create call selectNode("MazeGenerator")
      click nerve call selectNode("BrainNerve")
      click build call selectNode("MazeGenerator")
      click goal call selectNode("MazeGenerator")`,
  },
  "personality-switching": {
    kind: "System",
    title: "인격 전환 시스템",
    summary:
      "두 인격 전환 시 PlayerController, Camera, AudioListener, Interaction 기준을 함께 바꾸는 시스템입니다.",
    problem:
      "플레이어 오브젝트만 바꾸면 입력 대상, 카메라, 오디오 리스너, Raycast 기준이 서로 어긋날 수 있었습니다.",
    solution:
      "PersonalityManager가 현재 인격 인덱스를 관리하고, 전환 이벤트로 화면 페이드와 이동 가능 상태를 함께 제어했습니다.",
    doc: "docs/systems/personality-switching.md",
    classes: ["PersonalityManager", "PlayerController", "InteractionManager", "PostProcessingControl", "InputSystem"],
    graph: `flowchart LR
      input["InputSystem.OnSwitchPressed"]
      manager["PersonalityManager"]
      player["PlayerController"]
      camera["Camera"]
      listener["AudioListener"]
      interaction["InteractionManager.SetCam"]
      fade["PostProcessingControl.TryFade"]

      input --> manager
      manager --> player
      manager --> camera
      manager --> listener
      manager --> interaction
      manager --> fade

      click input call selectNode("InputSystem")
      click manager call selectNode("PersonalityManager")
      click player call selectNode("PlayerController")
      click interaction call selectNode("InteractionManager")
      click fade call selectNode("PostProcessingControl")`,
  },
  "pulse-scan": {
    kind: "System",
    title: "펄스 스캔 시스템",
    summary:
      "스캔 입력을 받아 구형 범위를 확장하고, 감지된 퍼즐 오브젝트가 인터페이스로 반응하게 만드는 시스템입니다.",
    problem:
      "Pulse가 특정 퍼즐 클래스를 직접 알면 새 반응 오브젝트를 추가할 때마다 Pulse 코드를 수정해야 했습니다.",
    solution:
      "PulseWave는 탐지만 담당하고, BrainNerve나 BridgePulseReceiver 같은 오브젝트는 IPulseReactive로 반응하게 분리했습니다.",
    doc: "docs/systems/pulse-scan.md",
    classes: ["PulseWave", "BrainNerve", "BridgePulseReceiver", "IPulseReactive", "PulseVisualizer"],
    graph: `flowchart TD
      scan["InputSystem.OnScanPressed"]
      wave["PulseWave.EmitPulse"]
      expand["ExpandPulse"]
      visual["PulseVisualizer"]
      overlap["Physics.OverlapSphere"]
      dedupe["HashSet 중복 제거"]
      reactive["IPulseReactive"]
      nerve["BrainNerve"]
      bridge["BridgePulseReceiver"]

      scan --> wave --> expand
      expand --> visual
      expand --> overlap --> dedupe --> reactive
      reactive --> nerve
      reactive --> bridge

      click wave call selectNode("PulseWave")
      click visual call selectNode("PulseVisualizer")
      click reactive call selectNode("IPulseReactive")
      click nerve call selectNode("BrainNerve")
      click bridge call selectNode("BridgePulseReceiver")`,
  },
  "audio-narration": {
    kind: "System",
    title: "인격 전환 나레이션 음성 연출",
    summary:
      "두 인격이 같은 공간에 존재한다는 설정을 음색과 잔향 차이로 전달하고, 나레이션을 Stage 진행에 연결한 연출입니다.",
    problem:
      "텍스트와 화면 전환만으로는 주인격과 보조 인격의 차이, 심상세계에서 내면의 목소리가 개입하는 느낌을 충분히 전달하기 어려웠습니다.",
    solution:
      "ComfyUI의 Qwen3-TTS로 주인격은 밝은 톤, 보조 인격은 낮고 분노가 섞인 톤으로 제작했습니다. 보조 인격 음성에는 에코를 적용하고, Unity에서는 Stage와 SoundManager를 통해 장면 진행에 맞춰 재생했습니다.",
    doc: "docs/systems/audio-narration.md",
    classes: ["Stage", "SoundManager", "PoolManager", "PostProcessingControl"],
    graph: `flowchart LR
      stage["Stage.DoNarration"]
      sound["SoundManager"]
      pool["PoolManager"]
      source["AudioSource 풀"]
      mixer["AudioMixer 스냅샷"]
      fade["PostProcessingControl"]

      stage --> sound --> pool --> source
      sound --> mixer
      stage --> fade

      click stage call selectNode("Stage")
      click sound call selectNode("SoundManager")
      click pool call selectNode("PoolManager")
      click fade call selectNode("PostProcessingControl")`,
  },
  interaction: {
    kind: "System",
    title: "상호작용 시스템",
    summary:
      "현재 카메라 기준 화면 중앙 Raycast로 상호작용 대상을 찾고, IPlayerInteractable 구현체를 호출합니다.",
    problem:
      "두 인격 구조에서는 활성 카메라가 바뀌므로 상호작용 Raycast 기준도 함께 바뀌어야 했습니다.",
    solution:
      "PersonalityManager가 활성 카메라를 바꿀 때 InteractionManager.SetCam을 호출하도록 연결했습니다.",
    classes: ["InteractionManager", "IPlayerInteractable", "Door", "BrainNerve", "PersonalityManager"],
    graph: `flowchart LR
      camera["활성 카메라"]
      ray["화면 중심 Raycast"]
      target["현재 대상"]
      contract["IPlayerInteractable"]
      interact["Interact()"]

      camera --> ray --> target --> contract --> interact

      click ray call selectNode("InteractionManager")
      click contract call selectNode("IPlayerInteractable")
      click interact call selectNode("BrainNerve")`,
  },
  "multi-ending": {
    kind: "System",
    title: "멀티 엔딩 분기",
    summary:
      "퀘스트 완료 수를 기준으로 Stage3 이후 Bad, Normal, Happy Ending으로 분기합니다.",
    problem:
      "각 퍼즐 결과가 최종 엔딩에 영향을 주려면 스테이지 사이에서 유지되는 진행 상태가 필요했습니다.",
    solution:
      "GameManager가 QuestComplete 카운트를 관리하고, Stage3가 완료 수를 기준으로 엔딩 StageID를 선택합니다.",
    classes: ["GameManager", "Stage3", "BadEnding", "NormalEnding", "HappyEnding"],
    graph: `flowchart TD
      stage1["Stage1 QuestComplete"]
      stage2["Stage2 QuestComplete"]
      manager["GameManager 완료 수"]
      stage3["Stage3 대결 결과"]
      bad["BadEnding"]
      normal["NormalEnding"]
      happy["HappyEnding"]

      stage1 --> manager
      stage2 --> manager
      manager --> stage3
      stage3 --> bad
      stage3 --> normal
      stage3 --> happy

      click manager call selectNode("GameManager")
      click stage3 call selectNode("Stage3")
      click bad call selectNode("BadEnding")
      click normal call selectNode("NormalEnding")
      click happy call selectNode("HappyEnding")`,
  },
};

const portfolioCopy = {
  overview: {
    title: "전체 시스템 구조",
    summary:
      "DualMind는 나레이션 중심 진행, 감정 미로, 두 인격 전환, Pulse Scan을 Stage 시퀀스로 연결한 1인칭 퍼즐 게임입니다.",
    problem:
      "스토리 게임의 흐름을 유지하면서도 퍼즐, 입력, 화면 전환, 오디오, 엔딩 분기를 하나의 플레이 경험으로 연결하는 것이 목표였습니다.",
    solution:
      "각 기능을 독립적으로 만들면 상태가 흩어질 수 있어, Stage Sequence를 중심 흐름으로 두고 미로, 인격 전환, Pulse, 오디오를 연결했습니다.",
    final:
      "Stage가 순차 진행을 담당하고, MazeGenerator, PersonalityManager, PulseWave, SoundManager가 각각의 기능을 모듈로 수행합니다. 전체 구조는 시스템 노드에서 시작해 하위 클래스와 실제 코드로 내려가며 탐색할 수 있게 구성했습니다.",
    next:
      "초기 개인 프로젝트라 일부 시스템은 Stage에 절차가 집중되어 있습니다. 공통 흐름을 상속으로 묶은 덕분에 진행을 통제할 수 있었지만, 독립 시스템을 붙일 때 불편해진 한계도 있었습니다. 이후에는 기믹 단위 시퀀스 컴포넌트와 ScriptableObject 기반 데이터 흐름으로 더 분리할 수 있습니다.",
    evidence: [evidence.stageSequence, evidence.brainMaze, evidence.pulseScan, evidence.personalitySwitching],
  },
  "stage-sequence": {
    summary:
      "나레이션, 화면 전환, 입력 제한, 퍼즐 Trigger 대기를 코루틴 순서로 제어하는 진행 시스템입니다.",
    problem:
      "처음에는 스테이지 진행을 비동기식으로 처리하려 했지만, 나레이션이 끝난 뒤 문을 열거나 퍼즐을 활성화하는 순차 처리가 필요했습니다. 나레이션 중 플레이어가 움직이거나 상호작용하면 몰입감과 상태 일관성이 깨질 수 있어, 진행 순서를 책임지는 객체가 필요하다고 판단했습니다.",
    solution:
      "공통 기능은 Stage 추상 클래스에 두고, 각 스테이지별 차이는 가상 SequenceRoutine과 고유 함수에서 구현했습니다. WaitForTrigger, DoNarration, SetEyes, 입력 제한을 한 흐름 안에 묶어 나레이션-대기-퍼즐-다음 진행이 끊기지 않게 구성했습니다.",
    final:
      "StageManager가 씬 로드 후 현재 Stage를 찾고 StartStage를 호출합니다. Stage는 SequenceRoutine 코루틴에서 나레이션, 화면 페이드, 입력 가능 상태, Trigger 대기를 순서대로 실행하며, GameManager와 연결되어 다음 Stage나 엔딩 흐름으로 넘어갑니다.",
    next:
      "지금 구조는 Stage가 많은 절차를 직접 들고 있어 기믹별 책임 분리가 부족합니다. 이후에는 기믹 단위 시퀀스 컴포넌트나 ScriptableObject 기반 단계 데이터로 분리해, 비동기 흐름 안에서도 절차적 진행을 더 유연하게 구성할 수 있습니다.",
    evidence: [evidence.stageSequence],
  },
  "brain-maze": {
    summary:
      "감정 테마의 미로를 자동 생성하고, 시작점에서 가장 먼 목표를 배치하는 뇌신경 퍼즐 시스템입니다.",
    problem:
      "플레이어가 감정을 찾아 헤매는 경험을 주기 위해 처음부터 자동 생성 미로를 생각했습니다. 다만 목표가 너무 가까우면 탐색 경험이 약해지고, 반대로 길 찾기가 불쾌해지면 퍼즐보다 피로감이 커질 수 있었습니다.",
    solution:
      "DFS 백트래킹으로 모든 구역이 연결되면서도 단일 경로성이 강한 미로를 만들고, BFS로 시작점에서 가장 먼 도달 가능 지점을 목표로 선택했습니다. 테스트 중 탐색 피로를 줄이기 위해 밟은 바닥이 빛나도록 처리했습니다.",
    final:
      "MazeGenerator가 CreateMaze에서 ClearMaze, GenerateMaze, SetStartAndGoal, BuildMaze, SetPlayerAndNerve를 순차 실행합니다. DFS는 미로 연결성을 보장하고, BFS는 목표 지점 배치 기준을 제공하며, BrainNerve는 최종 상호작용 목표로 배치됩니다.",
    next:
      "개발 기간상 BrainNerve의 역할 분리와 미로 패턴 다양화까지 깊게 다듬지는 못했습니다. 이후에는 감정별 미로 규칙, 난이도 곡선, 목표 유도 장치, 디버그 시각화를 더 강화할 수 있습니다.",
    evidence: [evidence.brainMaze],
  },
  "personality-switching": {
    summary:
      "스토리의 두 인격 구조를 플레이어, 카메라, AudioListener, 입력 상태 전환으로 구현한 시스템입니다.",
    problem:
      "초기에는 오브젝트 활성/비활성만으로 전환했지만, 실제로는 이동 가능 상태, 카메라 기준, AudioListener, 상호작용 기준이 함께 바뀌어야 했습니다.",
    solution:
      "PersonalityManager가 현재 인격 인덱스를 관리하고, 이벤트로 PlayerController의 이동 가능 상태를 제어합니다. 전환 중에는 눈을 감고 뜨는 페이드 연출을 통해 상태 변경을 숨기고 몰입감을 유지했습니다.",
    final:
      "InputSystem의 전환 입력이 PersonalityManager로 전달되고, PersonalityManager는 활성 플레이어, 카메라, AudioListener, InteractionManager의 카메라 기준, PostProcessingControl 페이드를 함께 갱신합니다.",
    next:
      "캐릭터별 능력 차이와 성장 요소를 더 강화하지 못했습니다. 이후에는 애니메이션, 카메라 블렌딩, 전환 쿨타임, 능력별 상태머신을 추가해 더 섬세한 전환 경험을 만들 수 있습니다.",
    evidence: [evidence.personalitySwitching],
  },
  "pulse-scan": {
    summary:
      "중심에서 퍼져나가는 파장을 통해 보이지 않는 오브젝트가 반응하도록 만든 탐지 시스템입니다.",
    problem:
      "정신세계에서 파장을 쏘아 눈에 보이지 않는 것을 드러내는 경험을 만들고 싶었습니다. 감지 대상이 늘어날 때 Pulse 코드가 특정 오브젝트에 직접 종속되면 확장성이 떨어질 수 있었습니다.",
    solution:
      "PulseWave는 OverlapSphere 기반 감지와 중복 제거만 담당하고, 실제 반응은 IPulseReactive 구현체에 맡겼습니다. 시각화와 판정을 맞추기 위해 PulseVisualizer를 분리해 연출 크기와 판정 반경을 조율했습니다.",
    final:
      "InputSystem.OnScanPressed가 PulseWave.EmitPulse를 호출하고, ExpandPulse가 반경을 키우며 Physics.OverlapSphere로 대상을 감지합니다. 감지된 대상 중 IPulseReactive를 구현한 BrainNerve, BridgePulseReceiver만 OnPulseHit로 반응합니다.",
    next:
      "BrainNerve와 BridgePulseReceiver의 반응 방식을 더 데이터 기반으로 묶을 수 있었습니다. 이후에는 반응 우선순위, 레이어 디버그 시각화, 판정 범위 튜닝 도구를 추가할 수 있습니다.",
    evidence: [evidence.pulseScan],
  },
  interaction: {
    summary:
      "상호작용 가능한 대상을 인터페이스로 통일하고, 화면 중앙 Raycast로 플레이어 시선 기반 상호작용을 구현한 시스템입니다.",
    problem:
      "문, 레버, 신경 등 서로 다른 오브젝트를 같은 방식으로 호출해야 했고, 나레이션이나 연출 중에는 상호작용을 막아야 했습니다.",
    solution:
      "IPlayerInteractable로 Interact, Highlight, GetPrompt 계약을 맞추고, InteractionManager가 현재 카메라 기준 중앙 Raycast로 대상을 찾아 호출합니다.",
    final:
      "InputSystem.OnInteractPressed가 InteractionManager.TryInteract로 연결되고, 현재 대상이 IPlayerInteractable이면 Interact를 호출합니다. Highlight는 현재 상호작용 대상을 시각적으로 알려주는 공통 피드백으로 사용됩니다.",
    next:
      "IPlayerInteractable보다 IInteractable이 더 일반적인 이름일 수 있었습니다. 이후에는 프롬프트 UI, 다중 대상 우선순위, 거리/레이어 판정을 더 정교화할 수 있습니다.",
    evidence: [],
  },
  "audio-narration": {
    summary:
      "인격마다 다른 음색과 잔향을 적용한 나레이션으로, 심상세계와 내면의 목소리를 플레이 흐름 안에 넣은 연출 사례입니다.",
    problem:
      "인격 전환을 단순한 기능 변화로 보이지 않게 하고, 플레이어가 보조 인격의 개입을 듣는 순간 심상세계의 분위기를 느끼게 할 필요가 있었습니다.",
    solution:
      "ComfyUI의 Qwen3-TTS에서 인격별 음색을 제작하고 보조 인격에 에코를 더했습니다. Unity에서는 Stage.DoNarration이 SoundManager로 클립을 전달하고, Mixer Snapshot 전환으로 나레이션 버스를 제어했습니다.",
    final:
      "주인격과 보조 인격이 말하는 순간의 분위기를 다르게 만들고, 나레이션이 끝난 뒤 퍼즐과 다음 진행이 이어지도록 구성했습니다. 음성 생성 작업은 별도 제작 단계이고, Unity 코드는 재생 시점과 오디오 버스를 담당합니다.",
    next:
      "자막과 화면 효과까지 같은 타임라인에서 제어하면 인격 전환 순간을 더 정교하게 맞출 수 있습니다. 현재 구조는 음성 클립 길이를 기준으로 대기하므로 스킵과 중단 처리도 별도로 다듬을 수 있습니다.",
    evidence: [evidence.audioNarration],
  },
  "multi-ending": {
    summary:
      "플레이어의 이전 퍼즐 수행 결과가 최종 인격 융합률과 엔딩 분기에 반영되도록 만든 최종 분기 흐름입니다.",
    problem:
      "스토리 게임의 묘미를 살리기 위해 플레이 결과가 마지막 엔딩에 반영되어야 했습니다.",
    solution:
      "GameManager의 questCompletionRate로 이전 퍼즐 결과를 누적하고, Stage3에서 해당 값을 기준으로 마지막에 이동할 엔딩 씬을 선택했습니다.",
    final:
      "Stage1/Stage2의 QuestComplete 결과가 GameManager에 누적되고, Stage3의 최종 결과와 함께 Bad, Normal, Happy Ending으로 분기합니다.",
    next:
      "엔딩 조건과 마지막 인격과의 싸움 연출을 더 잘 보여주지 못한 점이 아쉽습니다. 이후에는 엔딩 조건 가시화, 분기 로그, 선택 결과 피드백을 강화할 수 있습니다.",
    evidence: [],
  },
};

const classes = {
  Stage: {
    kind: "Class",
    title: "Stage",
    summary: "스테이지 진행 공통 기반 클래스입니다.",
    problem: "스테이지마다 내레이션, 입력 제어, Trigger 대기를 반복 구현하면 흐름이 분산됩니다.",
    solution: "추상 SequenceRoutine과 공통 코루틴 헬퍼로 각 Stage의 진행 흐름을 통일했습니다.",
    code: "src/Assets/Scripts/Core/Stage/Stage.cs",
    doc: "docs/classes/Stage.md",
    members: [
      { sig: "+StartStage()", desc: "스테이지 고유 진행을 코루틴으로 시작합니다." },
      { sig: "#SequenceRoutine() IEnumerator", desc: "각 스테이지의 진행 순서를 실행하는 진입점입니다." },
      { sig: "#WaitForTrigger() IEnumerator", desc: "진행 신호가 올 때까지 다음 단계를 기다립니다." },
      { sig: "+Trigger()", desc: "스테이지의 대기 상태를 풀 진행 신호를 기록합니다." },
      { sig: "#DoNarration(clip) IEnumerator", desc: "음성을 재생하고 클립 길이에 맞춰 다음 진행을 기다립니다." },
      { sig: "+SetEyes(b_Open) IEnumerator", desc: "개안 또는 암전 페이드를 요청하고 입력 상태를 맞춥니다." },
      { sig: "+SetPlayerSwitchable(isOn)", desc: "스테이지 진행에 맞춰 인격 전환 입력을 제어합니다." },
      { sig: "+SetPlayerScanable(isOn)", desc: "스테이지 진행에 맞춰 스캔 입력을 제어합니다." },
    ],
  },
  Stage1: {
    kind: "Class",
    title: "Stage1",
    summary: "Brain Maze와 Pulse Lever 흐름을 진행하는 Stage입니다.",
    problem: "감정 테마별 미로 생성과 내레이션, Trigger 대기를 순서대로 연결해야 했습니다.",
    solution: "StartBrainConnect 코루틴에서 내레이션, CreateMaze, SetEyes, WaitForTrigger를 순차 실행했습니다.",
    code: "src/Assets/Scripts/Stage/Stage1.cs",
    doc: "docs/classes/Stage1.md",
    members: [
      { sig: "#SequenceRoutine() IEnumerator", desc: "감정 미로를 진행한 뒤 Pulse 레버 퍼즐로 넘어갑니다." },
      { sig: "-StartBrainConnect() IEnumerator", desc: "감정별 미로 생성과 나레이션 및 진행 신호 대기를 연결합니다." },
      { sig: "-StartPulseLever() IEnumerator", desc: "Pulse 레버 퍼즐의 진입 연출과 진행 신호 대기를 처리합니다." },
      { sig: "+SetMazeTimer()", desc: "타이머 실행 여부를 확인한 뒤 미로 제한 시간 측정을 시작합니다." },
      { sig: "-MazeTimerCoroutine() IEnumerator", desc: "미로 제한 시간에 도달하면 진행 신호를 보냅니다." },
      { sig: "+Trigger()", desc: "진행 신호를 기록하고 미로 경과 시간을 초기화합니다." },
    ],
  },
  StageManager: {
    kind: "Class",
    title: "StageManager",
    summary: "씬 로드 후 현재 Stage를 찾아 시작하는 관리자입니다.",
    problem: "씬마다 Stage 시작 지점을 일관되게 호출할 필요가 있었습니다.",
    solution: "SceneManager.sceneLoaded 이벤트에서 FindFirstObjectByType<Stage>() 후 StartStage를 호출합니다.",
    code: "src/Assets/Scripts/Core/Managers/StageManager.cs",
    doc: "docs/classes/StageManager.md",
    members: [
      { sig: "-OnSceneLoaded(scene, mode)", desc: "씬에서 현재 Stage를 찾아 진행을 시작합니다." },
      { sig: "+ActivateStageTrigger()", desc: "현재 스테이지에 진행 신호를 전달합니다." },
      { sig: "+SetDoor(index, isOpen)", desc: "문 번호와 개폐 요청을 구독 중인 문에 전달합니다." },
      { sig: "-Stage currentStage", desc: "시작과 진행 신호를 전달할 현재 Stage를 보관합니다." },
      { sig: "+Action OnSetDoor", desc: "문 번호와 열림 상태를 함께 전달하는 이벤트입니다." },
    ],
  },
  GameManager: {
    kind: "Class",
    title: "GameManager",
    summary: "씬 전환과 퀘스트 완료 수를 관리합니다.",
    problem: "스테이지 사이에서 퀘스트 완료 수를 유지해 엔딩 분기에 사용해야 했습니다.",
    solution: "QuestComplete 카운트를 누적하고 Stage3에서 GetQuestCompletionRate로 엔딩을 선택합니다.",
    code: "src/Assets/Scripts/Core/Managers/GameManager.cs",
    doc: "docs/classes/GameManager.md",
    members: [
      { sig: "+LoadNextStage()", desc: "현재 진행을 기준으로 다음 스테이지를 불러옵니다." },
      { sig: "+LoadStage(stage)", desc: "지정된 StageID에 해당하는 씬을 불러옵니다." },
      { sig: "+QuestComplete()", desc: "엔딩 판정에 쓰이는 완료 퀘스트 수를 늘립니다." },
      { sig: "+GetQuestCompletionRate() int", desc: "현재까지 완료한 퀘스트 수를 반환합니다." },
      { sig: "-int questCompletionRate", desc: "씬을 넘어 누적되는 완료 퀘스트 수를 보관합니다." },
    ],
  },
  MazeGenerator: {
    kind: "Class",
    title: "MazeGenerator",
    summary: "DFS/BFS 기반 절차적 미로 생성 클래스입니다.",
    problem: "반복 가능한 미로와 충분히 먼 목표 지점이 필요했습니다.",
    solution: "DFS 백트래킹으로 미로를 만들고 BFS로 최장 도달 가능 셀을 목표로 선택했습니다.",
    code: "src/Assets/Scripts/Puzzle/BrainConnect/MazeGenerator.cs",
    doc: "docs/classes/MazeGenerator.md",
    members: [
      { sig: "+CreateMaze(type)", desc: "이전 미로 정리부터 새 미로와 목표 배치까지 실행합니다." },
      { sig: "+GenerateMaze()", desc: "깊이 우선 탐색과 백트래킹으로 미로의 통로를 만듭니다." },
      { sig: "+ClearMaze()", desc: "이전 미로와 시작점·목표 참조를 정리합니다." },
      { sig: "-SetStartAndGoal()", desc: "시작점과 최장거리 목표 지점을 표시합니다." },
      { sig: "-FindFarthestReachableCell(start) Vector2Int", desc: "너비 우선 탐색으로 시작점에서 가장 먼 도달 가능 셀을 찾습니다." },
      { sig: "-BuildMaze()", desc: "셀의 벽과 바닥 정보를 씬 오브젝트로 배치합니다." },
      { sig: "+SetPlayerAndNerve(type)", desc: "플레이어를 시작점에 두고 감정 유형에 맞는 목표를 배치합니다." },
      { sig: "+GameObject goalNerve", desc: "현재 미로에 배치한 목표 오브젝트를 보관합니다." },
    ],
  },
  BrainNerve: {
    kind: "Class",
    title: "BrainNerve",
    summary: "미로 목표이자 Pulse에 반응하는 퍼즐 오브젝트입니다.",
    problem: "목표 오브젝트가 직접 상호작용과 Pulse 반응을 모두 처리해야 했습니다.",
    solution: "IPlayerInteractable과 IPulseReactive를 구현해 직접 상호작용과 스캔 반응을 분리했습니다.",
    code: "src/Assets/Scripts/Puzzle/BrainConnect/BrainNerve.cs",
    doc: "docs/classes/BrainNerve.md",
    members: [
      { sig: "+Interact()", desc: "목표와 상호작용하면 색상 변경과 스테이지 진행을 요청합니다." },
      { sig: "+Highlight(active)", desc: "강조 요청을 받으면 SetVisuable 코루틴을 시작합니다." },
      { sig: "+OnPulseHit(hit, radius, progress)", desc: "스캔에 맞으면 목표 반응 코루틴을 시작합니다." },
      { sig: "-ReactPulse() IEnumerator", desc: "스캔에 맞은 목표를 일시적으로 드러냅니다." },
      { sig: "-bool isOn", desc: "목표와 상호작용해 활성화했는지 기록합니다." },
    ],
  },
  ShaderColorTransition: {
    kind: "Class",
    title: "ShaderColorTransition",
    summary: "ColorType에 따라 목표 오브젝트 Material을 변경합니다.",
    problem: "감정 테마별 목표 색상을 간단히 바꿀 필요가 있었습니다.",
    solution: "ColorType enum index를 Material 배열과 매핑해 SwapMaterial을 실행합니다.",
    code: "src/Assets/Scripts/Puzzle/ShaderColorTransition.cs",
    members: [
      { sig: "+ChangeColor()", desc: "설정된 감정 유형의 재질로 교체를 요청합니다." },
      { sig: "+ChangeColorByType(targetType)", desc: "지정받은 감정 유형의 재질로 교체를 요청합니다." },
      { sig: "+SwapMaterial(targetType) IEnumerator", desc: "감정 유형 인덱스에 해당하는 재질을 렌더러에 적용합니다." },
      { sig: "+ColorType targetType", desc: "기본 색상 변경에 사용할 감정 유형을 보관합니다." },
      { sig: "+Material[] materials", desc: "감정 유형에 대응하는 재질을 배열에 보관합니다." },
    ],
  },
  PersonalityManager: {
    kind: "Class",
    title: "PersonalityManager",
    summary: "두 인격의 활성 상태를 전환합니다.",
    problem: "Player, Camera, AudioListener, Interaction 기준이 함께 바뀌어야 했습니다.",
    solution: "전환 코루틴에서 이전 인격을 끄고 새 인격을 켜며 관련 이벤트를 발행합니다.",
    code: "src/Assets/Scripts/Systems/Player/Personality/PersonalityManager.cs",
    doc: "docs/classes/PersonalityManager.md",
    members: [
      { sig: "-TrySwitch()", desc: "인격 전환 입력을 받아 전환을 요청합니다." },
      { sig: "+SwitchToPlayer(index) IEnumerator", desc: "페이드 사이에 이전 인격을 끄고 지정 인격을 활성화합니다." },
      { sig: "-SetPlayerActivate(newPlayer, isOn)", desc: "플레이어·카메라·청취 상태를 바꾸고 활성 상태를 알립니다." },
      { sig: "+IsMainPersonality() bool", desc: "현재 인격 인덱스가 주인격에 해당하는지 확인합니다." },
      { sig: "-int _currentPlayerIndex", desc: "현재 인격의 인덱스를 보관합니다." },
      { sig: "+Action OnPlayerSwitched", desc: "이동 허용 여부와 전환 시간을 구독자에게 전달합니다." },
      { sig: "+Action OnPlayerActivated", desc: "활성 상태가 바뀐 플레이어와 활성 여부를 알립니다." },
    ],
  },
  PlayerController: {
    kind: "Class",
    title: "PlayerController",
    summary: "현재 활성 인격의 이동과 시점 회전을 처리합니다.",
    problem: "비활성 인격이 입력을 받으면 두 플레이어 상태가 꼬일 수 있습니다.",
    solution: "PersonalityManager 이벤트로 이동 가능 상태를 제어합니다.",
    code: "src/Assets/Scripts/Systems/Player/Controllers/PlayerController.cs",
    members: [
      { sig: "-SetEnabled(canMove, transitionDuration)", desc: "인격 전환 이벤트를 받아 이동 상태 변경을 시작합니다." },
      { sig: "-SetMovementEnabled(canMove, transitionDuration) IEnumerator", desc: "전환 시점에 맞춰 이동 허용 여부를 바꿉니다." },
      { sig: "-OnActivated(activePlayer, isOn)", desc: "이 인격의 활성 여부에 맞춰 이동 가능 상태를 갱신합니다." },
      { sig: "-HandleLook()", desc: "시점 입력을 플레이어와 카메라 회전에 반영합니다." },
      { sig: "-HandleMovement()", desc: "이동 입력을 기준으로 플레이어를 이동시킵니다." },
      { sig: "-bool isMovementEnabled", desc: "이 인격에서 이동·시점을 처리할 수 있는지 보관합니다." },
    ],
  },
  InputSystem: {
    kind: "Class",
    title: "InputSystem",
    summary: "이동, 시점, 상호작용, 전환, 스캔 입력을 이벤트로 제공합니다.",
    problem: "Stage 상태에 따라 입력 가능 여부를 제어해야 했습니다.",
    solution: "CanInput, CanSwitch, CanScan 플래그와 static Action 이벤트로 입력 흐름을 분리했습니다.",
    code: "src/Assets/Scripts/Core/Input/InputSystem.cs",
    members: [
      { sig: "-Update()", desc: "키와 축 입력을 읽고 허용 상태에 맞춰 이벤트를 전달합니다." },
      { sig: "+SetCanInput(isOn)", desc: "기본 조작 입력을 받을 수 있는 상태를 바꿉니다." },
      { sig: "+SetCanSwitch(isOn)", desc: "인격 전환 키 입력을 허용하거나 제한합니다." },
      { sig: "+SetCanScan(isOn)", desc: "스캔 키 입력을 허용하거나 제한합니다." },
      { sig: "+Action OnInteractPressed", desc: "상호작용 키 입력을 구독자에게 알립니다." },
      { sig: "+Action OnSwitchPressed", desc: "인격 전환 키 입력을 구독자에게 알립니다." },
      { sig: "+Action OnScanPressed", desc: "스캔 키 입력을 구독자에게 알립니다." },
    ],
  },
  InteractionManager: {
    kind: "Class",
    title: "InteractionManager",
    summary: "현재 카메라 기준 Raycast로 상호작용 대상을 찾습니다.",
    problem: "인격 전환 시 상호작용 기준 카메라도 바뀌어야 했습니다.",
    solution: "SetCam으로 현재 카메라를 갱신하고, IPlayerInteractable 대상에 Interact를 호출합니다.",
    code: "src/Assets/Scripts/Systems/Interaction/InteractionManager.cs",
    doc: "docs/classes/InteractionManager.md",
    members: [
      { sig: "+SetCam(camera)", desc: "상호작용 탐색의 기준 카메라를 교체합니다." },
      { sig: "-UpdateInteractable()", desc: "카메라 방향으로 광선을 쏴 대상과 강조 상태를 갱신합니다." },
      { sig: "-TryInteract()", desc: "상호작용이 가능할 때 현재 대상에 Interact를 호출합니다." },
      { sig: "-Camera _cam", desc: "상호작용 광선을 쏘는 기준 카메라입니다." },
      { sig: "-GameObject _currentTarget", desc: "현재 조준 중인 상호작용 대상을 보관합니다." },
      { sig: "+bool canInteract", desc: "현재 상호작용을 실행할 수 있는지 보관합니다." },
    ],
  },
  IPlayerInteractable: {
    kind: "Interface",
    title: "IPlayerInteractable",
    summary: "플레이어 상호작용 대상의 공통 계약입니다.",
    problem: "Door, BrainNerve 등 서로 다른 오브젝트를 같은 방식으로 호출할 필요가 있었습니다.",
    solution: "Interact, Highlight, GetPrompt를 공통 인터페이스로 정의했습니다.",
    code: "src/Assets/Scripts/Interactable/Interfaces/IPlayerInteractable.cs",
    members: [
      { sig: "+Interact()", desc: "플레이어가 대상에 상호작용을 시도할 때 호출합니다." },
      { sig: "+Highlight(active)", desc: "상호작용 대상에 조준 강조 여부를 전달합니다." },
      { sig: "+GetPrompt() string", desc: "대상에 표시할 상호작용 안내를 반환합니다." },
    ],
  },
  PulseWave: {
    kind: "Class",
    title: "PulseWave",
    summary: "Pulse Scan 탐지 범위를 확장하고 감지 이벤트를 발행합니다.",
    problem: "스캔 탐지와 퍼즐 반응이 강하게 결합되면 확장이 어렵습니다.",
    solution: "OverlapSphere 탐지와 HashSet 중복 방지 후 IPulseReactive 반응으로 연결했습니다.",
    code: "src/Assets/Scripts/Systems/Pulse/PulseWave.cs",
    doc: "docs/classes/PulseWave.md",
    members: [
      { sig: "+EmitPulse()", desc: "Pulse 탐지 범위를 확장하는 코루틴을 시작합니다." },
      { sig: "-ExpandPulse() IEnumerator", desc: "범위를 넓히면서 탐지한 대상에 Pulse 반응을 요청합니다." },
      { sig: "-float maxRadius", desc: "Pulse의 최대 탐지 반경을 정합니다." },
      { sig: "-float expandSpeed", desc: "Pulse 탐지 반경이 커지는 속도를 정합니다." },
      { sig: "-LayerMask targetLayer", desc: "탐지할 충돌체의 레이어를 정합니다." },
      { sig: "-HashSet~int~ activatedIds", desc: "감지한 오브젝트를 기억해 한 스캔에서 중복 반응을 막습니다." },
    ],
  },
  PulseVisualizer: {
    kind: "Class",
    title: "PulseVisualizer",
    summary: "Pulse Scan 진행률을 시각적으로 표현합니다.",
    problem: "플레이어가 스캔 범위와 진행 상태를 눈으로 이해해야 했습니다.",
    solution: "PulseWave의 scanProgress를 받아 시각화 값을 갱신합니다.",
    code: "src/Assets/Scripts/Systems/Pulse/PulseVisualizer.cs",
    members: [
      { sig: "+EmitPulse()", desc: "Pulse 발사 시 파장 링의 크기를 0으로 되돌립니다." },
      { sig: "+OnPulseUpdate(progress)", desc: "스캔 진행률에 맞춰 파장 링 크기를 갱신합니다." },
      { sig: "+ResetVisual()", desc: "파장 링의 크기를 0으로 초기화합니다." },
      { sig: "+SetVisualize(scanProgress)", desc: "파장 링이 연결된 경우 진행률을 크기에 반영합니다." },
      { sig: "-Transform pulseRing", desc: "스캔 진행률에 따라 크기를 바꿀 파장 오브젝트입니다." },
      { sig: "-Vector3 maxScale", desc: "스캔 진행률을 적용할 파장 링의 기준 크기입니다." },
    ],
  },
  IPulseReactive: {
    kind: "Interface",
    title: "IPulseReactive",
    summary: "Pulse Scan에 반응하는 오브젝트의 공통 계약입니다.",
    problem: "Pulse 시스템이 특정 퍼즐 클래스를 직접 참조하면 확장이 어렵습니다.",
    solution: "OnPulseHit 계약만 두고 실제 반응은 구현체에 위임합니다.",
    code: "src/Assets/Scripts/Interactable/Interfaces/IPulseReactive.cs",
    members: [
      { sig: "+OnPulseHit(hit, radius, progress)", desc: "탐지한 충돌체와 당시의 반경·진행률을 반응 대상에 전달합니다." },
    ],
  },
  BridgePulseReceiver: {
    kind: "Class",
    title: "BridgePulseReceiver",
    summary: "Pulse에 반응해 Invisible Bridge 퍼즐 오브젝트를 움직입니다.",
    problem: "스캔 결과가 환경 변화로 이어지는 퍼즐 반응이 필요했습니다.",
    solution: "IPulseReactive 구현체에서 DOTween으로 Bridge 위치를 변경합니다.",
    code: "src/Assets/Scripts/Puzzle/InvisibleBridge/BridgePulseReceiver.cs",
    members: [
      { sig: "+OnPulseHit(hit, radius, progress)", desc: "스캔에 맞으면 선택된 다리를 아래로 움직입니다." },
      { sig: "-GameObject[] bridges", desc: "Pulse 반응으로 움직일 수 있는 두 다리를 보관합니다." },
      { sig: "-bool isLeft", desc: "배열에서 어느 쪽 다리를 움직일지 정합니다." },
      { sig: "-float time", desc: "다리 이동 연출의 재생 시간 계산에 사용합니다." },
    ],
  },
  PostProcessingControl: {
    kind: "Class",
    title: "PostProcessingControl",
    summary: "Vignette와 Exposure를 조절해 암전/개안 연출을 만듭니다.",
    problem: "Stage 진행과 인격 전환에 화면 전환 연출이 함께 필요했습니다.",
    solution: "TryFade와 FadeEffect로 Post Processing 값을 보간합니다.",
    code: "src/Assets/Scripts/Systems/Post Processing/PostProcessingControl.cs",
    doc: "docs/classes/PostProcessingControl.md",
    members: [
      { sig: "+TryFade(direction, transitionDuration)", desc: "기존 페이드를 중단하고 지정 방향과 시간의 페이드를 시작합니다." },
      { sig: "+FadeEffect(direction, duration) IEnumerator", desc: "비네트와 노출을 보간해 눈을 감거나 뜨는 효과를 만듭니다." },
      { sig: "+SetScreenBlack()", desc: "비네트와 노출을 변경해 즉시 화면을 어둡게 합니다." },
      { sig: "+SetVignetteIntensity(value)", desc: "화면 가장자리를 어둡게 하는 비네트 강도를 조절합니다." },
      { sig: "+SetColorAdj(value)", desc: "색상 조정의 노출 값을 바꿔 화면 밝기를 조절합니다." },
      { sig: "+StopCurrentFade()", desc: "관리 중인 페이드 코루틴을 중단합니다." },
      { sig: "-Coroutine currentCoroutine", desc: "다음 전환에서 중단할 수 있도록 페이드 코루틴을 보관합니다." },
    ],
  },
  SoundManager: {
    kind: "Class",
    title: "SoundManager",
    summary: "BGM, SFX, Narration 재생의 진입점입니다.",
    problem: "오디오 타입별 재생 흐름과 MixerGroup을 분리해야 했습니다.",
    solution: "PlayBGM, PlaySFX, PlayNarration을 제공하고 PoolManager에 실제 재생을 위임합니다.",
    code: "src/Assets/Scripts/Core/Managers/SoundManager.cs",
    doc: "docs/classes/SoundManager.md",
    members: [
      { sig: "+PlayNarration(clip, volume)", desc: "나레이션 클립을 지정 음량과 믹서 그룹으로 재생하도록 요청합니다." },
      { sig: "+PlayBGM(clip, volume)", desc: "배경 음악을 지정 음량과 믹서 그룹으로 재생하도록 요청합니다." },
      { sig: "+PlaySFX(clip, volume)", desc: "효과음을 지정 음량과 믹서 그룹으로 재생하도록 요청합니다." },
      { sig: "+StopBGM()", desc: "오디오 풀에 배경 음악의 정지를 요청합니다." },
      { sig: "+SetDoctorVoice()", desc: "의사 음성용 믹서 스냅샷으로 전환합니다." },
      { sig: "+SetMentalVoice()", desc: "심상세계 음성용 믹서 스냅샷으로 전환합니다." },
      { sig: "+AudioMixerGroup NarrationGroup", desc: "나레이션 음원을 전달할 오디오 믹서 그룹입니다." },
    ],
  },
  PoolManager: {
    kind: "Class",
    title: "PoolManager",
    summary: "Narration, BGM, SFX용 AudioSource 풀을 관리합니다.",
    problem: "오디오 재생마다 Source를 만들면 반복 재생 관리가 불편합니다.",
    solution: "용도별 AudioSource 풀을 초기화하고 사용 가능한 Source를 재사용합니다.",
    code: "src/Assets/Scripts/Core/Managers/PoolManager.cs",
    doc: "docs/classes/PoolManager.md",
    members: [
      { sig: "-InitializePool(name, count) List~AudioSource~", desc: "용도별로 재사용할 AudioSource 목록을 생성합니다." },
      { sig: "+PlayNarration(clip, volume, group)", desc: "나레이션 풀에서 사용할 AudioSource를 찾아 음성을 재생합니다." },
      { sig: "+PlayBGM(clip, volume, group)", desc: "배경 음악 풀의 AudioSource에 클립과 반복 재생 설정을 적용합니다." },
      { sig: "+PlaySFX(clip, volume, group)", desc: "효과음 풀에서 사용할 AudioSource를 찾아 재생합니다." },
      { sig: "+StopBGM()", desc: "배경 음악 풀의 AudioSource 재생을 멈춥니다." },
      { sig: "+List~AudioSource~ narrationPool", desc: "나레이션 재생에 재사용할 AudioSource 목록입니다." },
      { sig: "+List~AudioSource~ bgmPool", desc: "배경 음악에 재사용할 AudioSource 목록입니다." },
      { sig: "+List~AudioSource~ sfxPool", desc: "효과음 재생에 재사용할 AudioSource 목록입니다." },
    ],
  },
  Stage3: {
    kind: "Class",
    title: "Stage3",
    summary: "최종 Tug of War 진행과 엔딩 분기를 담당합니다.",
    problem: "이전 퀘스트 완료 상태를 바탕으로 최종 엔딩을 선택해야 했습니다.",
    solution: "GameManager의 완료 수와 최종 입력 결과를 바탕으로 StageID를 선택합니다.",
    code: "src/Assets/Scripts/Stage/Stage3.cs",
    members: [
      { sig: "#SequenceRoutine() IEnumerator", desc: "최종 대결 연출을 시작하고 판정 결과의 엔딩을 불러옵니다." },
      { sig: "-InitializePlayerPositionAndRotation()", desc: "대결에 맞춰 플레이어와 카메라의 위치·회전을 재설정합니다." },
      { sig: "-StartFight(time) IEnumerator", desc: "제한 시간 동안 입력과 진행 음성을 처리하고 엔딩을 판정합니다." },
      { sig: "-SetResultStage()", desc: "입력 목표 달성 후 완료 퀘스트 수에 맞는 엔딩을 선택합니다." },
      { sig: "-StageID resultStage", desc: "대결 뒤 불러올 엔딩 식별자를 보관합니다." },
    ],
  },
  BadEnding: {
    kind: "Class",
    title: "BadEnding",
    summary: "Bad Ending 내레이션을 재생하는 Stage입니다.",
    problem: "최종 대결에서 배드 엔딩으로 판정하면 암전 뒤 Bad6 나레이션을 들려줘야 했습니다.",
    solution: "SequenceRoutine에서 화면을 검게 바꾼 뒤 Bad6 클립을 재생합니다.",
    code: "src/Assets/Scripts/Stage/BadEnding.cs",
    members: [
      { sig: "#SequenceRoutine() IEnumerator", desc: "화면을 암전한 뒤 Bad6 나레이션을 재생합니다." },
    ],
  },
  NormalEnding: {
    kind: "Class",
    title: "NormalEnding",
    summary: "Normal Ending 내레이션을 재생하는 Stage입니다.",
    problem: "최종 입력 목표에 도달하고 퀘스트를 두 개 완료한 경우 노멀 엔딩의 음성 순서를 진행해야 했습니다.",
    solution: "암전 후 Normal1부터 Normal4까지 재생하고 2초 뒤 Normal5와 Normal6을 이어 재생합니다.",
    code: "src/Assets/Scripts/Stage/NormalEnding.cs",
    members: [
      { sig: "#SequenceRoutine() IEnumerator", desc: "암전 후 나레이션 여섯 편을 재생하고 네 번째 뒤 2초간 기다립니다." },
    ],
  },
  HappyEnding: {
    kind: "Class",
    title: "HappyEnding",
    summary: "Happy Ending 내레이션을 재생하는 Stage입니다.",
    problem: "최종 입력 목표에 도달하고 퀘스트를 세 개 완료한 경우 배경 음악을 정리하고 해피 엔딩의 음성을 이어야 했습니다.",
    solution: "암전 1초 뒤 배경 음악을 끄고 Happy1부터 Happy4까지 재생한 뒤 2초를 기다려 Happy5를 재생합니다.",
    code: "src/Assets/Scripts/Stage/HappyEnding.cs",
    members: [
      { sig: "#SequenceRoutine() IEnumerator", desc: "암전 1초 뒤 배경 음악을 멈추고 마지막 음성 전 2초를 쉽니다." },
    ],
  },
  Door: {
    kind: "Class",
    title: "Door",
    summary: "상호작용 또는 StageManager 이벤트로 열리고 닫히는 문입니다.",
    problem: "스토리 진행에 따라 문 상태를 제어해야 했습니다.",
    solution: "IPlayerInteractable 구현과 StageManager.OnSetDoor 이벤트 구독을 함께 사용합니다.",
    code: "src/Assets/Scripts/Interactable/Components/Door.cs",
    members: [
      { sig: "-SetDoor(doorNum, isOpen)", desc: "현재 문 번호와 일치하는 스테이지 개폐 요청을 적용합니다." },
      { sig: "+Interact()", desc: "플레이어가 조작 가능한 문이면 열림 상태를 전환합니다." },
      { sig: "-ToggleDoor()", desc: "문의 열림 상태를 반전하고 회전 연출을 요청합니다." },
      { sig: "-DoorMove() IEnumerator", desc: "목표 회전값으로 보간해 문을 열거나 닫습니다." },
      { sig: "+Highlight(active)", desc: "InteractionVisualizer에 문의 강조 여부를 전달합니다." },
      { sig: "-int doorNum", desc: "스테이지 개폐 이벤트에서 이 문을 찾는 식별 번호입니다." },
      { sig: "+bool canOpen", desc: "플레이어가 문을 직접 조작할 수 있는지 정합니다." },
      { sig: "-bool isOpen", desc: "문의 열림 상태와 다음 회전 목표를 정하는 값입니다." },
    ],
  },
};

const classRelations = {
  Stage: {
    relations: [
      { to: "Stage1", type: "<|--", label: "상속" },
      { to: "Stage3", type: "<|--", label: "상속" },
      { to: "BadEnding", type: "<|--", label: "상속" },
      { to: "NormalEnding", type: "<|--", label: "상속" },
      { to: "HappyEnding", type: "<|--", label: "상속" },
      { to: "StageManager", type: "-->", label: "사용" },
      { to: "SoundManager", type: "-->", label: "오디오 재생" },
      { to: "InputSystem", type: "-->", label: "입력 제한" },
      { to: "PostProcessingControl", type: "-->", label: "화면 전환" },
    ],
  },
  Stage1: {
    relations: [
      { to: "Stage", type: "-->", label: "상속" },
      { to: "MazeGenerator", type: "-->", label: "미로 생성" },
      { to: "BrainNerve", type: "-->", label: "목표 진행 신호" },
      { to: "InteractionManager", type: "-->", label: "상호작용 제한" },
      { to: "GameManager", type: "-->", label: "퀘스트 완료" },
    ],
  },
  StageManager: {
    relations: [
      { to: "Stage", type: "-->", label: "시작·갱신" },
      { to: "Door", type: "-->", label: "OnSetDoor" },
    ],
  },
  GameManager: {
    relations: [
      { to: "StageManager", type: "-->", label: "씬의 스테이지" },
      { to: "Stage3", type: "-->", label: "엔딩 데이터" },
    ],
  },
  MazeGenerator: {
    relations: [
      { to: "Stage1", type: "<--", label: "호출 주체" },
      { to: "BrainNerve", type: "-->", label: "목표 배치" },
      { to: "ShaderColorTransition", type: "-->", label: "색상 설정" },
    ],
  },
  BrainNerve: {
    relations: [
      { to: "IPlayerInteractable", type: "..|>", label: "구현" },
      { to: "IPulseReactive", type: "..|>", label: "구현" },
      { to: "ShaderColorTransition", type: "-->", label: "색상 교체" },
      { to: "GameManager", type: "-->", label: "QuestComplete" },
    ],
  },
  ShaderColorTransition: {
    relations: [
      { to: "BrainNerve", type: "<--", label: "사용 주체" },
      { to: "MazeGenerator", type: "<--", label: "설정 주체" },
    ],
  },
  PersonalityManager: {
    relations: [
      { to: "InputSystem", type: "-->", label: "OnSwitchPressed" },
      { to: "PlayerController", type: "-->", label: "활성화" },
      { to: "InteractionManager", type: "-->", label: "SetCam" },
      { to: "PostProcessingControl", type: "-->", label: "화면 전환" },
    ],
  },
  PlayerController: {
    relations: [
      { to: "PersonalityManager", type: "<-->", label: "활성화 이벤트" },
      { to: "InputSystem", type: "-->", label: "Move/Look" },
    ],
  },
  InputSystem: {
    relations: [
      { to: "PersonalityManager", type: "-->", label: "전환 이벤트" },
      { to: "InteractionManager", type: "-->", label: "상호작용 이벤트" },
      { to: "PulseWave", type: "-->", label: "스캔 이벤트" },
      { to: "Stage", type: "<--", label: "입력 제한 기준" },
    ],
  },
  InteractionManager: {
    relations: [
      { to: "InputSystem", type: "<--", label: "OnInteractPressed" },
      { to: "IPlayerInteractable", type: "-->", label: "Interact 호출" },
      { to: "PersonalityManager", type: "<--", label: "카메라 변경" },
      { to: "Door", type: "-->", label: "대상" },
      { to: "BrainNerve", type: "-->", label: "대상" },
    ],
  },
  IPlayerInteractable: {
    relations: [
      { to: "BrainNerve", type: "<|..", label: "구현 클래스" },
      { to: "Door", type: "<|..", label: "구현 클래스" },
      { to: "InteractionManager", type: "<--", label: "조회 주체" },
    ],
  },
  PulseWave: {
    relations: [
      { to: "InputSystem", type: "<--", label: "OnScanPressed" },
      { to: "PulseVisualizer", type: "-->", label: "진행률 시각화" },
      { to: "IPulseReactive", type: "-->", label: "OnPulseHit" },
      { to: "BrainNerve", type: "-->", label: "반응 대상" },
      { to: "BridgePulseReceiver", type: "-->", label: "반응 대상" },
    ],
  },
  PulseVisualizer: {
    relations: [
      { to: "PulseWave", type: "<--", label: "갱신 주체" },
    ],
  },
  IPulseReactive: {
    relations: [
      { to: "BrainNerve", type: "<|..", label: "구현 클래스" },
      { to: "BridgePulseReceiver", type: "<|..", label: "구현 클래스" },
      { to: "PulseWave", type: "<--", label: "호출 주체" },
    ],
  },
  BridgePulseReceiver: {
    relations: [
      { to: "IPulseReactive", type: "..|>", label: "구현" },
      { to: "PulseWave", type: "<--", label: "스캔 대상" },
    ],
  },
  PostProcessingControl: {
    relations: [
      { to: "Stage", type: "<--", label: "SetEyes" },
      { to: "PersonalityManager", type: "<--", label: "전환 페이드" },
    ],
  },
  SoundManager: {
    relations: [
      { to: "Stage", type: "<--", label: "나레이션·BGM" },
      { to: "PoolManager", type: "-->", label: "재생 위임" },
    ],
  },
  PoolManager: {
    relations: [
      { to: "SoundManager", type: "<--", label: "사용 주체" },
    ],
  },
  Stage3: {
    relations: [
      { to: "Stage", type: "-->", label: "상속" },
      { to: "GameManager", type: "-->", label: "퀘스트 완료 수" },
      { to: "PersonalityManager", type: "-->", label: "카메라 설정" },
    ],
  },
  BadEnding: {
    relations: [{ to: "Stage", type: "-->", label: "상속" }],
  },
  NormalEnding: {
    relations: [{ to: "Stage", type: "-->", label: "상속" }],
  },
  HappyEnding: {
    relations: [{ to: "Stage", type: "-->", label: "상속" }],
  },
  Door: {
    relations: [
      { to: "IPlayerInteractable", type: "..|>", label: "구현" },
      { to: "StageManager", type: "<--", label: "OnSetDoor" },
      { to: "InteractionManager", type: "<--", label: "상호작용 주체" },
    ],
  },
};

const graphTargets = {
  overview: ["stage-sequence", "brain-maze", "personality-switching", "pulse-scan", "audio-narration", "interaction", "multi-ending"],
  "stage-sequence": ["StageManager", "Stage", "Stage1", "PostProcessingControl", "GameManager", "SoundManager"],
  "brain-maze": ["MazeGenerator", "BrainNerve", "ShaderColorTransition", "Stage1"],
  "personality-switching": ["InputSystem", "PersonalityManager", "PlayerController", "InteractionManager", "PostProcessingControl"],
  "pulse-scan": ["PulseWave", "PulseVisualizer", "IPulseReactive", "BrainNerve", "BridgePulseReceiver"],
  "audio-narration": ["Stage", "SoundManager", "PoolManager", "PostProcessingControl"],
  interaction: ["InteractionManager", "IPlayerInteractable", "Door", "BrainNerve"],
  "multi-ending": ["GameManager", "Stage3", "BadEnding", "NormalEnding", "HappyEnding"],
};

// README와 PPT에서 바로 열 수 있는 대표 사례입니다.
const featuredCases = {
  "audio-narration": { step: "나레이션 진행", media: evidence.audioNarration },
  "brain-maze": { step: "두뇌 미로", media: evidence.brainMaze },
  "personality-switching": { step: "인격 전환", media: evidence.personalitySwitching },
};
const featuredCaseIds = Object.keys(featuredCases);

const state = {
  selected: null,
  renderVersion: 0,
};

let mermaidReady = false;
let pendingGraph = Promise.resolve();
let mediaTrigger = null;

window.selectNode = selectNode;

document.addEventListener("DOMContentLoaded", () => {
  initMermaid();
  buildTree();
  renderCaseCards();
  document.addEventListener("click", handleDocumentClick);
  document.getElementById("reset-view").addEventListener("click", () => { window.location.hash = "systems"; });
  document.getElementById("graph-back").addEventListener("click", () => history.back());
  document.getElementById("modal-close").addEventListener("click", () => closeMediaModal());
  document.getElementById("media-modal").addEventListener("click", (event) => {
    if (event.target.id === "media-modal") closeMediaModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMediaModal();
  });
  initResizableLayout();
  openInitialView();
  window.addEventListener("hashchange", openInitialView);
});

window.addEventListener("DOMContentLoaded", () => {
  const themeButton = document.querySelector(".top-actions button");
  if (themeButton) {
    const updateThemeLabel = () => {
      themeButton.textContent = document.body.classList.contains("dark-theme") ? "밝은 테마" : "어두운 테마";
    };
    themeButton.title = "화면 테마 전환";
    themeButton.addEventListener("click", updateThemeLabel);
    updateThemeLabel();
  }
  document.querySelectorAll(".graph-zoom button").forEach((button, index) => {
    button.title = ["축소", "배율 초기화", "확대"][index];
  });
  expandSelectedGroup();
});

function openInitialView() {
  let hash = window.location.hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch {
    hash = "";
  }
  const caseId = hash.startsWith("case=") ? hash.slice(5) : "";
  const activeCase = featuredCaseIds.includes(caseId) ? caseId : null;
  const nodeId = activeCase || (
    hash === "systems" ? "overview" :
    hash === "code" ? "Stage" :
    hasNode(hash) ? hash : null
  );
  const view = activeCase || !nodeId ? "cases" : Object.hasOwn(classes, nodeId) ? "code" : "systems";
  const shell = document.getElementById("app-shell");
  const detail = document.getElementById("case-detail");
  const version = ++state.renderVersion;
  state.selected = nodeId;
  document.getElementById("case-hub").hidden = Boolean(nodeId);
  detail.hidden = !activeCase;
  shell.hidden = !nodeId;
  shell.classList.toggle("case-mode", Boolean(activeCase));
  document.querySelectorAll("[data-view]").forEach((link) => {
    if (link.dataset.view === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  closeMediaModal(false);
  window.scrollTo(0, 0);
  if (activeCase) renderCaseDetail(activeCase, detail);
  else detail.replaceChildren();
  if (nodeId) activateNode(nodeId, activeCase, version);
}

function hasNode(id) {
  return Object.hasOwn(nodes, id) || Object.hasOwn(classes, id);
}

function selectNode(id) {
  if (!hasNode(id) || state.selected === id) return;
  history.pushState({ codeMapNode: true }, "", `#${encodeURIComponent(id)}`);
  openInitialView();
}

function caseLabel(id) {
  const number = String(featuredCaseIds.indexOf(id) + 1).padStart(2, "0");
  return `CASE ${number} · 플레이 흐름 ${featuredCases[id].step}`;
}

function renderCaseCards() {
  document.getElementById("case-cards").innerHTML = featuredCaseIds.map((id) => `
    <article class="case-card">
      <p class="case-number">${escapeHtml(caseLabel(id))}</p>
      <h3>${escapeHtml(caseTitle(id))}</h3>
      ${portfolioCopy[id].summary ? `<p>${escapeHtml(portfolioCopy[id].summary)}</p>` : ""}
      <a class="case-link" href="#case=${encodeURIComponent(id)}">사례 읽기 →</a>
    </article>
  `).join("");
}

function caseTitle(id) {
  return portfolioCopy[id].title || nodes[id].title;
}

function caseParagraph(title, copy, className = "case-story") {
  return copy ? `<section class="${className}"><h3>${title}</h3><p>${escapeHtml(copy)}</p></section>` : "";
}

function renderCaseDetail(id, container) {
  const copy = portfolioCopy[id];
  const media = featuredCases[id].media;
  container.innerHTML = `
    <header class="case-detail-head">
      <div>
        <p class="case-number">${escapeHtml(caseLabel(id))}</p>
        <h2>${escapeHtml(caseTitle(id))}</h2>
      </div>
      <a class="case-link" href="#cases">사례 목록</a>
    </header>
    <div class="case-hero${media ? "" : " is-text-only"}">
      <div class="case-hero-text">
        ${copy.summary ? `<p class="case-hero-summary">${escapeHtml(copy.summary)}</p>` : ""}
        ${caseParagraph("구현한 구조", copy.final, "case-result")}
        ${caseParagraph("확인한 결과", media?.caption, "case-result")}
      </div>
      ${media ? mediaButton(media, "case-hero-media", false) : ""}
    </div>
    ${caseParagraph("상황", copy.problem)}
    ${caseParagraph("선택한 방식", copy.solution)}
    ${caseParagraph("돌아본 점", copy.next)}
  `;
  container.querySelector(".case-hero-media")?.addEventListener("click", () => openMediaModal(media));
}

function initMermaid() {
  if (!window.mermaid) {
    mermaidReady = false;
    return;
  }

  window.mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "base",
    themeVariables: {
      primaryColor: "#e8f1ff",
      primaryTextColor: "#17202e",
      primaryBorderColor: "#2166c2",
      lineColor: "#667085",
      secondaryColor: "#e8f7f4",
      tertiaryColor: "#fff7ed",
      fontFamily: "Segoe UI, Noto Sans KR, Arial",
    },
  });
  mermaidReady = true;
}

function handleDocumentClick(event) {
  const treeButton = event.target.closest("[data-id]");
  if (treeButton) {
    event.preventDefault();
    selectNode(treeButton.dataset.id);
    return;
  }

  const fallbackNode = event.target.closest("[data-node]");
  if (fallbackNode) {
    event.preventDefault();
    selectNode(fallbackNode.dataset.node);
  }
}

function buildTree() {
  const tree = document.getElementById("tree");
  tree.innerHTML = "";

  const groups = [
    {
      title: "대표 사례",
      ids: featuredCaseIds,
    },
    {
      title: "전체 시스템",
      ids: [
        "overview",
        "stage-sequence",
        "pulse-scan",
        "interaction",
        "multi-ending",
      ],
    },
    {
      title: "전체 클래스",
      ids: Object.keys(classes),
    },
  ];

  groups.forEach((group) => {
    const wrap = document.createElement("div");
    wrap.className = "tree-group";
    const title = document.createElement("div");
    title.className = "tree-title";
    title.textContent = group.title;
    wrap.appendChild(title);

    group.ids.forEach((id) => {
      const item = nodes[id] || classes[id];
      const button = document.createElement("button");
      button.type = "button";
      button.className = `tree-item ${classes[id] ? "child" : ""}`;
      button.dataset.id = id;
      button.textContent = item.title;
      wrap.appendChild(button);
    });

    tree.appendChild(wrap);
  });
}


function activateNode(id, caseId, version) {
  const item = { ...(nodes[id] || classes[id]), ...portfolioCopy[id] };
  const kind = { Class: "클래스", Interface: "인터페이스", System: "시스템", Overview: "개요" }[item.kind];
  document.querySelectorAll("[data-id]").forEach((el) => {
    const active = el.dataset.id === id;
    el.classList.toggle("active", active);
    if (active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  expandSelectedGroup();
  document.getElementById("graph-back").disabled = !history.state?.codeMapNode;
  document.getElementById("scope-label").textContent = caseId ? "시스템 다이어그램" : kind;
  document.getElementById("graph-title").textContent = caseId ? nodes[id].title : item.title;
  document.getElementById("breadcrumbs").textContent = id === "overview" ? "" : `${kind} / ${item.title}`;
  document.getElementById("detail-kind").textContent = kind;
  document.getElementById("detail-title").textContent = item.title;
  document.getElementById("detail-summary").textContent = item.summary || "";
  for (const field of ["problem", "solution", "final", "next"]) {
    const paragraph = document.getElementById(`detail-${field}`);
    paragraph.textContent = item[field] || "";
    paragraph.closest("section").hidden = !item[field];
  }

  const media = featuredCases[caseId]?.media;
  const evidenceItems = (item.evidence || []).filter((entry) => entry.src !== media?.src);
  document.getElementById("evidence-title").textContent = caseId ? "추가 실행 화면" : "실행 화면";
  renderEvidence(evidenceItems);
  renderClassList(item.classes || []);

  const members = item.members || [];
  renderMembers(members);
  renderCode(item, members, version);
  renderGraph(item.graph || classGraph(id), id, version);
}

function expandSelectedGroup() {
  const activeItem = document.querySelector("#tree .tree-item.active");
  const group = activeItem?.closest(".tree-group");
  group?.querySelector('.tree-title[aria-expanded="false"]')?.click();
}

function mediaOf(item) {
  if (!item.src.endsWith(".gif")) return { poster: item.src, video: null };
  const base = item.src.replace("assets/evidence/", "assets/evidence/media/").replace(/\.gif$/, "");
  return { poster: `${base}.jpg`, video: `${base}.mp4` };
}

function mediaButton(item, className, lazy = false) {
  const { poster, video } = mediaOf(item);
  const action = video ? "영상 재생" : "이미지 크게 보기";
  return `
    <button type="button" class="${className}" aria-label="${action} · ${escapeHtml(item.caption)}">
      <img src="${escapeHtml(poster)}" alt=""${lazy ? ' loading="lazy"' : ""}>
      ${video ? '<span class="play-badge" aria-hidden="true">▶ 재생</span>' : ""}
      ${lazy ? `<span class="media-caption">${escapeHtml(item.caption)}</span>` : ""}
    </button>
  `;
}

function renderEvidence(items) {
  const list = document.getElementById("evidence-list");
  document.getElementById("evidence-section").hidden = !items.length;
  list.innerHTML = items.map((item) => mediaButton(item, "evidence-card", true)).join("");
  [...list.children].forEach((button, index) => {
    button.addEventListener("click", () => openMediaModal(items[index]));
  });
}

function openMediaModal(item) {
  const modal = document.getElementById("media-modal");
  const image = document.getElementById("modal-image");
  const video = document.getElementById("modal-video");
  const { poster, video: videoPath } = mediaOf(item);
  mediaTrigger = document.activeElement;
  image.hidden = Boolean(videoPath);
  video.hidden = !videoPath;
  if (videoPath) {
    video.src = videoPath;
    video.poster = poster;
    video.play().catch(() => {});
  } else {
    image.src = poster;
    image.alt = item.caption;
  }
  document.getElementById("modal-caption").textContent = item.caption;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("modal-close").focus();
}

function closeMediaModal(restoreFocus = true) {
  const modal = document.getElementById("media-modal");
  if (!modal.classList.contains("open")) return;
  const video = document.getElementById("modal-video");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.getElementById("modal-image").removeAttribute("src");
  if (video.hasAttribute("src")) {
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load();
  }
  if (restoreFocus) mediaTrigger?.focus({ preventScroll: true });
  mediaTrigger = null;
}

function renderMembers(members) {
  const list = document.getElementById("member-list");
  document.getElementById("member-section").hidden = !members.length;
  list.innerHTML = members.map(({ sig, desc }) => `
    <tr>
      <th scope="row">
        <span>${extractMethodName(sig) ? "함수" : "필드"}</span>
        <button type="button" class="member-link" data-member="${escapeHtml(memberName(sig))}" disabled>
          <code>${escapeHtml(sig.replace(/~([^~]+)~/g, "<$1>"))}</code>
        </button>
      </th>
      <td>${escapeHtml(desc)}</td>
    </tr>
  `).join("");
  list.querySelectorAll("[data-member]").forEach((button) => {
    button.addEventListener("click", () => jumpToMethod(button.dataset.member));
  });
}

function renderClassList(classIds) {
  const list = document.getElementById("class-list");
  list.innerHTML = "";
  document.getElementById("class-section").hidden = !classIds.length;

  classIds.forEach((classId) => {
    const item = classes[classId];
    if (!item) return;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = classId;
    chip.addEventListener("click", () => selectNode(classId));
    list.appendChild(chip);
  });
}


function renderGraph(source, id, version) {
  const graph = document.getElementById("graph");
  graph.textContent = "다이어그램을 그리는 중입니다.";
  pendingGraph = pendingGraph.then(async () => {
    if (version !== state.renderVersion) return;
    if (!mermaidReady) {
      renderFallbackGraph(graph);
      return;
    }

    graph.removeAttribute("data-processed");
    graph.textContent = source;
    graph.className = "mermaid";
    try {
      await window.mermaid.run({ nodes: [graph] });
      if (version === state.renderVersion) attachGraphMethodClicks(id);
    } catch (error) {
      if (version === state.renderVersion) renderFallbackGraph(graph, error.message);
    }
  });
}

function renderFallbackGraph(graph, message = "") {
  const targets = getGraphTargets(state.selected);
  graph.className = "fallback-graph";
  graph.innerHTML = "";

  if (message) {
    const note = document.createElement("div");
    note.className = "fallback-node";
    note.innerHTML = `<strong>다이어그램을 표시할 수 없습니다.</strong><span>${escapeHtml(message)}</span>`;
    graph.appendChild(note);
  }

  targets.forEach((id) => {
    const item = nodes[id] || classes[id];
    if (!item) return;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "fallback-node";
    card.dataset.node = id;
    card.innerHTML = `<strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.summary || item.kind || "")}</span>`;
    graph.appendChild(card);
  });
}


function attachGraphMethodClicks(id) {
  const methods = (classes[id]?.members || []).map(({ sig }) => extractMethodName(sig)).filter(Boolean);
  const labels = document.querySelectorAll("#graph svg tspan, #graph svg text:not(:has(tspan)), #graph svg foreignObject span");
  for (const label of labels) {
    const name = extractMethodName(label.textContent);
    if (!methods.includes(name)) continue;
    label.classList.add("graph-method-clickable");
    label.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      jumpToMethod(name);
    });
  }
}

function classGraph(id) {
  const lines = ["classDiagram", "  class " + sanitizeMermaidId(id) + " {"];
  for (const { sig } of classes[id].members) lines.push("    " + sig);
  lines.push("  }");

  const classId = sanitizeMermaidId(id);
  for (const relation of classRelations[id].relations) {
    const label = relation.label ? " : " + relation.label : "";
    lines.push("  " + classId + " " + relation.type + " " + sanitizeMermaidId(relation.to) + label);
  }

  for (const targetId of getGraphTargets(id)) {
    lines.push('  click ' + sanitizeMermaidId(targetId) + ' call selectNode("' + targetId + '")');
  }
  return lines.join("\n");
}

function sanitizeMermaidId(value) {
  return String(value).replace(/[^a-zA-Z0-9_]/g, "_");
}


function getGraphTargets(id) {
  if (graphTargets[id]) return graphTargets[id];
  const related = (classRelations[id]?.relations || []).map((relation) => relation.to);
  return [...new Set(related)].filter(hasNode);
}

async function renderCode(item, members, version) {
  const code = document.getElementById("code-preview");
  const link = document.getElementById("code-link");
  const file = item.code || item.classes?.map((id) => classes[id]?.code).find(Boolean);
  renderMethodChips([]);

  if (!file) {
    code.textContent = "연결된 코드 파일을 찾을 수 없습니다.";
    link.href = item.doc || "./docs/index.md";
    link.textContent = "문서 열기";
    return;
  }

  const encoded = file.split("/").map(encodeURIComponent).join("/");
  link.href = `${repoBase}${encoded}`;
  link.textContent = "파일 열기";
  code.textContent = "코드를 불러오는 중입니다.";

  try {
    const response = await fetch(encoded);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const source = await response.text();
    if (version !== state.renderVersion) return;
    renderCodePreview(source);
    renderMethodChips(members.map(({ sig }) => extractMethodName(sig)).filter(Boolean));
    document.querySelectorAll("#member-list [data-member]").forEach((button) => {
      button.disabled = !findMethodLine(button.dataset.member);
    });
  } catch (error) {
    if (version === state.renderVersion) {
      code.textContent = `코드를 불러오지 못했습니다.\n${file}\n\n${error.message}`;
    }
  }
}

function renderMethodChips(methods) {
  const container = document.getElementById("code-methods");
  container.innerHTML = "";

  methods.forEach((methodName) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "method-chip";
    button.textContent = methodName;
    button.addEventListener("click", () => jumpToMethod(methodName));
    container.appendChild(button);
  });
}

function renderCodePreview(text) {
  const preview = document.getElementById("code-preview");
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  preview.innerHTML = lines
    .map((line, index) => {
      const lineNumber = index + 1;
      return `<span class="code-line" data-line="${lineNumber}"><span class="line-number">${lineNumber}</span><span class="line-code">${highlightCSharp(line) || " "}</span></span>`;
    })
    .join("");
}

function jumpToMethod(methodName) {
  const preview = document.getElementById("code-preview");
  const line = findMethodLine(methodName);
  if (!line) return;

  preview.querySelectorAll(".active-line").forEach((item) => item.classList.remove("active-line"));
  const target = preview.querySelector(`[data-line="${line}"]`);
  if (!target) return;

  target.classList.add("active-line");
  target.scrollIntoView({ block: "center", behavior: "smooth" });

  window.setTimeout(() => {
    target.classList.remove("active-line");
  }, 1800);
}


function findMethodLine(member) {
  const rows = [...document.querySelectorAll("#code-preview .code-line")];
  const name = escapeRegExp(member);
  const modifiers = "(?:(?:public|private|protected|internal|static|virtual|override|abstract|async|readonly|const|event|new|sealed|partial|extern|unsafe)\\s+)*";
  const type = "(?:[A-Za-z_]\\w*\\.)*[A-Za-z_]\\w*(?:<[^>]+>)?(?:\\[\\])?\\??";
  const declaration = new RegExp(
    "^\\s*(?:\\[[^\\]]*\\]\\s*)*" + modifiers + type + "\\s+" + name + "\\s*(?:<[^>]+>\\s*)?(?:\\(|=>|[;={])",
  );
  const statement = /^\s*(?:return|await|yield|throw|new|case)\b/;
  const identifier = new RegExp("\\b" + name + "\\b");
  let inBlockComment = false;
  let firstUse = null;

  for (const row of rows) {
    const code = row.querySelector(".line-code").textContent.replace(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g, '""');
    let source = "";
    for (const part of code.split(/(\/\*|\*\/|\/\/)/)) {
      if (part === "/*") inBlockComment = true;
      else if (part === "*/") inBlockComment = false;
      else if (part === "//" && !inBlockComment) break;
      else if (!inBlockComment) source += part;
    }
    if (statement.test(source) || !declaration.test(source)) {
      if (firstUse === null && identifier.test(source)) firstUse = Number(row.dataset.line);
      continue;
    }
    return Number(row.dataset.line);
  }
  return firstUse;
}

function extractMethodName(signature) {
  return signature.match(/^\s*[+#~-]?\s*([A-Za-z_]\w*)\s*\(/)?.[1] || "";
}

function memberName(signature) {
  return extractMethodName(signature) || signature.match(/([A-Za-z_]\w*)$/)?.[1];
}

function highlightCSharp(line) {
  const tokenPattern = /(\/\/.*$|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+(?:\.\d+)?f?\b|\b[A-Za-z_]\w*\b)/g;
  const keywordPattern =
    /\b(abstract|as|base|bool|break|case|catch|class|const|continue|default|delegate|do|else|enum|event|false|finally|float|for|foreach|get|if|in|int|interface|internal|is|namespace|new|null|object|out|override|private|protected|public|readonly|return|set|static|string|struct|switch|this|throw|true|try|typeof|using|var|virtual|void|while)\b/;

  let cursor = 0;
  let html = "";
  for (const match of line.matchAll(tokenPattern)) {
    const token = match[0];
    html += escapeHtml(line.slice(cursor, match.index));
    html += wrapCodeToken(token, keywordPattern);
    cursor = match.index + token.length;
  }
  html += escapeHtml(line.slice(cursor));
  return html;
}

function wrapCodeToken(token, keywordPattern) {
  const escaped = escapeHtml(token);
  if (token.startsWith("//")) return `<span class="tok-comment">${escaped}</span>`;
  if (token.startsWith('"') || token.startsWith("'")) return `<span class="tok-string">${escaped}</span>`;
  if (/^\d/.test(token)) return `<span class="tok-number">${escaped}</span>`;
  if (keywordPattern.test(token)) return `<span class="tok-keyword">${escaped}</span>`;
  return escaped;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function initResizableLayout() {
  const shell = document.getElementById("app-shell");
  if (!shell) return;

  const splitters = [...document.querySelectorAll("[data-resizer]")];
  splitters.forEach((splitter) => {
    splitter.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const mode = splitter.dataset.resizer;
      const canvas = document.querySelector(".canvas-panel");
      const detail = document.querySelector(".detail-panel");
      const code = document.querySelector(".code-panel");
      const startX = event.clientX;
      const start = {
        graph: canvas.getBoundingClientRect().width,
        detail: detail.getBoundingClientRect().width,
        code: code.getBoundingClientRect().width,
      };

      splitter.setPointerCapture(event.pointerId);

      const move = (moveEvent) => {
        const delta = moveEvent.clientX - startX;
        if (mode === "graph-detail") {
          applyLayout({
            graph: clamp(start.graph + delta, 260, 760),
            detail: clamp(start.detail - delta, 300, 760),
            code: start.code,
          });
        } else {
          applyLayout({
            graph: start.graph,
            detail: clamp(start.detail + delta, 300, 760),
            code: clamp(start.code - delta, 320, 860),
          });
        }
      };

      const up = () => {
        splitter.removeEventListener("pointermove", move);
        splitter.removeEventListener("pointerup", up);
      };

      splitter.addEventListener("pointermove", move);
      splitter.addEventListener("pointerup", up);
    });
  });
}

function applyLayout({ graph, detail, code }) {
  const shell = document.getElementById("app-shell");
  shell.style.setProperty("--graph-col", `${Math.round(graph)}px`);
  shell.style.setProperty("--detail-col", `${Math.round(detail)}px`);
  shell.style.setProperty("--code-col", `${Math.round(code)}px`);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
