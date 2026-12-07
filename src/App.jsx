import React, { useState, useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { GlobalStyle, Petal, BGMControl } from "./GlobalStyle";
import { zodiacData } from "./zodiacData";
import bgmFile from "./assets/bgm.mp3";

// --- 애니메이션 정의 ---
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

// 타이핑 효과 컴포넌트
const TypewriterText = ({ text, speed = 50 }) => {
    const [displayedText, setDisplayedText] = useState("");
    useEffect(() => {
        let i = 0;
        setDisplayedText("");
        const timer = setInterval(() => {
            setDisplayedText((prev) => prev + text.charAt(i));
            i++;
            if (i >= text.length) clearInterval(timer);
        }, speed);
        return () => clearInterval(timer);
    }, [text, speed]);
    return <span>{displayedText}</span>;
};

const App = () => {
    const [step, setStep] = useState(1);
    const [gender, setGender] = useState(null);
    const [birthYear, setBirthYear] = useState("");
    const [isPlaying, setIsPlaying] = useState(false);
    const [result, setResult] = useState(null);
    const audioRef = useRef(null);

    // 1. 오디오 제어 로직 (브라우저 정책 대응)
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = 0.3;

        const handlePlay = async () => {
            try {
                if (isPlaying) {
                    await audio.play();
                } else {
                    audio.pause();
                }
            } catch (error) {
                console.warn("Autoplay blocked: User interaction required");
                setIsPlaying(false);
            }
        };
        handlePlay();
        return () => audio.pause();
    }, [isPlaying]);

    // 2. 배경 꽃잎 생성 (Prop 앞에 $를 붙여 경고 방지)
    const petals = Array.from({ length: 15 }).map((_, i) => (
        <Petal
            key={i}
            $left={Math.random() * 100}
            $size={Math.random() * 10 + 5}
            $duration={Math.random() * 5 + 5}
            $delay={Math.random() * -10}
        />
    ));

    const handleStart = () => {
        if (!gender) {
            alert("당신이 소년인지 소녀인지 알려주세요! ✨");
            return;
        }
        if (birthYear.length !== 4 || birthYear < 1900 || birthYear > 2026) {
            alert("태어난 해를 정확히 적어주세요 (예: 1996)");
            return;
        }

        if (!isPlaying) setIsPlaying(true);
        setStep(2);

        setTimeout(() => {
            const yearInt = parseInt(birthYear);
            const zodiacIdx = (yearInt - 4) % 12;
            const data = zodiacData[zodiacIdx];
            const yearly =
                data.yearly[yearInt] || Object.values(data.yearly)[0];
            const personal = gender === "male" ? yearly.male : yearly.female;

            setResult({
                zodiacName: data.name,
                zodiacColor: data.color,
                personalDesc: personal.desc,
                personalDetail: personal.detail,
                luck: personal.luck,
                secret: personal.secret,
                item: personal.affiliate?.name
                    ? personal.affiliate
                    : data.affiliate,
            });
            setStep(3);
        }, 3500);
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "🌸 인연의 정원 리포트",
                    text: `${birthYear}년생 ${result.zodiacName}의 운명을 확인해보세요!`,
                    url: window.location.href,
                });
            } catch (err) {
                console.log("Share failed", err);
            }
        } else {
            alert(
                "공유하기를 지원하지 않는 브라우저입니다. 링크를 복사해주세요!",
            );
        }
    };

    return (
        <>
            <GlobalStyle />
            <audio ref={audioRef} src={bgmFile} loop preload="auto" />
            {petals}

            <BGMControl
                $isPlaying={isPlaying}
                onClick={() => setIsPlaying(!isPlaying)}
            >
                {isPlaying ? "🎵" : "🔇"}
            </BGMControl>

            <Container>
                {step === 1 && (
                    <InputCard>
                        <HeaderArea>
                            {/* 하트 대신 로고 적용 */}
                            <MainLogo src="/love-garden/logo.png" alt="인연의 정원 로고" />
                            <MainTitle>인연의 정원</MainTitle>
                            <SubTitle>
                                당신의 사랑이 피어날 시간을 찾아드려요
                            </SubTitle>
                        </HeaderArea>

                        <QuestionText>당신은 누구인가요?</QuestionText>
                        <GenderWrapper>
                            <GenderBtn
                                $active={gender === "male"}
                                onClick={() => setGender("male")}
                                $color="#A8E6CF"
                            >
                                <span>👦</span> 소년
                            </GenderBtn>
                            <GenderBtn
                                $active={gender === "female"}
                                onClick={() => setGender("female")}
                                $color="#FFB7C5"
                            >
                                <span>👧</span> 소녀
                            </GenderBtn>
                        </GenderWrapper>

                        <QuestionText>언제 세상에 나오셨나요?</QuestionText>
                        <YearInput
                            type="tel"
                            maxLength="4"
                            placeholder="예: 1996"
                            value={birthYear}
                            onChange={(e) => setBirthYear(e.target.value)}
                        />

                        <StartBtn onClick={handleStart}>
                            인연의 실 찾기 ✨
                        </StartBtn>
                    </InputCard>
                )}

                {step === 2 && (
                    <LoadingView>
                        <LoaderContainer>
                            <StarIcon>⭐</StarIcon>
                            <CircleLoader />
                        </LoaderContainer>
                        <LoadingMsg>
                            별들이 당신의 인연을 속삭이고 있어요...
                        </LoadingMsg>
                    </LoadingView>
                )}

                {step === 3 && result && (
                    <ResultCard>
                        <ResultSection $delay="0.2s">
                            <Badge $color={result.zodiacColor}>
                                {result.zodiacName}
                            </Badge>
                            <MainTitle>{birthYear}년생 운명</MainTitle>
                        </ResultSection>

                        <ResultSection $delay="0.6s">
                            <DescText>
                                <TypewriterText text={result.personalDesc} />
                            </DescText>
                            <DetailText>{result.personalDetail}</DetailText>
                        </ResultSection>

                        <ResultSection $delay="1.2s">
                            <LuckGrid>
                                <LuckItem>
                                    💰 재물{" "}
                                    {Array(result.luck.wealth)
                                        .fill("★")
                                        .join("")}
                                </LuckItem>
                                <LuckItem>
                                    ❤️ 애정{" "}
                                    {Array(result.luck.love).fill("★").join("")}
                                </LuckItem>
                                <LuckItem>
                                    🌿 건강{" "}
                                    {Array(result.luck.health)
                                        .fill("★")
                                        .join("")}
                                </LuckItem>
                            </LuckGrid>
                            <SecretBox>💡 인연의 팁: {result.secret}</SecretBox>
                        </ResultSection>

                        <ResultSection $delay="1.8s">
                            <AffiliateBox>
                                <p>🎁 수호 소품</p>
                                {result.item.img && (
                                    <ItemImage
                                        src={result.item.img}
                                        alt={result.item.name}
                                    />
                                )}
                                <h3>{result.item.name}</h3>
                                <p className="reason">{result.item.reason}</p>
                                <ItemLink
                                    href={result.item.link}
                                    target="_blank"
                                >
                                    상세 정보 보기
                                </ItemLink>
                                <Disclaimer>
                                    ※ 파트너스 활동의 일환으로 소정의 수수료를
                                    제공받을 수 있습니다.
                                </Disclaimer>
                            </AffiliateBox>
                        </ResultSection>

                        <ActionGroup $delay="2.4s">
                            <ShareBtn onClick={handleShare}>
                                결과 공유하기 🔗
                            </ShareBtn>
                            <ResetBtn onClick={() => setStep(1)}>
                                처음으로
                            </ResetBtn>
                        </ActionGroup>
                    </ResultCard>
                )}
            </Container>
        </>
    );
};

