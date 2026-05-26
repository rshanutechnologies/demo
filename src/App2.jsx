import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";

// 📦 Kids Quiz Levels database
const levels = [
  {
    level: 1,
    title: "Families & Home",
    icon: "🏠",
    questions: [
      {
        q: "There are ______ types of families.",
        img: "/images/family.png",
        options: [
          "4️⃣|Four",
          "2️⃣|Two",
          "3️⃣|Three",
          "5️⃣|Five"
        ],
        correct: 2, // Three
      },
      {
        q: "Uncles live in a ______ family.",
        img: "/images/uncles.png",
        options: [
          "🤝|Joint",
          "👶|Small",
          "🏠|Nuclear",
          "👨‍👩‍👧‍👦|Large"
        ],
        correct: 0, // Joint
      },
      {
        q: "We watch TV and meet our guests in the ______.",
        img: "/images/living_room.png",
        options: [
          "🍳|Kitchen",
          "🛏️|Bedroom",
          "🚿|Bathroom",
          "🛋️|Living Room"
        ],
        correct: 3, // Living Room
      },
      {
        q: "A hut is a ______ house.",
        img: "/images/mud_hut.png",
        options: [
          "🌾|Kutcha",
          "🌲|Tree",
          "🧱|Pucca",
          "⛵|Boat"
        ],
        correct: 0, // Kutcha
      },
      {
        q: "A house protects us from ______.",
        img: "/images/rain_house.png",
        options: [
          "👥|Relatives",
          "🌧️|Rain",
          "🤝|Friends",
          "❌|None of these"
        ],
        correct: 1, // Rain
      }
    ]
  },
  {
    level: 2,
    title: "Animals & Nature",
    icon: "🦁",
    questions: [
      {
        q: "Which animal is known as the King of the Jungle?",
        img: "🦁",
        options: [
          "🐯|Tiger",
          "🐘|Elephant",
          "🦁|Lion",
          "🐻|Bear"
        ],
        correct: 2, // Lion
      },
      {
        q: "What is the largest animal on Earth?",
        img: "🐋",
        options: [
          "🐋|Blue Whale",
          "🐘|African Elephant",
          "🦒|Giraffe",
          "🦕|Dinosaur"
        ],
        correct: 0, // Blue Whale
      },
      {
        q: "What do honey bees make?",
        img: "🐝",
        options: [
          "🥛|Milk",
          "🍯|Honey",
          "🍫|Chocolate",
          "🧀|Cheese"
        ],
        correct: 1, // Honey
      },
      {
        q: "Which bird can copy human speech?",
        img: "🦜",
        options: [
          "🦅|Eagle",
          "🦉|Owl",
          "🦜|Parrot",
          "🐧|Penguin"
        ],
        correct: 2, // Parrot
      },
      {
        q: "Which flower turns to face the Sun?",
        img: "🌻",
        options: [
          "🌹|Rose",
          "🌻|Sunflower",
          "🪷|Lotus",
          "🌷|Tulip"
        ],
        correct: 1, // Sunflower
      }
    ]
  },
  {
    level: 3,
    title: "Shapes & Numbers",
    icon: "🔺",
    questions: [
      {
        q: "How many sides does a triangle have?",
        img: "🔺",
        options: [
          "4️⃣|Four",
          "3️⃣|Three",
          "5️⃣|Five",
          "6️⃣|Six"
        ],
        correct: 1, // Three
      },
      {
        q: "Which shape is round like a ball?",
        img: "⚽",
        options: [
          "🔺|Triangle",
          "🟩|Square",
          "🟡|Circle",
          "⭐️|Star"
        ],
        correct: 2, // Circle
      },
      {
        q: "What is 2 + 3?",
        img: "➕",
        options: [
          "4️⃣|Four",
          "5️⃣|Five",
          "6️⃣|Six",
          "7️⃣|Seven"
        ],
        correct: 1, // Five
      },
      {
        q: "How many colors are there in a rainbow?",
        img: "🌈",
        options: [
          "5️⃣|Five",
          "6️⃣|Six",
          "7️⃣|Seven",
          "8️⃣|Eight"
        ],
        correct: 2, // Seven
      },
      {
        q: "Which shape represents a starfish?",
        img: "⭐️",
        options: [
          "🟡|Circle",
          "🟩|Square",
          "🔺|Triangle",
          "⭐️|Star"
        ],
        correct: 3, // Star
      }
    ]
  }
];

