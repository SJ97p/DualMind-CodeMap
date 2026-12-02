# DualMind Code Map

**DualMind**는 서로 다른 능력을 지닌 두 인격을 전환하며 숨겨진 정보를 찾고 퍼즐을 푸는 1인칭 내러티브 퍼즐 어드벤처입니다.

![인격 전환과 Pulse 퍼즐](assets/evidence/personality-switching.gif)

## 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 프로젝트 | DualMind |
| 장르 | 1인칭 내러티브 퍼즐 어드벤처 |
| 기간 | 2026.03.03 ~ 2026.03.23 |
| 인원 | 개인 프로젝트 |
| 역할 | 게임 기획 / 전체 플레이 흐름 설계 / Unity 클라이언트 시스템 및 퍼즐 구현 |
| 엔진·언어 | Unity 6.3 / C# / ComfyUI |
| 핵심 기술 | ScriptableObject, Coroutine, Physics.OverlapSphere, AudioMixer, URP, Qwen3-TTS |
| 직접 구현·재구성 | Stage 시퀀스, 인격 전환, 절차적 미로 생성·목표 탐색, Pulse Scan, 퍼즐·엔딩 흐름 |

<table>
  <tr>
    <td><a href="https://sj97p.github.io/DualMind-CodeMap/"><img src="assets/navigation/code-map-link.svg" width="420" alt="인터랙티브 코드맵"></a></td>
    <td><a href="https://youtu.be/uV3aHac0BLE"><img src="assets/navigation/portfolio-video-link.svg" width="420" alt="포트폴리오 영상"></a></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><a href="https://drive.google.com/file/d/1Z9VYYryVj6WT4SSybEIprvuGMVQRq3kx/view?usp=sharing"><img src="assets/navigation/build-download-link.svg" width="420" alt="DualMind 빌드 파일 다운로드"></a></td>
  </tr>
</table>

## 한 판의 플레이 흐름과 사례

```mermaid
flowchart LR
    narration["나레이션 진행<br/>두 인격의 목소리로 상황을 듣는다"]
    maze["두뇌 미로<br/>감정 테마 미로에서 목표를 찾는다"]
    switching["인격 전환<br/>인격을 바꿔 퍼즐을 탐색한다"]
    narration --> maze --> switching
```

| 흐름 | 플레이에서 일어나는 일 | 사례 (코드맵) |
| --- | --- | --- |
| 나레이션 진행 | 인격마다 다른 음색과 잔향으로 상황을 듣고 다음 단계로 넘어갑니다. | [인격 전환을 체감시키는 나레이션 음성 연출](https://sj97p.github.io/DualMind-CodeMap/#case=audio-narration) |
| 두뇌 미로 | 지나간 바닥의 표시를 참고해 생성된 미로에서 감정 목표를 찾습니다. | [DFS 미로 생성과 BFS 최장거리 목표 탐색](https://sj97p.github.io/DualMind-CodeMap/#case=brain-maze) |
| 인격 전환 | 인격을 바꾸면 조작 대상과 시점, 상호작용 기준이 함께 바뀝니다. | [인격 전환과 퍼즐 기준 동기화](https://sj97p.github.io/DualMind-CodeMap/#case=personality-switching) |
