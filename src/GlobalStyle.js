import { createGlobalStyle, keyframes, styled } from "styled-components";

// --- 애니메이션 정의 ---
const petalFall = keyframes`
  0% {
    transform: translateY(-10vh) translateX(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(110vh) translateX(100px) rotate(360deg);
    opacity: 0.3;
  }
`;

const rotateLP = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

// --- 전역 스타일 ---
export const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    /* Gaegu 폰트를 최우선으로 적용하고, 없을 시 cursive 계열 사용 */
    font-family: 'Gaegu', cursive !important;
    background: linear-gradient(135deg, #fff5f7 0%, #fde2e4 100%);
    overflow-x: hidden;
    color: #5d4037;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* 중요: 버튼, 입력창 등 모든 폼 요소에도 폰트 강제 적용 */
  button, input, textarea, select {
    font-family: 'Gaegu', cursive !important;
  }

  * { 
    box-sizing: border-box; 
  }

  /* 스크롤바도 감성적으로 (선택 사항) */
  ::-webkit-scrollbar {
    width: 6px;
  }
  ::-webkit-scrollbar-thumb {
    background: #ffb7c5;
    border-radius: 10px;
  }
`;

// --- 꽃잎 스타일 (Transient Props 적용) ---
export const Petal = styled.div`
    position: fixed;
    top: -10%;
    left: ${(props) => props.$left}%;
    width: ${(props) => props.$size}px;
    height: ${(props) => props.$size}px;
    background-color: #ffb7c5;
    border-radius: 100% 0 100% 0;
    opacity: 0.7;
    pointer-events: none;
    z-index: 1;
    animation: ${petalFall} ${(props) => props.$duration}s linear infinite;
    animation-delay: ${(props) => props.$delay}s;

    &::after {
        content: "";
        position: absolute;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.3);
        border-radius: inherit;
    }
`;

// --- LP판 음악 컨트롤 스타일 ---
export const BGMControl = styled.div`
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 100;
    width: 50px;
    height: 50px;
    background: white;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    font-size: 24px;
    border: 2px solid #ffb7c5;
    transition: all 0.2s ease-in-out;

    /* 음악 재생 중일 때만 돌아가는 효과 */
    animation: ${(props) => (props.$isPlaying ? rotateLP : "none")} 4s linear
        infinite;

    &:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    }

    &:active {
        transform: scale(0.95);
    }
`;