// --- 스타일 컴포넌트 정의 ---

const Container = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 20px;
    position: relative;
    z-index: 10;
`;

const InputCard = styled.div`
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(10px);
    padding: 30px 25px;
    border-radius: 40px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 400px;
    text-align: center;
    border: 4px solid #fff;
`;

const MainLogo = styled.img`
    width: 100px; /* 로고 크기를 적절하게 조절 */
    height: auto;
    margin-bottom: 10px;
    /* 하트가 가졌던 공중 부양 효과를 그대로 계승합니다 */
    animation: logoFloat 3s ease-in-out infinite;

    @keyframes logoFloat {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-12px);
        }
    }
`;

const ResultCard = styled(InputCard)`
    max-width: 480px;
`;

const ResultSection = styled.div`
    opacity: 0;
    animation: ${fadeInUp} 0.8s ease-out forwards;
    animation-delay: ${(props) => props.$delay || "0s"};
    margin-bottom: 20px;
`;

const Badge = styled.span`
    background: ${(props) => props.$color};
    color: #fff;
    padding: 6px 16px;
    border-radius: 20px;
    font-weight: bold;
    font-size: 0.9rem;
`;

const MainTitle = styled.h1`
    color: #5d4037;
    font-size: 2rem;
    margin: 10px 0;
`;

const SubTitle = styled.p`
    color: #8d6e63;
    font-size: 1rem;
`;

const DescText = styled.div`
    font-size: 1.2rem;
    font-weight: bold;
    color: #5a7d6e;
    margin: 15px 0;
    min-height: 3rem;
`;

const DetailText = styled.p`
    font-size: 0.95rem;
    color: #666;
    line-height: 1.6;
    margin-bottom: 20px;
    word-break: keep-all;
`;

const LuckGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    background: #fdf5f7;
    padding: 15px;
    border-radius: 20px;
    margin-bottom: 15px;
`;

const LuckItem = styled.div`
    font-size: 0.8rem;
    color: #5d4037;
    font-weight: bold;
`;

