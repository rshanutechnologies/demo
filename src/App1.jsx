// App.jsx

import React, { useState, Suspense } from "react";
import confetti from "canvas-confetti";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  OrbitControls,
  Sphere,
  MeshDistortMaterial,
  Stars,
} from "@react-three/drei";

import "./App.css";

const levels = [
  {
    id: 1,
    title: "Families",
    icon: "🏠",
    questions: [
      {
        q: "There are ______ types of families.",
        img: "👨‍👩‍👧‍👦",
        options: ["Four", "Two", "Three", "Five"],
        answer: 2,
      },
      {
        q: "Uncles live in a ______ family.",
        img: "🏡",
        options: ["Joint", "Small", "Nuclear", "Large"],
        answer: 0,
      },
      {
        q: "We meet guests in the ______.",
        img: "🛋️",
        options: ["Kitchen", "Bedroom", "Bathroom", "Living Room"],
        answer: 3,
      },
      {
        q: "A hut is a ______ house.",
        img: "🌾",
        options: ["Kutcha", "Tree", "Pucca", "Boat"],
        answer: 0,
      },
      {
        q: "A house protects us from ______.",
        img: "🌧️",
        options: ["Friends", "Rain", "Relatives", "None"],
        answer: 1,
      },
    ],
  },

  {
    id: 2,
    title: "Animals",
    icon: "🦁",
    questions: [
      {
        q: "King of Jungle?",
        img: "🦁",
        options: ["Tiger", "Lion", "Bear", "Elephant"],
        answer: 1,
      },
      {
        q: "Largest animal?",
        img: "🐋",
        options: ["Blue Whale", "Tiger", "Horse", "Cat"],
        answer: 0,
      },
      {
        q: "Honey bees make?",
        img: "🐝",
        options: ["Milk", "Honey", "Chocolate", "Water"],
        answer: 1,
      },
      {
        q: "Bird that talks?",
        img: "🦜",
        options: ["Crow", "Parrot", "Duck", "Peacock"],
        answer: 1,
      },
      {
        q: "Flower follows Sun?",
        img: "🌻",
        options: ["Rose", "Sunflower", "Lotus", "Tulip"],
        answer: 1,
      },
    ],
  },

  {
    id: 3,
    title: "Shapes",
    icon: "🔺",
    questions: [
      {
        q: "Triangle has ______ sides.",
        img: "🔺",
        options: ["4", "3", "5", "6"],
        answer: 1,
      },
      {
        q: "Round shape?",
        img: "⚽",
        options: ["Triangle", "Square", "Circle", "Star"],
        answer: 2,
      },
      {
        q: "2 + 3 = ?",
        img: "➕",
        options: ["4", "5", "6", "7"],
        answer: 1,
      },
      {
        q: "Rainbow has ______ colors.",
        img: "🌈",
        options: ["5", "6", "7", "8"],
        answer: 2,
      },
      {
        q: "Starfish shape?",
        img: "⭐",
        options: ["Circle", "Square", "Triangle", "Star"],
        answer: 3,
      },
    ],
  },
];

// 3D MODEL
// function AnimatedPlanet() {
//   return (
//     <Float
//       speed={4}
//       rotationIntensity={2}
//       floatIntensity={4}
//     >
//       <Sphere args={[2, 100, 200]}>
//         <MeshDistortMaterial
//           color="#8b5cf6"
//           attach="material"
//           distort={0.5}
//           speed={2}
//           roughness={0}
//         />
//       </Sphere>
//     </Float>
//   );
// }

export default function App() {
  const [screen, setScreen] = useState("home");
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentQuestion, setCurrentQuestion] =
    useState(0);

  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const activeQuestion =
    levels[currentLevel].questions[currentQuestion];

  const playCorrect = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/cartoon/concussive_hit_guitar_boing.ogg"
    );
    audio.play();
  };

  const playWrong = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg"
    );
    audio.play();
  };

  const selectLevel = (index) => {
    setCurrentLevel(index);
    setCurrentQuestion(0);
    setSelected(null);
    setScore(0);
    setScreen("quiz");
  };

  const selectAnswer = (index) => {
    if (selected !== null) return;

    setSelected(index);

    if (index === activeQuestion.answer) {
      setScore((prev) => prev + 1);

      playCorrect();

      confetti({
        particleCount: 300,
        spread: 180,
      });
    } else {
      playWrong();
    }
  };

  const nextQuestion = () => {
    if (
      currentQuestion <
      levels[currentLevel].questions.length - 1
    ) {
      setCurrentQuestion((prev) => prev + 1);
      setSelected(null);
    } else {
      setScreen("result");

      confetti({
        particleCount: 800,
        spread: 360,
      });
    }
  };

  return (
    <div className="app">

      {/* 3D BACKGROUND */}
      <Canvas className="canvas-bg">
        <Suspense fallback={null}>
          <ambientLight intensity={1.5} />

          <directionalLight
            position={[2, 2, 5]}
          />

          {/* <AnimatedPlanet /> */}

          <Stars
            radius={100}
            depth={50}
            count={5000}
            factor={4}
            fade
          />

          <OrbitControls
            enableZoom={false}
            autoRotate
            autoRotateSpeed={2}
          />
        </Suspense>
      </Canvas>

      {/* HOME */}
      {screen === "home" && (
        <div className="home-screen">

          <h1 className="main-title">
            🚀 3D Kids Quiz
          </h1>

          <p className="subtitle">
            Select Any Level
          </p>

          <div className="level-grid">
            {levels.map((level, index) => (
              <div
                key={index}
                className="level-card"
                onClick={() =>
                  selectLevel(index)
                }
              >
                <div className="level-icon">
                  {level.icon}
                </div>

                <h2>
                  Level {level.id}
                </h2>

                <p>
                  {level.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ */}
      {screen === "quiz" && (
        <div className="quiz-card">

          <div className="top-bar">
            <div>
              🌟 Level {levels[currentLevel].id}
            </div>

            <div>
              {currentQuestion + 1}/5
            </div>
          </div>

          {/* PROGRESS */}
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${
                  ((currentQuestion + 1) /
                    5) *
                  100
                }%`,
              }}
            ></div>
          </div>

          {/* QUESTION IMAGE */}
          <div
            key={currentQuestion}
            className="emoji-box"
          >
            {activeQuestion.img}
          </div>

          {/* QUESTION */}
          <h1 className="question">
            {activeQuestion.q}
          </h1>

          {/* OPTIONS */}
          <div className="options-grid">
            {activeQuestion.options.map(
              (option, index) => {
                let className =
                  "option-card";

                if (selected !== null) {
                  if (
                    index ===
                    activeQuestion.answer
                  ) {
                    className +=
                      " correct";
                  } else if (
                    index === selected
                  ) {
                    className +=
                      " wrong";
                  }
                }

                return (
                  <button
                    key={index}
                    className={className}
                    onClick={() =>
                      selectAnswer(index)
                    }
                  >
                    {option}
                  </button>
                );
              }
            )}
          </div>

          {/* BUTTONS */}
          <div className="button-row">

            <button
              className="back-btn"
              onClick={() =>
                setScreen("home")
              }
            >
              ← Home
            </button>

            <button
              className="next-btn"
              disabled={selected === null}
              onClick={nextQuestion}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* RESULT */}
      {screen === "result" && (
        <div className="result-card">

          <div className="trophy">
            🏆
          </div>

          <h1>
            Quiz Completed!
          </h1>

          <div className="final-score">
            ⭐ {score}/5
          </div>

          <button
            className="play-again-btn"
            onClick={() =>
              setScreen("home")
            }
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}