function App() {
  // 🔁 State Management
  const [screen, setScreen] = useState("home"); // 'home' | 'quiz' | 'levelComplete'
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answered, setAnswered] = useState(Array(5).fill(null)); // Selected answer index for each question
  const [score, setScore] = useState(0); // Score of current level
  
  // Track failed options for the CURRENT active question to show wrong shakes
  const [failedOptions, setFailedOptions] = useState([]);
  // Track whether score point was lost on this question (if they guessed wrong first)
  const [lostPointForQuestion, setLostPointForQuestion] = useState(false);

  // Persistent unlocking progress (unlockedLevel indexes and stars scores)
  const [unlockedLevels, setUnlockedLevels] = useState(() => {
    const saved = localStorage.getItem("unlockedLevels");
    return saved ? JSON.parse(saved) : [0]; // Level 1 (0 index) unlocked initially
  });

  const [levelScores, setLevelScores] = useState(() => {
    const saved = localStorage.getItem("levelScores");
    return saved ? JSON.parse(saved) : {}; // Stores star rating for each level
  });

  // Save states to localStorage when updated
  useEffect(() => {
    localStorage.setItem("unlockedLevels", JSON.stringify(unlockedLevels));
  }, [unlockedLevels]);

  useEffect(() => {
    localStorage.setItem("levelScores", JSON.stringify(levelScores));
  }, [levelScores]);

  // Answer Overlay Modal popup state
  const [popup, setPopup] = useState({ show: false, isCorrect: true, answerText: "" });

  // 🔊 Synthesize Sounds via Web Audio API
  const playSound = (type) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      if (type === "correct") {
        // Ascending chime: C4 (261.63Hz) -> E4 (329.63Hz) -> G4 (392.00Hz) (0.1s each)
        const notes = [261.63, 329.63, 392.00];
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);
          
          gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.08);
          gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + index * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.08 + 0.18);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(ctx.currentTime + index * 0.08);
          osc.stop(ctx.currentTime + index * 0.08 + 0.2);
        });
      } else if (type === "wrong") {
        // Low buzz/thud descending tone: sawtooth, 150Hz down to 80Hz (0.4s)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.4);
        
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === "levelup") {
        // Fanfare quick ascending arpeggio: C4 (261.63) -> E4 (329.63) -> G4 (392.00) -> C5 (523.25)
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.12);
          
          gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.12);
          gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + index * 0.12 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.12 + 0.25);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(ctx.currentTime + index * 0.12);
          osc.stop(ctx.currentTime + index * 0.12 + 0.3);
        });
      } else if (type === "nextlevel") {
        // Whoosh pitch sweep: sine waves sweeping from 250Hz up to 1000Hz (0.3s)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(250, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Audio Context block: interaction required or Web Audio API not supported", e);
    }
  };

  // Click handler to select Level from Home Screen
  const handleSelectLevel = (levelIndex) => {
    if (!unlockedLevels.includes(levelIndex)) return; // Locked!

    playSound("nextlevel");
    setCurrentLevel(levelIndex);
    setCurrentQuestion(0);
    setScore(0);
    setAnswered(Array(levels[levelIndex].questions.length).fill(null));
    setFailedOptions([]);
    setLostPointForQuestion(false);
    setScreen("quiz");
  };

  // Option select handler
  const handleOptionClick = (idx) => {
    const q = levels[currentLevel].questions[currentQuestion];
    
    // Ignore click if this question is already answered correctly
    if (answered[currentQuestion] !== null) return;

    if (idx === q.correct) {
      // ✅ Correct Answer!
      playSound("correct");
      
      const newAnswers = [...answered];
      newAnswers[currentQuestion] = idx;
      setAnswered(newAnswers);

      // Increment score only if they solved on first attempt
      if (!lostPointForQuestion) {
        setScore((prev) => prev + 1);
      }

      // Small confetti explosion
      confetti({
        particleCount: 50,
        spread: 80,
        origin: { y: 0.75 }
      });

      // Show Correct popup
      setPopup({ 
        show: true, 
        isCorrect: true, 
        answerText: "" 
      });

      setTimeout(() => {
        setPopup({ show: false, isCorrect: true, answerText: "" });
      }, 1500);

    } else {
      // ❌ Wrong Answer!
      if (failedOptions.includes(idx)) return; // already failed

      playSound("wrong");
      setFailedOptions((prev) => [...prev, idx]);
      setLostPointForQuestion(true); // Gained point lost for this question

      const correctAnswerLabel = q.options[q.correct].split("|")[1];

      // Show Wrong popup (shows correct answer highlighted)
      setPopup({ 
        show: true, 
        isCorrect: false, 
        answerText: correctAnswerLabel 
      });

      setTimeout(() => {
        setPopup({ show: false, isCorrect: false, answerText: "" });
      }, 1500);
    }
  };

  // Prev / Back Navigation
  const handlePrev = () => {
    if (currentQuestion === 0) {
      // First question -> back to Home Screen
      playSound("nextlevel");
      setScreen("home");
    } else {
      // Load previous question
      setCurrentQuestion((prev) => prev - 1);
      setFailedOptions([]);
      setLostPointForQuestion(false);
    }
  };

  // Next / Continue Navigation
  const handleNext = () => {
    const levelQuestions = levels[currentLevel].questions;
    
    if (currentQuestion < levelQuestions.length - 1) {
      // Go to next question
      setCurrentQuestion((prev) => prev + 1);
      setFailedOptions([]);
      setLostPointForQuestion(false);
    } else {
      // End of level reached!
      // Calculate Stars based on Level score (max 5)
      // 5/5 score -> 3 stars, 3-4 -> 2 stars, 1-2 -> 1 star, 0 -> 0 stars
      let earnedStars = 0;
      if (score === 5) earnedStars = 3;
      else if (score >= 3) earnedStars = 2;
      else if (score >= 1) earnedStars = 1;

      // Save Level Stars score
      const updatedScores = { ...levelScores, [currentLevel]: Math.max(levelScores[currentLevel] || 0, earnedStars) };
      setLevelScores(updatedScores);

      // Unlock next level if exist
      if (currentLevel < levels.length - 1 && !unlockedLevels.includes(currentLevel + 1)) {
        setUnlockedLevels((prev) => [...prev, currentLevel + 1]);
      }

      playSound("levelup");
      
      // Giant confetti cascade!
      confetti({
        particleCount: 150,
        spread: 120,
        origin: { y: 0.6 }
      });

      setScreen("levelComplete");
    }
  };

  // Replay current Level
  const handleReplayLevel = () => {
    playSound("nextlevel");
    setCurrentQuestion(0);
    setScore(0);
    setAnswered(Array(levels[currentLevel].questions.length).fill(null));
    setFailedOptions([]);
    setLostPointForQuestion(false);
    setScreen("quiz");
  };

  // Unlock transition for next level button click inside Level Complete popup
  const handleNextLevelClick = () => {
    if (currentLevel < levels.length - 1) {
      playSound("nextlevel");
      const nextLevelIdx = currentLevel + 1;
      setCurrentLevel(nextLevelIdx);
      setCurrentQuestion(0);
      setScore(0);
      setAnswered(Array(levels[nextLevelIdx].questions.length).fill(null));
      setFailedOptions([]);
      setLostPointForQuestion(false);
      setScreen("quiz");
    }
  };

  // Return to Home
  const handleHomeClick = () => {
    playSound("nextlevel");
    setScreen("home");
  };

  // Calculate overall achievements
  const totalStars = Object.values(levelScores).reduce((a, b) => a + b, 0);

  return (
    <>
      {/* Background bubbles */}
      <div className="bg-bubbles">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      {/* 🏡 SCREEN 1: HOME SCREEN (LEVEL GRID BOARD) */}
      {screen === "home" && (
        <div className="home-board">
          <div className="app-title-container">
            <h1 className="app-title">🎓 Fun Quiz Time!</h1>
            <p style={{ fontSize: "1.3rem", fontWeight: "600", color: "#64748b", marginTop: "10px" }}>
              Unlock fun adventures and earn shiny stars! ⭐ (Stars: {totalStars} / {levels.length * 3})
            </p>
          </div>

          <div className="level-grid">
            {levels.map((lvl, index) => {
              const isUnlocked = unlockedLevels.includes(index);
              const stars = levelScores[index] || 0;

              return (
                <div 
                  key={index} 
                  className={`level-card-3d ${!isUnlocked ? "locked" : ""}`}
                  onClick={() => handleSelectLevel(index)}
                >
                  {/* Icon */}
                  <div className="level-card-icon">
                    {isUnlocked ? lvl.icon : "🔒"}
                  </div>
                  
                  {/* Lock Indicator badge */}
                  {!isUnlocked && <span className="lock-badge">🔒</span>}

                  <h3 className="level-card-title">Level {lvl.level}</h3>
                  <p className="level-card-desc">{lvl.title}</p>

                  {/* Stars earned */}
                  {isUnlocked && (
                    <div className="stars-earned">
                      {Array.from({ length: 3 }).map((_, sIdx) => (
                        <span key={sIdx} style={{ opacity: sIdx < stars ? 1 : 0.2 }}>⭐</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 🧩 SCREEN 2: ACTIVE QUIZ PLAY SCREEN */}
      {screen === "quiz" && (
        <div className="quiz-wrapper">
          {/* Top Indicators */}
          {/* <div className="quiz-top-bar">
            <div className="level-badge">
              🌟 Level {levels[currentLevel].level}: {levels[currentLevel].title}
            </div>
            <div className="counter-badge">
              Question {currentQuestion + 1} / {levels[currentLevel].questions.length}
            </div>
          </div> */}

          {/* Animated Progress Bar */}
          {/* <div className="progress-track">
            <div 
              className="progress-fill"
              style={{ width: `${((currentQuestion + 1) / levels[currentLevel].questions.length) * 100}%` }}
            ></div>
          </div> */}

          {/* Question card Flip Container (triggers flip Y animation on question change via key) */}
          <div key={currentQuestion} className="question-card-flip">
            {/* Question Text (Livvic font style) */}
            <h2 className="question-text-spec">
              {levels[currentLevel].questions[currentQuestion].q}
            </h2>

            {/* Centered Image/Emoji Visual box */}
            <div className="question-image-box">
              {levels[currentLevel].questions[currentQuestion].img.endsWith(".png") ? (
                <img 
                  src={levels[currentLevel].questions[currentQuestion].img} 
                  alt="Question Scene" 
                  style={{
                    width: "100%",
                    height: "100%",
                     objectFit: "cover",
                    borderRadius: "20px"

                  }}
                />
              ) : (
                levels[currentLevel].questions[currentQuestion].img
              )}
            </div>

            {/* Options grid 2x2 */}
            <div className="options-grid-spec">
              {levels[currentLevel].questions[currentQuestion].options.map((opt, idx) => {
                const [emoji, label] = opt.split("|");
                
                const isSelectedCorrect = answered[currentQuestion] === idx;
                const isWrongSelected = failedOptions.includes(idx);
                const isDisabled = answered[currentQuestion] !== null && !isSelectedCorrect;

                let cardStateClass = "";
                if (isSelectedCorrect) cardStateClass = "correct";
                else if (isWrongSelected) cardStateClass = "wrong";
                else if (isDisabled) cardStateClass = "disabled";

                return (
                  <div 
                    key={idx} 
                    className={`option-card-fold ${cardStateClass}`}
                    onClick={() => handleOptionClick(idx)}
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <div className="option-emoji">{emoji}</div>
                    <div className="option-label-text">{label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="nav-controls-grid">
            <button 
              className="btn-spec prev-blue" 
              onClick={handlePrev}
            >
              <i className="fa-solid fa-angles-left"></i>
              {currentQuestion === 0 ? "Home" : "Prev"}
            </button>

            <button 
              className="btn-spec next-orange" 
              onClick={handleNext}
              disabled={answered[currentQuestion] === null}
            >
              <span>Next</span>
              <i className="fa-solid fa-angles-right"></i>
            </button>
          </div>
        </div>
      )}

      {/* 🚨 SCREEN 3: CORRECT / WRONG EVALUATION OVERLAY POPUP */}
      {popup.show && (
        <div className="backdrop-spec">
          <div className={`popup-spec-card ${popup.isCorrect ? "popup-correct-card" : "popup-wrong-card"}`}>
            <div className="popup-emoji">
              {popup.isCorrect ? "🎉😊" : "Oops! 🥲"}
            </div>
            <h3>{popup.isCorrect ? "Great Job!" : "Try Again!"}</h3>
            <p>
              {popup.isCorrect 
                ? "You got it right! Awesome! 🌟" 
                : `Incorrect! Correct answer is: ${popup.answerText}`
              }
            </p>
          </div>
        </div>
      )}

      {/* 🏆 SCREEN 4: LEVEL COMPLETION DIALOG */}
      {screen === "levelComplete" && (
        <div className="complete-spec-backdrop">
          <div className="complete-spec-box">
            <h2>🎉 Level {levels[currentLevel].level} Complete!</h2>
            
            <p style={{ fontSize: "1.4rem", fontWeight: "600", color: "#475569", marginBottom: "15px" }}>
              Level cleared! Let's count your stars!
            </p>

            {/* Stars calculation display */}
            <div className="stars-score-container">
              {Array.from({ length: 3 }).map((_, sIdx) => {
                // Calculate earned stars based on score
                let earned = 0;
                if (score === 5) earned = 3;
                else if (score >= 3) earned = 2;
                else if (score >= 1) earned = 1;

                return (
                  <span 
                    key={sIdx} 
                    className="gold-star"
                    style={{ opacity: sIdx < earned ? 1 : 0.2, animationDelay: `${sIdx * 100}ms` }}
                  >
                    ⭐
                  </span>
                );
              })}
            </div>

            <p style={{ fontSize: "1.3rem", color: "#2f9e44", fontWeight: "700", marginBottom: "25px" }}>
              Your Level Score: {score} / {levels[currentLevel].questions.length} correct on first attempt!
            </p>

            <div className="popup-action-buttons">
              {currentLevel < levels.length - 1 && (
                <button 
                  className="btn-popup-action primary-next"
                  onClick={handleNextLevelClick}
                >
                  <i className="fa-solid fa-play" style={{ marginRight: "10px" }}></i>
                  Next Level
                </button>
              )}

              <button 
                className="btn-popup-action secondary-replay"
                onClick={handleReplayLevel}
              >
                <i className="fa-solid fa-rotate-right" style={{ marginRight: "10px" }}></i>
                Play Again
              </button>

              <button 
                className="btn-popup-action tertiary-home"
                onClick={handleHomeClick}
              >
                <i className="fa-solid fa-house" style={{ marginRight: "10px" }}></i>
                Home Board
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