const SecretBox = styled.div`
    background: #fff9c4;
    padding: 15px;
    border-radius: 15px;
    font-size: 0.85rem;
    color: #5d4037;
    text-align: left;
    line-height: 1.5;
`;

const AffiliateBox = styled.div`
    border: 2px dashed #a8e6cf;
    padding: 20px;
    border-radius: 25px;
    background: rgba(255, 255, 255, 0.5);
    h3 {
        color: #5a7d6e;
        margin: 10px 0;
        font-size: 1.1rem;
    }
    .reason {
        font-size: 0.8rem;
        color: #777;
        margin-bottom: 15px;
    }
`;

const ItemImage = styled.img`
    width: 100%;
    max-width: 140px;
    height: auto;
    margin: 15px auto;
    display: block;
    border-radius: 20px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    border: 3px solid #fff;
    opacity: 0; /* 처음엔 숨김 */

    /* 1.8초(부모 등장) + 0.5초 뒤에 0.6초 동안 팝업 */
    animation: itemPopUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    animation-delay: 2.3s;

    transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    cursor: pointer;

    /* 터치하거나 마우스 올릴 때 효과 */
    &:hover {
        transform: scale(1.1) rotate(3deg) !important;
    }

    @keyframes itemPopUp {
        0% {
            transform: scale(0.5);
            opacity: 0;
        }
        100% {
            transform: scale(1);
            opacity: 1;
        }
    }
`;

const ItemLink = styled.a`
    display: inline-block;
    padding: 10px 20px;
    background: #a8e6cf;
    color: #5d4037;
    text-decoration: none;
    border-radius: 15px;
    font-weight: bold;
    font-size: 0.9rem;
    &:hover {
        background: #8fd4bb;
    }
`;

const Disclaimer = styled.p`
    font-size: 0.6rem;
    color: #bbb;
    margin-top: 10px;
`;

const ActionGroup = styled(ResultSection)`
    display: flex;
    gap: 10px;
    margin-top: 20px;
`;

const ShareBtn = styled.button`
    flex: 2;
    padding: 16px;
    border-radius: 20px;
    background: #5a7d6e;
    color: #fff;
    font-weight: bold;
    border: none;
    cursor: pointer;
`;

const ResetBtn = styled.button`
    flex: 1;
    padding: 16px;
    border-radius: 20px;
    background: #eee;
    color: #666;
    font-weight: bold;
    border: none;
    cursor: pointer;
`;

const HeaderArea = styled.div`
    margin-bottom: 20px;
`;

const FloatingHeart = styled.div`
    font-size: 30px;
    animation: float 2.5s ease-in-out infinite;
    @keyframes float {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-10px);
        }
    }
`;

const QuestionText = styled.p`
    font-weight: bold;
    margin: 20px 0 10px;
    font-size: 1.1rem;
    color: #5d4037;
`;

const GenderWrapper = styled.div`
    display: flex;
    gap: 12px;
`;

const GenderBtn = styled.button`
    flex: 1;
    padding: 15px;
    border-radius: 20px;
    background: ${(props) => (props.$active ? props.$color : "#fff")};
    color: ${(props) => (props.$active ? "#fff" : "#888")};
    border: 2px solid ${(props) => (props.$active ? props.$color : "#f0f0f0")};
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    span {
        font-size: 1.5rem;
    }
`;

const YearInput = styled.input`
    width: 100%;
    padding: 15px;
    border-radius: 15px;
    border: 2px solid #f0f0f0;
    text-align: center;
    font-size: 1.2rem;
    font-family: inherit;
    &:focus {
        outline: none;
        border-color: #a8e6cf;
    }
`;

const StartBtn = styled.button`
    width: 100%;
    margin-top: 20px;
    padding: 16px;
    border-radius: 20px;
    background: #5a7d6e;
    color: white;
    font-weight: bold;
    border: none;
    font-size: 1.1rem;
    box-shadow: 0 4px 0 #3e594e;
    cursor: pointer;
    &:active {
        transform: translateY(2px);
        box-shadow: 0 2px 0 #3e594e;
    }
`;

const LoadingView = styled.div`
    text-align: center;
`;
const LoaderContainer = styled.div`
    position: relative;
    width: 100px;
    height: 100px;
    margin: 0 auto;
`;
const StarIcon = styled.div`
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 30px;
    animation: pulse 1.5s infinite;
    @keyframes pulse {
        0%,
        100% {
            scale: 1;
        }
        50% {
            scale: 0.8;
        }
    }
`;
const CircleLoader = styled.div`
    width: 100%;
    height: 100%;
    border: 4px dashed #a8e6cf;
    border-radius: 50%;
    animation: spin 10s linear infinite;
    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }
`;
const LoadingMsg = styled.p`
    margin-top: 20px;
    font-size: 1.2rem;
    color: #5a7d6e;
    font-weight: bold;
`;

export default App;
